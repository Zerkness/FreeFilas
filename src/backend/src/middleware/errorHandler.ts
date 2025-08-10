import { Request, Response, NextFunction } from 'express';
import {
  PrismaClientKnownRequestError,
  PrismaClientValidationError,
} from '@prisma/client/runtime/library';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';
import { getEnv } from '../config/env';

// Custom error class
export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public isOperational: boolean;

  constructor(
    message: string,
    statusCode: number = 500,
    code: string = 'INTERNAL_ERROR'
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error details interfaces
interface ValidationErrorDetail {
  field: string;
  message: string;
  code: string;
}

interface DatabaseErrorDetail {
  field?: string | string[];
  constraint?: string;
  table?: string;
}

interface MulterErrorDetail {
  code: string;
  field?: string;
  limit?: number;
}

type ErrorDetails = ValidationErrorDetail[] | DatabaseErrorDetail | MulterErrorDetail | Record<string, unknown>;

// Error response interface
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ErrorDetails;
    stack?: string;
  };
  meta: {
    timestamp: string;
    requestId?: string;
  };
}

/**
 * Global error handling middleware
 * Must be the last middleware in the chain
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  let statusCode = 500;
  let errorCode = 'INTERNAL_ERROR';
  let message = 'Error interno del servidor';
  let details: ErrorDetails | undefined = undefined;

  // Log the error
  logger.error('Error caught by global handler', {
    error: error.message,
    stack: error.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
  });

  // Handle different error types
  if (error instanceof AppError) {
    // Custom application errors
    statusCode = error.statusCode;
    errorCode = error.code;
    message = error.message;
  } else if (error instanceof ZodError) {
    // Validation errors
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Datos de entrada inválidos';
    details = error.errors.map(err => ({
      field: err.path.join('.'),
      message: err.message,
      code: err.code,
    }));
  } else if (error instanceof PrismaClientKnownRequestError) {
    // Prisma database errors
    const { code, meta } = error;
    statusCode = 400;

    switch (code) {
      case 'P2002':
        errorCode = 'DUPLICATE_ENTRY';
        message = 'Ya existe un registro con estos datos';
        details = { field: meta?.target };
        break;
      case 'P2025':
        errorCode = 'RECORD_NOT_FOUND';
        message = 'Registro no encontrado';
        statusCode = 404;
        break;
      case 'P2003':
        errorCode = 'FOREIGN_KEY_CONSTRAINT';
        message = 'Violación de restricción de clave foránea';
        break;
      case 'P2014':
        errorCode = 'INVALID_RELATION';
        message = 'Relación inválida entre registros';
        break;
      default:
        errorCode = 'DATABASE_ERROR';
        message = 'Error de base de datos';
        statusCode = 500;
    }
  } else if (error instanceof PrismaClientValidationError) {
    // Prisma validation errors
    statusCode = 400;
    errorCode = 'DATABASE_VALIDATION_ERROR';
    message = 'Error de validación en base de datos';
  } else if (error.name === 'JsonWebTokenError') {
    // JWT errors
    statusCode = 401;
    errorCode = 'INVALID_TOKEN';
    message = 'Token de autenticación inválido';
  } else if (error.name === 'TokenExpiredError') {
    // JWT expiration errors
    statusCode = 401;
    errorCode = 'TOKEN_EXPIRED';
    message = 'Token de autenticación expirado';
  } else if (error.name === 'SyntaxError' && 'body' in error) {
    // JSON parsing errors
    statusCode = 400;
    errorCode = 'INVALID_JSON';
    message = 'Formato JSON inválido';
  } else if (error.name === 'MulterError') {
    // File upload errors
    statusCode = 400;
    errorCode = 'FILE_UPLOAD_ERROR';

    const multerError = error as { code: string; field?: string; limit?: number };
    details = { code: multerError.code, field: multerError.field, limit: multerError.limit };
    
    switch (multerError.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'Archivo demasiado grande';
        break;
      case 'LIMIT_FILE_COUNT':
        message = 'Demasiados archivos';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Campo de archivo inesperado';
        break;
      default:
        message = 'Error al subir archivo';
    }
  } else if (error.message.includes('ECONNREFUSED')) {
    // Database connection errors
    statusCode = 503;
    errorCode = 'DATABASE_CONNECTION_ERROR';
    message = 'Error de conexión a la base de datos';
  } else if (error.message.includes('ENOTFOUND')) {
    // Network/DNS errors
    statusCode = 503;
    errorCode = 'NETWORK_ERROR';
    message = 'Error de conectividad de red';
  }

  // Build error response
  const errorResponse: ErrorResponse = {
    success: false,
    error: {
      code: errorCode,
      message,
      ...(details && { details }),
      ...(getEnv().NODE_ENV === 'development' && { stack: error.stack }),
    },
    meta: {
      timestamp: new Date().toISOString(),
      ...(req.headers['x-request-id'] && {
        requestId: req.headers['x-request-id'] as string,
      }),
    },
  };

  // Send error response
  res.status(statusCode).json(errorResponse);
};

/**
 * 404 Not Found handler
 * Should be placed before the global error handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const error = new AppError(
    `Ruta ${req.method} ${req.originalUrl} no encontrada`,
    404,
    'ROUTE_NOT_FOUND'
  );

  next(error);
};

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors automatically
 */
export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Validation error helper
 */
// Extended AppError for validation errors
class ValidationAppError extends AppError {
  public field?: string;
  
  constructor(message: string, field?: string) {
    super(message, 400, 'VALIDATION_ERROR');
    this.field = field;
  }
}

export const createValidationError = (message: string, field?: string) => {
  return new ValidationAppError(message, field);
};

/**
 * Not found error helper
 */
export const createNotFoundError = (resource: string = 'Recurso') => {
  return new AppError(`${resource} no encontrado`, 404, 'NOT_FOUND');
};

/**
 * Forbidden error helper
 */
export const createForbiddenError = (message: string = 'Acceso denegado') => {
  return new AppError(message, 403, 'FORBIDDEN');
};

/**
 * Unauthorized error helper
 */
export const createUnauthorizedError = (message: string = 'No autorizado') => {
  return new AppError(message, 401, 'UNAUTHORIZED');
};

/**
 * Conflict error helper
 */
export const createConflictError = (message: string = 'Conflicto de datos') => {
  return new AppError(message, 409, 'CONFLICT');
};

/**
 * Rate limit error helper
 */
export const createRateLimitError = (
  message: string = 'Demasiadas solicitudes'
) => {
  return new AppError(message, 429, 'RATE_LIMIT_EXCEEDED');
};

/**
 * Service unavailable error helper
 */
export const createServiceUnavailableError = (
  message: string = 'Servicio no disponible'
) => {
  return new AppError(message, 503, 'SERVICE_UNAVAILABLE');
};

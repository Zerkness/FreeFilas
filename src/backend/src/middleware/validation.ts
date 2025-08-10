import { Request, Response, NextFunction } from 'express';
import { z, ZodError, ZodSchema } from 'zod';
import { logger } from '../utils/logger';

/**
 * Generic validation middleware factory
 * Validates request body, query, or params against a Zod schema
 */
export const validate = (schema: {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      // Validate request body
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }

      // Validate query parameters
      if (schema.query) {
        req.query = schema.query.parse(req.query);
      }

      // Validate route parameters
      if (schema.params) {
        req.params = schema.params.parse(req.params);
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const validationErrors = error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
          received: err.received,
        }));

        logger.warn('Validation error', {
          endpoint: req.originalUrl,
          method: req.method,
          errors: validationErrors,
        });

        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Datos de entrada inválidos',
            details: validationErrors,
          },
        });
        return;
      }

      logger.error('Unexpected validation error', {
        error: error instanceof Error ? error.message : String(error),
        endpoint: req.originalUrl,
      });

      res.status(500).json({
        success: false,
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Error interno de validación',
        },
      });
    }
  };
};

/**
 * Validate request body only
 */
export const validateBody = (schema: ZodSchema) => {
  return validate({ body: schema });
};

/**
 * Validate query parameters only
 */
export const validateQuery = (schema: ZodSchema) => {
  return validate({ query: schema });
};

/**
 * Validate route parameters only
 */
export const validateParams = (schema: ZodSchema) => {
  return validate({ params: schema });
};

// Common validation schemas
export const commonSchemas = {
  // UUID parameter validation
  uuidParam: z.object({
    id: z.string().uuid('ID debe ser un UUID válido'),
  }),

  // Pagination query validation
  pagination: z.object({
    page: z
      .string()
      .transform(val => parseInt(val, 10))
      .pipe(z.number().int().min(1, 'Página debe ser mayor a 0'))
      .optional()
      .default('1'),
    limit: z
      .string()
      .transform(val => parseInt(val, 10))
      .pipe(z.number().int().min(1).max(100, 'Límite debe estar entre 1 y 100'))
      .optional()
      .default('10'),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  }),

  // Search query validation
  search: z.object({
    q: z.string().min(1, 'Término de búsqueda requerido').optional(),
    filter: z.string().optional(),
    category: z.string().optional(),
  }),

  // Date range validation
  dateRange: z
    .object({
      startDate: z
        .string()
        .datetime('Fecha de inicio debe ser ISO 8601')
        .optional(),
      endDate: z.string().datetime('Fecha de fin debe ser ISO 8601').optional(),
    })
    .refine(
      data => {
        if (data.startDate && data.endDate) {
          return new Date(data.startDate) <= new Date(data.endDate);
        }
        return true;
      },
      {
        message: 'Fecha de inicio debe ser anterior a fecha de fin',
        path: ['dateRange'],
      }
    ),
};

/**
 * Sanitize input middleware
 * Removes potentially dangerous characters from string inputs
 */
export const sanitizeInput = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const sanitizeObject = (obj: any): any => {
    if (typeof obj === 'string') {
      // Remove HTML tags and potentially dangerous characters
      return obj
        .replace(/<script[^>]*>.*?<\/script>/gi, '')
        .replace(/<[^>]*>/g, '')
        .trim();
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitizeObject);
    }

    if (obj && typeof obj === 'object') {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitizeObject(value);
      }
      return sanitized;
    }

    return obj;
  };

  // Sanitize body, query, and params
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

/**
 * File upload validation middleware
 */
export const validateFileUpload = (options: {
  maxSize?: number; // in bytes
  allowedTypes?: string[];
  required?: boolean;
}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const {
      maxSize = 5 * 1024 * 1024,
      allowedTypes = [],
      required = false,
    } = options;

    // Check if file is required
    if (required && !req.file && !req.files) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'FILE_REQUIRED',
          message: 'Archivo requerido',
        },
      });
    }

    // If no file uploaded and not required, continue
    if (!req.file && !req.files) {
      return next();
    }

    const files = req.files
      ? Array.isArray(req.files)
        ? req.files
        : [req.file]
      : [req.file];

    for (const file of files) {
      if (!file) continue;

      // Check file size
      if (file.size > maxSize) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'FILE_TOO_LARGE',
            message: `Archivo demasiado grande. Máximo ${Math.round(maxSize / 1024 / 1024)}MB`,
          },
        });
      }

      // Check file type
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_FILE_TYPE',
            message: `Tipo de archivo no permitido. Tipos permitidos: ${allowedTypes.join(', ')}`,
          },
        });
      }
    }

    next();
  };
};

/**
 * Request size validation middleware
 */
export const validateRequestSize = (maxSize: number = 1024 * 1024) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const contentLength = parseInt(req.get('content-length') || '0', 10);

    if (contentLength > maxSize) {
      return res.status(413).json({
        success: false,
        error: {
          code: 'REQUEST_TOO_LARGE',
          message: `Solicitud demasiado grande. Máximo ${Math.round(maxSize / 1024)}KB`,
        },
      });
    }

    next();
  };
};

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Socket } from 'socket.io';
import { UserModel } from '../models';
import { logger } from '../utils/logger';
import { getEnv } from '../config/env';
import { User } from '@/shared/types';

// Note: User interface is extended in types/express.d.ts

/**
 * Authentication middleware
 * Verifies JWT token and attaches user to request
 */
export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<any> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    // En desarrollo, permitir acceso sin token
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    if (!token && isDevelopment) {
      // Crear usuario temporal para desarrollo
      req.user = {
        id: 'dev-user-id',
        email: 'dev@freefilas.com',
        businessName: 'Desarrollo',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'pro',
        settings: {},
        createdAt: new Date(),
        updatedAt: new Date()
      } as User;
      
      logger.info('Development mode: bypassing authentication', {
        endpoint: req.originalUrl,
      });
      
      return next();
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'NO_TOKEN',
          message: 'Token de acceso requerido',
        },
      });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, getEnv().JWT_SECRET) as {
      userId: string;
      email: string;
    };

    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
        message: 'Token invalido',
        timestamp: new Date().toISOString(),
      });
    }

    // Get user from database
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found',
        message: 'Usuario no encontrado',
        timestamp: new Date().toISOString(),
      });
    }

    // Attach user to request
    req.user = user;

    logger.info('User authenticated', {
      userId: user.id,
      email: user.email,
      endpoint: req.originalUrl,
    });

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        error: 'Invalid token',
        message: 'Token invalido o expirado',
        timestamp: new Date().toISOString(),
      });
    }

    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        success: false,
        error: 'Token expired',
        message: 'Token expirado',
        timestamp: new Date().toISOString(),
      });
    }

    logger.error('Authentication error', {
      error: error instanceof Error ? error.message : error,
      endpoint: req.originalUrl,
    });

    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'Error de autenticacion',
      timestamp: new Date().toISOString(),
    });
  }
};

/**
 * Optional authentication middleware
 * Attaches user to request if token is provided, but doesn't require it
 */
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return next(); // Continue without user
    }

    // Try to verify token
    const decoded = jwt.verify(token, getEnv().JWT_SECRET) as any;

    if (decoded && decoded.userId) {
      const user = await UserModel.findById(decoded.userId);

      if (user) {
        req.user = user;
      }
    }

    next();
  } catch (error) {
    // Ignore auth errors in optional auth
    next();
  }
};

/**
 * Role-based authorization middleware
 * Requires specific role(s) to access endpoint
 */
export const requireRole = (roles: string | string[]) => {
  return (req: Request, res: Response, next: NextFunction): any => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_REQUIRED',
          message: 'Autenticacion requerida',
        },
      });
    }

    const userRole = (req.user as any).role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'Permisos insuficientes para acceder a este recurso',
        },
      });
    }

    next();
  };
};

/**
 * WebSocket authentication middleware
 * Verifies JWT token for socket connections
 */
export const authenticateSocket = async (
  socket: Socket,
  next: (err?: Error) => void
) => {
  try {
    const token = socket.handshake.auth.token;

    if (!token) {
      return next(new Error('Token de acceso requerido'));
    }

    // Verify JWT token
    const decoded = jwt.verify(token, getEnv().JWT_SECRET) as {
      userId: string;
      email: string;
    };

    if (!decoded || !decoded.userId) {
      return next(new Error('Token inválido'));
    }

    // Get user from database
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      return next(new Error('Usuario no encontrado'));
    }

    // Attach user to socket data
    socket.data.user = {
      id: user.id,
      businessId: user.id, // El usuario es el negocio
      role: 'BUSINESS_OWNER',
    };

    logger.info('Socket authenticated', {
      socketId: socket.id,
      userId: user.id,
      businessId: user.id,
    });

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return next(new Error('Token inválido o expirado'));
    }

    if (error instanceof jwt.TokenExpiredError) {
      return next(new Error('Token expirado'));
    }

    logger.error('Socket authentication error', {
      error: error instanceof Error ? error.message : error,
      socketId: socket.id,
    });

    next(new Error('Error de autenticación'));
  }
};

/**
 * Business ownership middleware
 * Ensures user can only access their own business data
 */
export const requireBusinessAccess = (
  req: Request,
  res: Response,
  next: NextFunction
): any => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_REQUIRED',
        message: 'Autenticacion requerida',
      },
    });
  }

  if (!(req.user as any).businessId) {
    return res.status(403).json({
      success: false,
      error: {
        code: 'NO_BUSINESS_ACCESS',
        message: 'Usuario no asociado a ningun negocio',
      },
    });
  }

  // Add businessId to request params for easy access
  req.params.businessId = (req.user as any).businessId;

  next();
};

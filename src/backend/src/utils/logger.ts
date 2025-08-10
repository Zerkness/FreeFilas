import winston from 'winston';
import { Request, Response, NextFunction } from 'express';
import { getEnv } from '../config/env';

// Type definitions for logger
interface LogMeta {
  userId?: string;
  requestId?: string;
  businessId?: string;
  context?: Record<string, unknown>;
  timestamp?: string;
}

interface SecurityDetails {
  ip?: string;
  userAgent?: string;
  userId?: string;
  action?: string;
  resource?: string;
  metadata?: Record<string, unknown>;
}

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    businessId?: string;
    email?: string;
  };
}

interface CustomResponse extends Response {
  statusCode: number;
}

// Custom log format for development
const developmentFormat = winston.format.combine(
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.colorize({ all: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level}]: ${message}`;

    // Add stack trace for errors
    if (stack) {
      log += `\n${stack}`;
    }

    // Add metadata if present
    if (Object.keys(meta).length > 0) {
      log += `\n${JSON.stringify(meta, null, 2)}`;
    }

    return log;
  })
);

// Custom log format for production
const productionFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.printf(info => {
    // Sanitize sensitive information
    const sanitized = { ...info };

    // Remove sensitive fields
    const sensitiveFields = [
      'password',
      'token',
      'secret',
      'key',
      'authorization',
    ];
    const sanitizeObject = (obj: unknown): unknown => {
      if (typeof obj !== 'object' || obj === null) return obj;

      const result = { ...obj as Record<string, unknown> };
      for (const key in result) {
        if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
          result[key] = '***REDACTED***';
        } else if (typeof result[key] === 'object') {
          result[key] = sanitizeObject(result[key]);
        }
      }
      return result;
    };

    return JSON.stringify(sanitizeObject(sanitized));
  })
);

// Create logger instance
const createLogger = () => {
  // Use process.env directly to avoid triggering validateEnv() during logger initialization
  const NODE_ENV = process.env.NODE_ENV || 'development';
  const LOG_LEVEL = process.env.LOG_LEVEL || 'info';
  const isDevelopment = NODE_ENV === 'development';
  const isProduction = NODE_ENV === 'production';

  const transports: winston.transport[] = [];

  // Console transport
  transports.push(
    new winston.transports.Console({
      level: LOG_LEVEL,
      format: isDevelopment ? developmentFormat : productionFormat,
      silent: NODE_ENV === 'test',
    })
  );

  // File transports for production
  if (isProduction) {
    // Error log file
    transports.push(
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
        format: productionFormat,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      })
    );

    // Combined log file
    transports.push(
      new winston.transports.File({
        filename: 'logs/combined.log',
        format: productionFormat,
        level: LOG_LEVEL,
        maxsize: 5242880, // 5MB
        maxFiles: 5,
      })
    );
  }

  const loggerConfig: winston.LoggerOptions = {
    level: LOG_LEVEL,
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true })
    ),
    defaultMeta: {
      service: 'freefilas-backend',
      environment: NODE_ENV,
      version: process.env.npm_package_version || '1.0.0', // This is safe as it's not a critical env var
    },
    transports,
    exitOnError: false,
  };

  // Add exception and rejection handlers only in production
  if (isProduction) {
    loggerConfig.exceptionHandlers = [
      new winston.transports.File({ filename: 'logs/exceptions.log' }),
    ];
    loggerConfig.rejectionHandlers = [
      new winston.transports.File({ filename: 'logs/rejections.log' }),
    ];
  }

  return winston.createLogger(loggerConfig);
};

// Lazy logger instance
let loggerInstance: winston.Logger | null = null;

// Get logger instance (lazy initialization)
export const logger = new Proxy({} as winston.Logger, {
  get(target, prop) {
    if (!loggerInstance) {
      loggerInstance = createLogger();
    }
    return (loggerInstance as any)[prop as string];
  },
});

// Helper functions for structured logging
export const loggers = {
  // HTTP request logging
  request: (req: AuthenticatedRequest, res: CustomResponse, duration?: number) => {
    const logData = {
      method: req.method,
      url: req.url,
      userAgent: req.get('User-Agent'),
      ip: req.ip || req.connection.remoteAddress,
      statusCode: res.statusCode,
      duration: duration ? `${duration}ms` : undefined,
      userId: req.user?.id,
      businessId: req.user?.businessId,
    };

    if (res.statusCode >= 400) {
      logger.warn('HTTP Request', logData);
    } else {
      logger.info('HTTP Request', logData);
    }
  },

  // Database operation logging
  database: (
    operation: string,
    table: string,
    duration?: number,
    error?: Error
  ) => {
    const logData = {
      operation,
      table,
      duration: duration ? `${duration}ms` : undefined,
    };

    if (error) {
      logger.error('Database Error', {
        ...logData,
        error: error.message,
        stack: error.stack,
      });
    } else {
      logger.debug('Database Operation', logData);
    }
  },

  // WhatsApp API logging
  whatsapp: (
    action: string,
    phoneNumber?: string,
    messageId?: string,
    error?: Error
  ) => {
    const logData = {
      action,
      phoneNumber: phoneNumber ? `***${phoneNumber.slice(-4)}` : undefined, // Mask phone number
      messageId,
      timestamp: new Date().toISOString(),
    };

    if (error) {
      logger.error('WhatsApp Error', { ...logData, error: error.message });
    } else {
      logger.info('WhatsApp Action', logData);
    }
  },

  // Authentication logging
  auth: (
    action: string,
    userId?: string,
    email?: string,
    ip?: string,
    success: boolean = true
  ) => {
    const logData = {
      action,
      userId,
      email: email ? `${email.split('@')[0]}@***` : undefined, // Mask email
      ip,
      success,
      timestamp: new Date().toISOString(),
    };

    if (success) {
      logger.info('Auth Action', logData);
    } else {
      logger.warn('Auth Failed', logData);
    }
  },

  // Business logic logging
  business: (
    action: string,
    businessId?: string,
    queueId?: string,
    customerId?: string,
    metadata?: Record<string, unknown>
  ) => {
    const logData = {
      action,
      businessId,
      queueId,
      customerId,
      metadata,
      timestamp: new Date().toISOString(),
    };

    logger.info('Business Action', logData);
  },

  // Performance logging
  performance: (operation: string, duration: number, metadata?: Record<string, unknown>) => {
    const logData = {
      operation,
      duration: `${duration}ms`,
      metadata,
      timestamp: new Date().toISOString(),
    };

    if (duration > 1000) {
      logger.warn('Slow Operation', logData);
    } else {
      logger.debug('Performance', logData);
    }
  },

  // Security logging
  security: (
    event: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    details: SecurityDetails
  ) => {
    const logData = {
      event,
      severity,
      details,
      timestamp: new Date().toISOString(),
    };

    if (severity === 'critical' || severity === 'high') {
      logger.error('Security Event', logData);
    } else if (severity === 'medium') {
      logger.warn('Security Event', logData);
    } else {
      logger.info('Security Event', logData);
    }
  },
};

// Express middleware for request logging
export const requestLogger = (req: AuthenticatedRequest, res: CustomResponse, next: NextFunction) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    loggers.request(req, res, duration);
  });

  next();
};

// Error logging helper
export const logError = (error: Error, context?: LogMeta) => {
  logger.error('Application Error', {
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
  });
};

// Startup logging
export const logStartup = (port: number, environment: string) => {
  logger.info('🚀 Server Starting', {
    port,
    environment,
    nodeVersion: process.version,
    platform: process.platform,
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString(),
  });
};

// Shutdown logging
export const logShutdown = (reason: string) => {
  logger.info('🛑 Server Shutting Down', {
    reason,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

export default logger;

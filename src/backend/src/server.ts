// Load environment variables FIRST, before any other imports
import dotenv from 'dotenv';
import path from 'path';

// Load .env file from backend directory (one level up from src)
// Use process.cwd() to get the current working directory (backend folder)
dotenv.config({ path: path.join(process.cwd(), '.env') });

console.log('✅ Environment variables loaded');
console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'present' : 'missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'present' : 'missing');

// Now import other modules
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';

// Import environment configuration
import {
  validateEnv,
  getEnv,
  getCorsConfig,
  getRateLimitConfig,
} from './config/env';
import { logger, logStartup, logShutdown } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import apiRoutes from './routes/index';
import { connectDatabase, gracefulShutdown } from './lib/prisma';
import { setupWebSocket } from './config/socket';
import { initializeServices } from './services';
import { redisManager } from './config/redis';
import { MonitoringService } from './services/monitoring.service';
import { createSessionMiddleware } from './config/session';

// Validate environment variables
const env = validateEnv();

const app = express();
const server = createServer(app);

// Get CORS configuration
const corsConfig = getCorsConfig();

// Setup WebSocket with authentication and events
const io = setupWebSocket(server);

// Initialize services with Socket.IO
initializeServices(io);

// Security middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'wss:'],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

// CORS configuration
if (corsConfig.enabled) {
  app.use(
    cors({
      origin: corsConfig.origin,
      credentials: corsConfig.credentials,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Version'],
    })
  );
}

// Rate limiting
const rateLimitConfig = getRateLimitConfig();
if (rateLimitConfig.enabled) {
  const limiter = rateLimit({
    windowMs: rateLimitConfig.windowMs,
    max: rateLimitConfig.max,
    message: {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Demasiadas solicitudes. Intenta nuevamente en unos minutos.',
      },
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use(limiter);
}

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(
    morgan('combined', {
      stream: {
        write: (message: string) => logger.info(message.trim()),
      },
    })
  );
}

// Body parsing middleware
app.use(
  express.json({
    limit: '10mb',
    verify: (req: any, _res, buf) => {
      try {
        req.rawBody = buf.toString('utf8');
      } catch (e) {
        req.rawBody = undefined;
      }
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// API Routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      name: 'FreeFilas API',
      version: '1.0.0',
      description: 'Virtual Queue Management System API',
      documentation: '/api/docs',
      health: '/api/health',
    },
    meta: {
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// Initialize Redis connection
redisManager.connect().catch((error) => {
  logger.error('Failed to connect to Redis:', error);
});

// Start monitoring service
MonitoringService.startMonitoring(30000); // 30 seconds interval

// WebSocket already configured and initialized above
// setupWebSocket(server) called and io instance attached to services

// Error handling middleware (must be last)
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
const handleShutdown = async (signal: string) => {
  logShutdown(`${signal} received`);

  try {
    // Close server
    server.close(async () => {
      try {
        // Stop monitoring service
        MonitoringService.stopMonitoring();
        logger.info('✅ Monitoring service stopped');

        // Close Redis connection
        await redisManager.disconnect();
        logger.info('✅ Redis disconnected');

        // Graceful database shutdown
        await gracefulShutdown();
        logger.info('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('❌ Error during graceful shutdown', { error });
        process.exit(1);
      }
    });

    // Force shutdown after 30 seconds
    setTimeout(() => {
      logger.error('❌ Forced shutdown after timeout');
      process.exit(1);
    }, 30000);
  } catch (error) {
    logger.error('❌ Error during shutdown', { error });
    process.exit(1);
  }
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));

// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Uncaught exceptions
process.on('uncaughtException', error => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Start server
const PORT = env.PORT;

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Connect to Redis
    await redisManager.connect();
    logger.info('✅ Redis connected successfully');

    // Setup session middleware after Redis connection
    const sessionMiddleware = createSessionMiddleware();
    app.use(sessionMiddleware);
    logger.info('✅ Session middleware configured');

    // Start monitoring service
    MonitoringService.startMonitoring(30000); // 30 seconds interval
    logger.info('✅ Monitoring service started');

    // Start server
    server.listen(PORT, () => {
      logStartup(PORT, env.NODE_ENV);
      logger.info(`🌐 Frontend URL: ${env.FRONTEND_URL}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/api/health`);
      logger.info(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
      logger.info(`📈 Metrics: http://localhost:${PORT}/api/metrics`);

      // Log configuration status
      logger.info('🔧 Configuration Status:', {
        cors: corsConfig.enabled ? 'enabled' : 'disabled',
        rateLimit: rateLimitConfig.enabled ? 'enabled' : 'disabled',
        database: 'connected',
        redis: 'connected',
        monitoring: 'active',
        environment: env.NODE_ENV,
      });
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

export { app, server, io };

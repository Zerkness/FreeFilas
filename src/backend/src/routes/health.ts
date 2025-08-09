import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';

const router = Router();
const prisma = new PrismaClient();

/**
 * @route GET /api/health
 * @desc Health check endpoint
 * @access Public
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    const startTime = Date.now();
    
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    const dbResponseTime = Date.now() - startTime;
    
    const healthData = {
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        version: '1.0.0',
        services: {
          database: {
            status: 'connected',
            responseTime: `${dbResponseTime}ms`
          },
          api: {
            status: 'running',
            port: process.env.PORT || 3000
          }
        },
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024 * 100) / 100,
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024 * 100) / 100,
          external: Math.round(process.memoryUsage().external / 1024 / 1024 * 100) / 100
        }
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString()
      }
    };
    
    logger.info('Health check performed', {
      responseTime: dbResponseTime,
      memory: healthData.data.memory
    });
    
    res.status(200).json(healthData);
  } catch (error) {
    logger.error('Health check failed', { error: error instanceof Error ? error.message : String(error) });
    
    res.status(503).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_FAILED',
        message: 'Servicio temporalmente no disponible',
        details: process.env.NODE_ENV === 'development' ? (error instanceof Error ? error.message : String(error)) : undefined
      },
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        services: {
          database: {
            status: 'disconnected'
          },
          api: {
            status: 'running'
          }
        }
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString()
      }
    });
  }
});

/**
 * @route GET /api/health/detailed
 * @desc Detailed health check with all services
 * @access Public
 */
router.get('/detailed', async (req: Request, res: Response) => {
  try {
    const checks = {
      database: false,
      redis: false,
      whatsapp: false
    };
    
    // Database check
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = true;
    } catch (error) {
      logger.warn('Database health check failed', { error: error instanceof Error ? error.message : String(error) });
    }
    
    // Redis check (if configured)
    if (process.env.REDIS_URL || process.env.REDIS_HOST) {
      try {
        // TODO: Implement Redis health check when Redis client is available
        checks.redis = true;
      } catch (error) {
        logger.warn('Redis health check failed', { error: error instanceof Error ? error.message : String(error) });
      }
    } else {
      checks.redis = true; // Not configured, so consider it healthy
    }
    
    // WhatsApp API check (if configured)
    if (process.env.WHATSAPP_TOKEN) {
      try {
        // TODO: Implement WhatsApp API health check
        checks.whatsapp = true;
      } catch (error) {
        logger.warn('WhatsApp health check failed', { error: error instanceof Error ? error.message : String(error) });
      }
    } else {
      checks.whatsapp = true; // Not configured, so consider it healthy
    }
    
    const allHealthy = Object.values(checks).every(check => check === true);
    
    res.status(allHealthy ? 200 : 503).json({
      success: allHealthy,
      data: {
        status: allHealthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        checks,
        summary: {
          total: Object.keys(checks).length,
          healthy: Object.values(checks).filter(check => check === true).length,
          unhealthy: Object.values(checks).filter(check => check === false).length
        }
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Detailed health check failed', { error: error instanceof Error ? error.message : String(error) });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_ERROR',
        message: 'Error interno del servidor'
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString()
      }
    });
  }
});

export default router;
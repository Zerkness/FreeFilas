import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { redisManager } from '../config/redis';
import { AppCacheService } from '../services/cache.service';
import { MonitoringService } from '../services/monitoring.service';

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

    // Check Redis connection
    const redisStartTime = Date.now();
    let redisStatus = 'disconnected';
    let redisResponseTime = -1;
    
    try {
      await redisManager.getClient().ping();
      redisStatus = 'connected';
      redisResponseTime = Date.now() - redisStartTime;
    } catch (error) {
      logger.warn('Redis health check failed:', error);
    }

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
            responseTime: `${dbResponseTime}ms`,
          },
          redis: {
            status: redisStatus,
            responseTime: redisResponseTime > 0 ? `${redisResponseTime}ms` : 'N/A',
          },
          api: {
            status: 'running',
            port: process.env.PORT || 3000,
          },
          monitoring: {
            status: MonitoringService.healthCheck ? 'available' : 'unavailable',
          },
        },
        memory: {
          used:
            Math.round((process.memoryUsage().heapUsed / 1024 / 1024) * 100) /
            100,
          total:
            Math.round((process.memoryUsage().heapTotal / 1024 / 1024) * 100) /
            100,
          external:
            Math.round((process.memoryUsage().external / 1024 / 1024) * 100) /
            100,
        },
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    };

    logger.info('Health check performed', {
      responseTime: dbResponseTime,
      memory: healthData.data.memory,
    });

    res.status(200).json(healthData);
  } catch (error) {
    logger.error('Health check failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(503).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_FAILED',
        message: 'Servicio temporalmente no disponible',
        details:
          process.env.NODE_ENV === 'development'
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        services: {
          database: {
            status: 'disconnected',
          },
          redis: {
            status: 'unknown',
          },
          api: {
            status: 'running',
          },
          monitoring: {
            status: 'unknown',
          },
        },
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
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
      whatsapp: false,
      monitoring: false,
      cache: false,
    };

    const metrics: any = {};

    // Database check
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = true;
    } catch (error) {
      logger.warn('Database health check failed', {
        error: error instanceof Error ? error.message : String(error),
      });
    }

    // Redis check
    try {
      const redisStartTime = Date.now();
      await redisManager.getClient().ping();
      const redisLatency = Date.now() - redisStartTime;
      
      checks.redis = true;
      metrics.redis = {
        latency: redisLatency,
        status: 'connected',
      };
      
      // Get Redis stats
      const redisStats = await AppCacheService.getCacheStats();
      metrics.redis = { ...metrics.redis, ...redisStats };
    } catch (error) {
      checks.redis = false;
      metrics.redis = {
        status: 'disconnected',
        error: error instanceof Error ? error.message : String(error),
      };
      logger.warn('Redis health check failed', {
        error: error instanceof Error ? error.message : String(error),
      });
    }

    // Cache service check
    try {
      const cacheHealth = await AppCacheService.healthCheck();
      checks.cache = cacheHealth.status === 'healthy';
      metrics.cache = cacheHealth;
    } catch (error) {
      checks.cache = false;
      metrics.cache = {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : String(error),
      };
    }

    // Monitoring service check
    try {
      const monitoringHealth = await MonitoringService.healthCheck();
      checks.monitoring = monitoringHealth.status === 'healthy';
      metrics.monitoring = monitoringHealth;
      
      // Get latest system metrics if monitoring is running
      if (monitoringHealth.isRunning) {
        const latestMetrics = await MonitoringService.getLatestMetrics();
        if (latestMetrics) {
          metrics.system = latestMetrics.system;
          metrics.application = latestMetrics.application;
        }
        
        // Get latest alerts
        const latestAlerts = await MonitoringService.getLatestAlerts();
        if (latestAlerts) {
          metrics.alerts = latestAlerts;
        }
      }
    } catch (error) {
      checks.monitoring = false;
      metrics.monitoring = {
        status: 'unhealthy',
        error: error instanceof Error ? error.message : String(error),
      };
    }

    // WhatsApp API check (if configured)
    if (process.env.WHATSAPP_TOKEN) {
      try {
        // TODO: Implement WhatsApp API health check
        checks.whatsapp = true;
        metrics.whatsapp = { status: 'configured' };
      } catch (error) {
        checks.whatsapp = false;
        metrics.whatsapp = {
          status: 'error',
          error: error instanceof Error ? error.message : String(error),
        };
        logger.warn('WhatsApp health check failed', {
          error: error instanceof Error ? error.message : String(error),
        });
      }
    } else {
      checks.whatsapp = true; // Not configured, so consider it healthy
      metrics.whatsapp = { status: 'not_configured' };
    }

    const allHealthy = Object.values(checks).every(check => check === true);

    res.status(allHealthy ? 200 : 503).json({
      success: allHealthy,
      data: {
        status: allHealthy ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        checks,
        metrics,
        summary: {
          total: Object.keys(checks).length,
          healthy: Object.values(checks).filter(check => check === true).length,
          unhealthy: Object.values(checks).filter(check => check === false)
            .length,
        },
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Detailed health check failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'HEALTH_CHECK_ERROR',
        message: 'Error interno del servidor',
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;

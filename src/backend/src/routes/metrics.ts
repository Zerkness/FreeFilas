import { Router, Request, Response } from 'express';
import { MonitoringService } from '../services/monitoring.service';
import { AppCacheService } from '../services/cache.service';
import { logger } from '../utils/logger';
import { cacheMiddleware } from '../middleware/cache.middleware';

const router = Router();

/**
 * @route GET /api/metrics
 * @desc Get latest system metrics
 * @access Public
 */
router.get('/', cacheMiddleware(30), async (req: Request, res: Response) => {
  try {
    const metrics = await MonitoringService.getLatestMetrics();
    
    if (!metrics) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'METRICS_NOT_FOUND',
          message: 'No metrics available. Monitoring service may not be running.',
        },
        meta: {
          requestId: req.headers['x-request-id'] || 'unknown',
          timestamp: new Date().toISOString(),
        },
      });
    }

    res.status(200).json({
      success: true,
      data: metrics,
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error getting metrics:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'METRICS_ERROR',
        message: 'Error retrieving metrics',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route GET /api/metrics/history
 * @desc Get metrics history
 * @access Public
 */
router.get('/history', cacheMiddleware(300), async (req: Request, res: Response) => {
  try {
    const hours = parseInt(req.query.hours as string) || 24;
    
    if (hours < 1 || hours > 168) { // Max 1 week
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_HOURS',
          message: 'Hours must be between 1 and 168 (1 week)',
        },
        meta: {
          requestId: req.headers['x-request-id'] || 'unknown',
          timestamp: new Date().toISOString(),
        },
      });
    }

    const history = await MonitoringService.getMetricsHistory(hours);
    
    res.status(200).json({
      success: true,
      data: {
        history,
        period: {
          hours,
          from: new Date(Date.now() - hours * 60 * 60 * 1000).toISOString(),
          to: new Date().toISOString(),
        },
        summary: {
          totalDataPoints: history.length,
          averageInterval: history.length > 1 
            ? Math.round((history[history.length - 1].timestamp - history[0].timestamp) / (history.length - 1) / 1000)
            : 0,
        },
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error getting metrics history:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'METRICS_HISTORY_ERROR',
        message: 'Error retrieving metrics history',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route GET /api/metrics/alerts
 * @desc Get latest alerts
 * @access Public
 */
router.get('/alerts', cacheMiddleware(60), async (req: Request, res: Response) => {
  try {
    const alerts = await MonitoringService.getLatestAlerts();
    
    res.status(200).json({
      success: true,
      data: alerts || { alerts: [], timestamp: Date.now() },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error getting alerts:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'ALERTS_ERROR',
        message: 'Error retrieving alerts',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route GET /api/metrics/cache
 * @desc Get cache statistics
 * @access Public
 */
router.get('/cache', cacheMiddleware(60), async (req: Request, res: Response) => {
  try {
    const cacheStats = await AppCacheService.getCacheStats();
    const cacheHealth = await AppCacheService.healthCheck();
    
    res.status(200).json({
      success: true,
      data: {
        statistics: cacheStats,
        health: cacheHealth,
        timestamp: new Date().toISOString(),
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error getting cache metrics:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'CACHE_METRICS_ERROR',
        message: 'Error retrieving cache metrics',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route POST /api/metrics/monitoring/start
 * @desc Start monitoring service
 * @access Public
 */
router.post('/monitoring/start', async (req: Request, res: Response) => {
  try {
    const { interval } = req.body;
    const intervalMs = interval && interval >= 10000 ? interval : 30000; // Min 10 seconds
    
    MonitoringService.startMonitoring(intervalMs);
    
    logger.info(`Monitoring service started with interval: ${intervalMs}ms`);
    
    res.status(200).json({
      success: true,
      data: {
        message: 'Monitoring service started successfully',
        interval: intervalMs,
        timestamp: new Date().toISOString(),
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error starting monitoring service:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'MONITORING_START_ERROR',
        message: 'Error starting monitoring service',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route POST /api/metrics/monitoring/stop
 * @desc Stop monitoring service
 * @access Public
 */
router.post('/monitoring/stop', async (req: Request, res: Response) => {
  try {
    MonitoringService.stopMonitoring();
    
    logger.info('Monitoring service stopped');
    
    res.status(200).json({
      success: true,
      data: {
        message: 'Monitoring service stopped successfully',
        timestamp: new Date().toISOString(),
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error stopping monitoring service:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'MONITORING_STOP_ERROR',
        message: 'Error stopping monitoring service',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route GET /api/metrics/monitoring/status
 * @desc Get monitoring service status
 * @access Public
 */
router.get('/monitoring/status', async (req: Request, res: Response) => {
  try {
    const status = await MonitoringService.healthCheck();
    const thresholds = MonitoringService.getAlertThresholds();
    
    res.status(200).json({
      success: true,
      data: {
        ...status,
        thresholds,
        timestamp: new Date().toISOString(),
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error getting monitoring status:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'MONITORING_STATUS_ERROR',
        message: 'Error retrieving monitoring status',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

/**
 * @route PUT /api/metrics/monitoring/thresholds
 * @desc Update alert thresholds
 * @access Public
 */
router.put('/monitoring/thresholds', async (req: Request, res: Response) => {
  try {
    const { thresholds } = req.body;
    
    if (!thresholds || typeof thresholds !== 'object') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_THRESHOLDS',
          message: 'Thresholds must be provided as an object',
        },
        meta: {
          requestId: req.headers['x-request-id'] || 'unknown',
          timestamp: new Date().toISOString(),
        },
      });
    }
    
    MonitoringService.updateAlertThresholds(thresholds);
    const updatedThresholds = MonitoringService.getAlertThresholds();
    
    logger.info('Alert thresholds updated', updatedThresholds);
    
    res.status(200).json({
      success: true,
      data: {
        message: 'Alert thresholds updated successfully',
        thresholds: updatedThresholds,
        timestamp: new Date().toISOString(),
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Error updating thresholds:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'THRESHOLDS_UPDATE_ERROR',
        message: 'Error updating alert thresholds',
        details: process.env.NODE_ENV === 'development' 
          ? error instanceof Error ? error.message : String(error)
          : undefined,
      },
      meta: {
        requestId: req.headers['x-request-id'] || 'unknown',
        timestamp: new Date().toISOString(),
      },
    });
  }
});

export default router;
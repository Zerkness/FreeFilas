import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { logger } from '../utils/logger';

// Type definitions for analytics
interface WhereClause {
  joinedAt?: {
    gte?: Date;
    lte?: Date;
  };
  queueId?: string;
  status?: string;
  servedAt?: {
    not?: null;
  };
}

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const analyticsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  period: z.enum(['day', 'week', 'month', 'year']).default('week'),
  queueId: z.string().optional(),
});

/**
 * @route GET /api/analytics/overview
 * @desc Get analytics overview
 * @access Private (TODO: Add auth middleware)
 */
router.get('/overview', async (req: Request, res: Response) => {
  try {
    // TODO: Get businessId from authenticated user
    // For now, return sample data

    const today = new Date();
    const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get basic metrics
    const totalQueues = await prisma.queue.count();
    const activeQueues = await prisma.queue.count({
      where: {
        status: 'ACTIVE',
      },
    });

    const totalCustomersThisWeek = await prisma.queueCustomer.count({
      where: {
        joinedAt: {
          gte: startOfWeek,
        },
      },
    });

    const completedCustomersThisWeek = await prisma.queueCustomer.count({
      where: {
        status: 'COMPLETED',
        joinedAt: {
          gte: startOfWeek,
        },
      },
    });

    const averageWaitTime = await prisma.queueCustomer.aggregate({
      where: {
        status: 'COMPLETED',
        joinedAt: {
          gte: startOfWeek,
        },
        servedAt: {
          not: null,
        },
      },
      _avg: {
        actualWaitTime: true,
      },
    });

    const overview = {
      totalQueues,
      activeQueues,
      totalCustomersThisWeek,
      completedCustomersThisWeek,
      averageWaitTime: Math.round(averageWaitTime._avg.actualWaitTime || 0),
      completionRate:
        totalCustomersThisWeek > 0
          ? Math.round(
              (completedCustomersThisWeek / totalCustomersThisWeek) * 100
            )
          : 0,
    };

    logger.info('Analytics overview requested', {
      totalQueues,
      activeQueues,
      totalCustomersThisWeek,
    });

    res.status(200).json({
      success: true,
      data: {
        overview,
        period: {
          start: startOfWeek.toISOString(),
          end: today.toISOString(),
          type: 'week',
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Get analytics overview failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'GET_OVERVIEW_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

/**
 * @route GET /api/analytics/queues
 * @desc Get queue analytics
 * @access Private (TODO: Add auth middleware)
 */
router.get('/queues', async (req: Request, res: Response) => {
  try {
    // Validate query parameters
    const query = analyticsQuerySchema.parse(req.query);
    const { startDate, endDate, period, queueId } = query;

    // Set default date range if not provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate
      ? new Date(startDate)
      : new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Build where clause
    const whereClause: WhereClause = {
      joinedAt: {
        gte: start,
        lte: end,
      },
    };

    if (queueId) {
      whereClause.queueId = queueId;
    }

    // Get queue performance data
    const queueStats = await prisma.queue.findMany({
      include: {
        _count: {
          select: {
            customers: {
              where: whereClause,
            },
          },
        },
        customers: {
          where: {
            ...whereClause,
            status: 'COMPLETED',
            servedAt: {
              not: null,
            },
          },
          select: {
            actualWaitTime: true,
            joinedAt: true,
            servedAt: true,
          },
        },
      },
    });

    const queueAnalytics = queueStats.map(queue => {
      const completedCustomers = queue.customers;
      const totalCustomers = queue._count.customers;

      const avgWaitTime =
        completedCustomers.length > 0
          ? completedCustomers.reduce(
              (sum, customer) => sum + (customer.actualWaitTime || 0),
              0
            ) / completedCustomers.length
          : 0;

      const completionRate =
        totalCustomers > 0
          ? (completedCustomers.length / totalCustomers) * 100
          : 0;

      return {
        queueId: queue.id,
        queueName: queue.name,
        totalCustomers,
        completedCustomers: completedCustomers.length,
        averageWaitTime: Math.round(avgWaitTime),
        completionRate: Math.round(completionRate),
        status: queue.status,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        queues: queueAnalytics,
        period: {
          start: start.toISOString(),
          end: end.toISOString(),
          type: period,
        },
        summary: {
          totalQueues: queueAnalytics.length,
          totalCustomers: queueAnalytics.reduce(
            (sum, q) => sum + q.totalCustomers,
            0
          ),
          averageCompletionRate:
            queueAnalytics.length > 0
              ? Math.round(
                  queueAnalytics.reduce((sum, q) => sum + q.completionRate, 0) /
                    queueAnalytics.length
                )
              : 0,
        },
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Parámetros de consulta inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      });
    }

    logger.error('Get queue analytics failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'GET_QUEUE_ANALYTICS_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

/**
 * @route GET /api/analytics/trends
 * @desc Get trend analytics
 * @access Private (TODO: Add auth middleware)
 */
router.get('/trends', async (req: Request, res: Response) => {
  try {
    // Validate query parameters
    const query = analyticsQuerySchema.parse(req.query);
    const { period } = query;

    // Generate sample trend data for now
    // TODO: Implement real trend calculation from database
    const trendData = generateSampleTrendData(period);

    res.status(200).json({
      success: true,
      data: {
        trends: trendData,
        period,
      },
      meta: {
        timestamp: new Date().toISOString(),
        note: 'Datos de muestra - implementación pendiente',
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Parámetros de consulta inválidos',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
      });
    }

    logger.error('Get trends failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'GET_TRENDS_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

/**
 * @route GET /api/analytics/export
 * @desc Export analytics data
 * @access Private (TODO: Add auth middleware)
 */
router.get('/export', async (req: Request, res: Response) => {
  try {
    // TODO: Implement data export functionality
    res.status(501).json({
      success: false,
      error: {
        code: 'NOT_IMPLEMENTED',
        message: 'Exportación de datos no implementada aún',
      },
    });
  } catch (error) {
    logger.error('Export analytics failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'EXPORT_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

// Helper function to generate sample trend data
function generateSampleTrendData(period: string) {
  const now = new Date();
  const data = [];

  let intervals = 7; // Default for week
  let intervalMs = 24 * 60 * 60 * 1000; // 1 day

  switch (period) {
    case 'day':
      intervals = 24;
      intervalMs = 60 * 60 * 1000; // 1 hour
      break;
    case 'week':
      intervals = 7;
      intervalMs = 24 * 60 * 60 * 1000; // 1 day
      break;
    case 'month':
      intervals = 30;
      intervalMs = 24 * 60 * 60 * 1000; // 1 day
      break;
    case 'year':
      intervals = 12;
      intervalMs = 30 * 24 * 60 * 60 * 1000; // 1 month
      break;
  }

  for (let i = intervals - 1; i >= 0; i--) {
    const date = new Date(now.getTime() - i * intervalMs);
    data.push({
      date: date.toISOString(),
      customers: Math.floor(Math.random() * 50) + 10,
      completions: Math.floor(Math.random() * 40) + 8,
      averageWaitTime: Math.floor(Math.random() * 30) + 10,
    });
  }

  return data;
}

export default router;

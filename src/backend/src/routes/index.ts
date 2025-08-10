import { Router } from 'express';
import healthRoutes from './health';
import authRoutes from './auth';
import queueRoutes from './queues';
import whatsappRoutes from './whatsapp';
import qrRoutes from './qr';
import analyticsRoutes from './analytics';
import metricsRoutes from './metrics';

const router = Router();

// API Routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/queues', queueRoutes);
router.use('/whatsapp', whatsappRoutes);
router.use('/qr', qrRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/metrics', metricsRoutes);

// API Info endpoint
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'FreeFilas API v1.0.0',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      queues: '/api/queues',
      whatsapp: '/api/whatsapp',
      qr: '/api/qr',
      analytics: '/api/analytics',
      metrics: '/api/metrics',
    },
    documentation: 'https://github.com/your-repo/freefilas/docs',
    timestamp: new Date().toISOString(),
  });
});

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'ENDPOINT_NOT_FOUND',
      message: `Endpoint ${req.method} ${req.originalUrl} no encontrado`,
      availableEndpoints: [
        'GET /api/health',
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET /api/queues',
        'POST /api/queues',
        'GET /api/whatsapp/webhook',
        'POST /api/whatsapp/webhook',
        'GET /api/analytics/overview',
        'GET /api/metrics',
        'GET /api/metrics/history',
        'GET /api/metrics/alerts',
      ],
    },
    meta: {
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;

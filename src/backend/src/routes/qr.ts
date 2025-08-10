import { Router } from 'express';
import { QRController } from '../controllers/qr.controller';
import { authenticateToken } from '../middleware/auth';
import { apiRateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * @route POST /api/qr/generate
 * @desc Genera un nuevo código QR dinámico
 * @access Private
 */
router.post('/generate', 
  apiRateLimit.middleware(),
  authenticateToken,
  QRController.generateQR
);

/**
 * @route GET /api/qr/:qrId/redirect
 * @desc Redirección desde QR a WhatsApp con mensaje pre-llenado
 * @access Public
 */
router.get('/:qrId/redirect', 
  apiRateLimit.middleware(),
  QRController.redirectToWhatsApp
);

/**
 * @route GET /api/qr/:qrId/analytics
 * @desc Obtiene analytics de conversión del QR
 * @access Private
 */
router.get('/:qrId/analytics', 
  apiRateLimit.middleware(),
  authenticateToken,
  QRController.getQRAnalytics
);

/**
 * @route GET /api/qr/:qrId/image
 * @desc Obtiene la imagen del código QR
 * @access Public
 */
router.get('/:qrId/image', 
  apiRateLimit.middleware(),
  QRController.getQRImage
);

/**
 * @route POST /api/qr/:qrId/conversion
 * @desc Registra una conversión (uso interno)
 * @access Public
 */
router.post('/:qrId/conversion', 
  apiRateLimit.middleware(),
  QRController.recordConversion
);

export default router;
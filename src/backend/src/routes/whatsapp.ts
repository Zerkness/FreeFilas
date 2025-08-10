import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import crypto from 'crypto';
import WhatsAppService from '../services/whatsappService';
import { AppCacheService } from '../services/cache.service';
import { logger } from '../utils/logger';
import { authenticateToken } from '../middleware/auth';
import { getWhatsAppConfig } from '../config/env';
import { whatsappRateLimit } from '../middleware/rateLimit';

const router = Router();
const prisma = new PrismaClient();
const whatsappService = new WhatsAppService(getWhatsAppConfig());

// Validation schemas
const webhookSchema = z.object({
  object: z.string(),
  entry: z.array(
    z.object({
      id: z.string(),
      changes: z.array(
        z.object({
          value: z.object({
            messaging_product: z.string().optional(),
            metadata: z
              .object({
                display_phone_number: z.string(),
                phone_number_id: z.string(),
              })
              .optional(),
            contacts: z.array(z.any()).optional(),
            messages: z
              .array(
                z.object({
                  from: z.string(),
                  id: z.string(),
                  timestamp: z.string(),
                  text: z
                    .object({
                      body: z.string(),
                    })
                    .optional(),
                  type: z.string(),
                })
              )
              .optional(),
            statuses: z.array(z.any()).optional(),
          }),
          field: z.string(),
        })
      ),
    })
  ),
});

/**
 * Middleware to verify WhatsApp webhook signature
 */
const verifyWhatsAppSignature = (req: Request, res: Response, next: any) => {
  try {
    const signature = req.get('X-Hub-Signature-256');
    const { appSecret } = getWhatsAppConfig();
    
    if (!signature || !appSecret || appSecret === 'dev_placeholder') {
      // In development or if no secret is configured, skip verification
      if (process.env.NODE_ENV === 'development') {
        logger.warn('Skipping WhatsApp signature verification in development');
        return next();
      }
      
      logger.error('Missing WhatsApp signature or app secret');
      return res.status(401).json({
        success: false,
        error: {
          code: 'SIGNATURE_MISSING',
          message: 'Firma de webhook requerida',
        },
      });
    }

    // Prefer raw body captured by body parser verify hook
    const rawBody = (req as any).rawBody ?? JSON.stringify(req.body);
    const expectedSignature = 'sha256=' + crypto
      .createHmac('sha256', appSecret)
      .update(rawBody, 'utf8')
      .digest('hex');

    if (signature !== expectedSignature) {
      logger.error('Invalid WhatsApp webhook signature', {
        received: signature,
        expected: expectedSignature,
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_SIGNATURE',
          message: 'Firma de webhook inválida',
        },
      });
    }

    next();
  } catch (error) {
    logger.error('Error verifying WhatsApp signature', {
      error: error instanceof Error ? error.message : String(error),
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'SIGNATURE_VERIFICATION_ERROR',
        message: 'Error verificando firma de webhook',
      },
    });
  }
};

/**
 * Middleware for webhook idempotency
 */
const webhookIdempotency = async (req: Request, res: Response, next: any) => {
  try {
    // Create stable idempotency key by hashing the raw request body
    const rawBody = (req as any).rawBody ?? JSON.stringify(req.body);
    const hash = crypto.createHash('sha256').update(rawBody, 'utf8').digest('hex');
    const idempotencyKey = `whatsapp:webhook:${hash}`;

    // Check if this webhook was already processed (1 hour window)
    const processed = await AppCacheService.get(`processed:${idempotencyKey}`);
    if (processed) {
      logger.info('Webhook already processed', { idempotencyKey });
      return res.status(200).json({
        success: true,
        message: 'Webhook already processed',
      });
    }

    // Prevent concurrent duplicate processing with a short processing lock
    await AppCacheService.set(`processing:${idempotencyKey}`, 'true', 300);
    
    // Cleanup and mark as processed after response finishes
    res.on('finish', async () => {
      try {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          await AppCacheService.set(`processed:${idempotencyKey}`, 'true', 3600);
        }
      } finally {
        await AppCacheService.delete(`processing:${idempotencyKey}`);
      }
    });

    next();
  } catch (error) {
    logger.error('Error in webhook idempotency middleware', {
      error: error instanceof Error ? error.message : String(error),
    });
    next(); // Continue without idempotency on error
  }
};

/**
 * @route GET /api/whatsapp/webhook
 * @desc WhatsApp webhook verification
 * @access Public
 */
router.get('/webhook', (req: Request, res: Response) => {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    const { webhookVerifyToken } = getWhatsAppConfig();

    if (mode === 'subscribe' && token === webhookVerifyToken) {
      logger.info('WhatsApp webhook verified successfully');
      res.status(200).send(challenge);
    } else {
      logger.warn('WhatsApp webhook verification failed', {
        mode,
        token: token ? '[REDACTED]' : 'missing',
        expectedToken: webhookVerifyToken ? '[REDACTED]' : 'missing',
      });
      res.status(403).json({
        success: false,
        error: {
          code: 'WEBHOOK_VERIFICATION_FAILED',
          message: 'Token de verificación inválido',
        },
      });
    }
  } catch (error) {
    logger.error('WhatsApp webhook verification error', {
      error: error instanceof Error ? error.message : String(error),
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'WEBHOOK_ERROR',
        message: 'Error interno del servidor',
      },
    });
  }
});

/**
 * @route POST /api/whatsapp/webhook
 * @desc Handle WhatsApp webhook events
 * @access Public
 */
router.post('/webhook',
  whatsappRateLimit.middleware(),
  verifyWhatsAppSignature,
  webhookIdempotency,
  async (req: Request, res: Response) => {
    try {
      // Validate webhook payload
      const validatedData = webhookSchema.parse(req.body);

      logger.info('WhatsApp webhook received', {
        object: validatedData.object,
        entriesCount: validatedData.entry.length,
      });

      // Use the WhatsApp service to process the webhook
      await whatsappService.processIncomingMessage(validatedData);

      // Always respond with 200 to acknowledge receipt
      res.status(200).json({
        success: true,
        message: 'Webhook processed successfully',
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        logger.warn('Invalid webhook payload', {
          errors: error.errors,
        });
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PAYLOAD',
            message: 'Payload de webhook inválido',
          },
        });
      }

      logger.error('WhatsApp webhook processing error', {
        error: error instanceof Error ? error.message : String(error),
      });

      // Still return 200 to avoid webhook retries
      res.status(200).json({
        success: false,
        error: {
          code: 'PROCESSING_ERROR',
          message: 'Error procesando webhook',
        },
      });
    }
  }
);

/**
 * @route POST /api/whatsapp/send
 * @desc Send WhatsApp message
 * @access Private (TODO: Add auth middleware)
 */
router.post('/send', async (req: Request, res: Response) => {
  try {
    // TODO: Implement WhatsApp message sending
    res.status(501).json({
      success: false,
      error: {
        code: 'NOT_IMPLEMENTED',
        message: 'Envío de mensajes no implementado aún',
      },
    });
  } catch (error) {
    logger.error('Send WhatsApp message failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'SEND_MESSAGE_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

/**
 * @route GET /api/whatsapp/status
 * @desc Get WhatsApp integration status
 * @access Private (TODO: Add auth middleware)
 */
router.get('/status', async (req: Request, res: Response) => {
  try {
    const hasToken = !!process.env.WHATSAPP_TOKEN;
    const hasPhoneNumberId = !!process.env.WHATSAPP_PHONE_NUMBER_ID;
    const hasVerifyToken = !!process.env.WHATSAPP_VERIFY_TOKEN;

    const isConfigured = hasToken && hasPhoneNumberId && hasVerifyToken;

    res.status(200).json({
      success: true,
      data: {
        status: isConfigured ? 'configured' : 'not_configured',
        configuration: {
          hasToken,
          hasPhoneNumberId,
          hasVerifyToken,
        },
        webhookUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/api/whatsapp/webhook`,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Get WhatsApp status failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'GET_STATUS_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

// Helper functions
async function processMessages(value: any) {
  try {
    if (!value.messages || value.messages.length === 0) {
      return;
    }

    for (const message of value.messages) {
      try {
        logger.info('Processing WhatsApp message', {
          messageId: message.id,
          from: message.from,
          type: message.type,
        });

        await whatsappService.handleIncomingMessage(message);
      } catch (error) {
        logger.error('Error processing WhatsApp message', {
          error: error instanceof Error ? error.message : String(error),
          messageId: message.id,
          from: message.from,
        });
      }
    }
  } catch (error) {
    logger.error('Error processing messages', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function processMessageStatus(value: any) {
  try {
    if (!value.statuses || value.statuses.length === 0) {
      return;
    }

    for (const status of value.statuses) {
      logger.info('Processing message status', {
        messageId: status.id,
        status: status.status,
      });

      // Update message status in database
      await prisma.whatsAppMessage.updateMany({
        where: {
          messageId: status.id,
        },
        data: {
          status: status.status.toUpperCase(),
          updatedAt: new Date(),
        },
      });
    }
  } catch (error) {
    logger.error('Error processing message status', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function processTextMessage(from: string, text: string) {
  try {
    const command = text.toLowerCase().trim();

    logger.info('Processing text command', {
      from,
      command,
    });

    // TODO: Implement command processing logic
    switch (command) {
      case 'turno':
      case 'fila':
        // Handle queue join request
        break;
      case 'estado':
        // Handle status request
        break;
      case 'cancelar':
        // Handle cancellation request
        break;
      case 'ayuda':
      case 'help':
        // Send help message
        break;
      default:
        // Send default response
        break;
    }
  } catch (error) {
    logger.error('Error processing text message', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * @route POST /api/whatsapp/send-message
 * @desc Send WhatsApp message
 * @access Private
 */
router.post(
  '/send-message',
  authenticateToken,
  whatsappRateLimit.middleware(),
  async (req: Request, res: Response) => {
    try {
      const { to, message, type = 'text', queueId, customerId } = req.body;

      if (!to || !message) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'Los campos "to" y "message" son requeridos',
          },
        });
      }

      const result = await whatsappService.sendTextMessage(to, message, {
        queueId,
        customerId,
      });

      res.status(200).json({
        success: true,
        data: { result },
        message: 'Mensaje enviado exitosamente',
      });
    } catch (error) {
      logger.error('Error sending WhatsApp message', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'SEND_MESSAGE_FAILED',
          message: 'Error al enviar mensaje',
        },
      });
    }
  }
);

/**
 * @route POST /api/whatsapp/send-template
 * @desc Send WhatsApp template message
 * @access Private
 */
router.post(
  '/send-template',
  authenticateToken,
  whatsappRateLimit.middleware(),
  async (req: Request, res: Response) => {
    try {
      const { to, templateName, languageCode = 'es', components = [], queueId, customerId } = req.body;

      if (!to || !templateName) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'Los campos "to" y "templateName" son requeridos',
          },
        });
      }

      const result = await whatsappService.sendTemplateMessage(
        to,
        templateName,
        languageCode,
        components,
        { queueId, customerId }
      );

      res.status(200).json({
        success: true,
        data: { result },
        message: 'Template enviado exitosamente',
      });
    } catch (error) {
      logger.error('Error sending WhatsApp template', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'SEND_TEMPLATE_FAILED',
          message: 'Error al enviar template',
        },
      });
    }
  }
);

/**
 * @route GET /api/whatsapp/messages/:phoneNumber
 * @desc Get message history for a phone number
 * @access Private
 */
router.get(
  '/messages/:phoneNumber',
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const { phoneNumber } = req.params;
      const { page = '1', limit = '50' } = req.query;
      
      const pageNum = parseInt(page as string);
      const limitNum = Math.min(parseInt(limit as string), 100); // Max 100 messages per request
      const offset = (pageNum - 1) * limitNum;

      const messages = await prisma.whatsAppMessage.findMany({
        where: {
          OR: [
            { from: phoneNumber },
            { to: phoneNumber },
          ],
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip: offset,
        take: limitNum,
        select: {
          id: true,
          whatsappId: true,
          from: true,
          to: true,
          message: true,
          messageType: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const totalMessages = await prisma.whatsAppMessage.count({
        where: {
          OR: [
            { from: phoneNumber },
            { to: phoneNumber },
          ],
        },
      });

      res.status(200).json({
        success: true,
        data: {
          messages,
          pagination: {
            page: pageNum,
            limit: limitNum,
            total: totalMessages,
            totalPages: Math.ceil(totalMessages / limitNum),
          },
        },
      });
    } catch (error) {
      logger.error('Error fetching message history', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber: req.params.phoneNumber,
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'FETCH_MESSAGES_FAILED',
          message: 'Error al obtener historial de mensajes',
        },
      });
    }
  }
);

/**
 * @route POST /api/whatsapp/notify-queue-join
 * @desc Send queue join notification via WhatsApp
 * @access Private
 */
router.post(
  '/notify-queue-join',
  authenticateToken,
  whatsappRateLimit.middleware(),
  async (req: Request, res: Response) => {
    try {
      const { phoneNumber, queueId, queueToken } = req.body;

      if (!phoneNumber || !queueId || !queueToken) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'phoneNumber, queueId y queueToken son requeridos',
          },
        });
      }

      // Get queue information
      const queue = await prisma.queue.findUnique({
        where: { id: queueId },
        include: {
          business: {
            select: { name: true },
          },
          _count: {
            select: { customers: true },
          },
        },
      });

      if (!queue) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'QUEUE_NOT_FOUND',
            message: 'Cola no encontrada',
          },
        });
      }

      // Get customer position in queue
      const customer = await prisma.queueCustomer.findFirst({
        where: {
          queueId,
          phoneNumber,
          status: 'WAITING',
        },
        orderBy: { createdAt: 'asc' },
      });

      if (!customer) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'CUSTOMER_NOT_FOUND',
            message: 'Cliente no encontrado en la cola',
          },
        });
      }

      // Calculate position (1-based)
      const position = await prisma.queueCustomer.count({
        where: {
          queueId,
          status: 'WAITING',
          createdAt: {
            lte: customer.createdAt,
          },
        },
      });

      // Calculate estimated wait time (simple calculation: position * avgServiceTime)
      const estimatedWaitTime = position * (queue.estimatedWaitTime || 10);

      const result = await whatsappService.sendQueueJoinNotification(
        phoneNumber,
        queue.name,
        position,
        estimatedWaitTime,
        queueToken
      );

      res.status(200).json({
        success: true,
        data: { result },
        message: 'Notificación de ingreso a cola enviada',
      });
    } catch (error) {
      logger.error('Error sending queue join notification', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'SEND_NOTIFICATION_FAILED',
          message: 'Error al enviar notificación',
        },
      });
    }
  }
);

/**
 * @route POST /api/whatsapp/notify-queue-call
 * @desc Send queue call notification via WhatsApp
 * @access Private
 */
router.post(
  '/notify-queue-call',
  authenticateToken,
  whatsappRateLimit.middleware(),
  async (req: Request, res: Response) => {
    try {
      const { phoneNumber, queueId } = req.body;

      if (!phoneNumber || !queueId) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_REQUIRED_FIELDS',
            message: 'phoneNumber y queueId son requeridos',
          },
        });
      }

      // Get queue and business information
      const queue = await prisma.queue.findUnique({
        where: { id: queueId },
        include: {
          business: {
            select: { name: true },
          },
        },
      });

      if (!queue) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'QUEUE_NOT_FOUND',
            message: 'Cola no encontrada',
          },
        });
      }

      const result = await whatsappService.sendQueueCallNotification(
        phoneNumber,
        queue.name,
        queue.business.name
      );

      res.status(200).json({
        success: true,
        data: { result },
        message: 'Notificación de llamada enviada',
      });
    } catch (error) {
      logger.error('Error sending queue call notification', {
        error: error instanceof Error ? error.message : String(error),
      });
      res.status(500).json({
        success: false,
        error: {
          code: 'SEND_NOTIFICATION_FAILED',
          message: 'Error al enviar notificación',
        },
      });
    }
  }
);

/**
 * @route GET /api/whatsapp/status
 * @desc Get WhatsApp integration status
 * @access Private
 */
router.get('/status', authenticateToken, async (req: Request, res: Response) => {
  try {
    const config = getWhatsAppConfig();
    
    const hasToken = !!config.accessToken && config.accessToken !== 'dev_placeholder';
    const hasPhoneNumberId = !!config.phoneNumberId && config.phoneNumberId !== 'dev_placeholder';
    const hasVerifyToken = !!config.webhookVerifyToken && config.webhookVerifyToken !== 'dev_placeholder';
    const hasAppSecret = !!config.appSecret && config.appSecret !== 'dev_placeholder';

    const isConfigured = hasToken && hasPhoneNumberId && hasVerifyToken && hasAppSecret;

    res.status(200).json({
      success: true,
      data: {
        status: isConfigured ? 'configured' : 'not_configured',
        configuration: {
          hasToken,
          hasPhoneNumberId,
          hasVerifyToken,
          hasAppSecret,
        },
        webhookUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/api/whatsapp/webhook`,
      },
      meta: {
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Get WhatsApp status failed', {
      error: error instanceof Error ? error.message : String(error),
    });

    res.status(500).json({
      success: false,
      error: {
        code: 'GET_STATUS_FAILED',
        message: 'Error interno del servidor',
      },
    });
  }
});

export default router;

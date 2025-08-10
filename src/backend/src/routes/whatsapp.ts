import { Router, Request, Response, NextFunction } from 'express';

// Extended Request interface for rawBody
interface RequestWithRawBody extends Request {
  rawBody?: string;
}
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import crypto from 'crypto';
import WhatsAppService from '../services/whatsappService';
import { AppCacheService } from '../services/cache.service';
import { logger } from '../utils/logger';
import { authenticateToken } from '../middleware/auth';
import { getWhatsAppConfig } from '../config/env';
import { whatsappRateLimit } from '../middleware/rateLimit';
import { rateLimitMiddleware } from '../middleware/cache.middleware';
import { eventEmitter } from '../lib/events';
import { queueService } from '../services/queueService';

// WhatsApp Message Interface
interface WhatsAppMessage {
  type: 'text' | 'template' | 'interactive' | 'image' | 'document';
  text?: { body: string };
  template?: {
    name: string;
    language: { code: string };
    components?: unknown[];
  };
  interactive?: unknown;
  image?: { link: string; caption?: string };
  document?: { link: string; filename?: string };
}

// WhatsApp Webhook Value Interface
interface WhatsAppWebhookValue {
  messages?: Array<{
    id: string;
    from: string;
    type: string;
    timestamp: string;
    text?: { body: string };
    image?: { id: string; mime_type: string; sha256: string };
    document?: { id: string; filename: string; mime_type: string };
    interactive?: unknown;
  }>;
  statuses?: Array<{
    id: string;
    status: string;
    timestamp: string;
    recipient_id: string;
  }>;
}

const router = Router();
const prisma = new PrismaClient();
const whatsappService = new WhatsAppService(getWhatsAppConfig());

// Validation schemas
const contactSchema = z.object({
  profile: z.object({
    name: z.string(),
  }),
  wa_id: z.string(),
});

const statusSchema = z.object({
  id: z.string(),
  status: z.string(),
  timestamp: z.string(),
  recipient_id: z.string(),
  conversation: z.object({
    id: z.string(),
    expiration_timestamp: z.string().optional(),
  }).optional(),
  pricing: z.object({
    billable: z.boolean(),
    pricing_model: z.string(),
    category: z.string(),
  }).optional(),
});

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
            contacts: z.array(contactSchema).optional(),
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
            statuses: z.array(statusSchema).optional(),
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
const verifyWhatsAppSignature = (req: Request, res: Response, next: NextFunction) => {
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
    const rawBody = (req as RequestWithRawBody).rawBody ?? JSON.stringify(req.body);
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
const webhookIdempotency = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Create stable idempotency key by hashing the raw request body
    const rawBody = (req as RequestWithRawBody).rawBody ?? JSON.stringify(req.body);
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

// Helper function para enviar mensajes de WhatsApp
async function sendWhatsAppMessage(phoneNumber: string, message: WhatsAppMessage) {
  try {
    const response = await fetch(
      `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: phoneNumber,
          ...message,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      logger.error('Failed to send WhatsApp message', {
        status: response.status,
        error: errorData,
        phoneNumber,
      });
      throw new Error(`WhatsApp API error: ${response.status}`);
    }

    const result = await response.json();
    logger.info('WhatsApp message sent successfully', {
      phoneNumber,
      messageId: result.messages?.[0]?.id,
    });

    return result;
  } catch (error) {
    logger.error('Error sending WhatsApp message', {
      error: error instanceof Error ? error.message : String(error),
      phoneNumber,
    });
    throw error;
  }
}

// Helper functions para manejo de comandos
async function handleQueueTokenJoin(phoneNumber: string, queueToken: string) {
  try {
    // Buscar la fila por token
    const queue = await prisma.queue.findFirst({
      where: {
        queueToken,
        isActive: true,
      },
      include: {
        business: {
          select: {
            businessName: true,
          },
        },
      },
    });

    if (!queue) {
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: '❌ Código de fila no válido o fila inactiva. Por favor verifica el código QR.',
         },
       });
      return;
    }

    // Verificar si el cliente ya está en la fila
    const existingCustomer = await prisma.queueCustomer.findFirst({
      where: {
        queueId: queue.id,
        phoneNumber,
        status: 'WAITING',
      },
    });

    if (existingCustomer) {
      const position = await prisma.queueCustomer.count({
        where: {
          queueId: queue.id,
          status: 'WAITING',
          createdAt: {
            lte: existingCustomer.createdAt,
          },
        },
      });
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: `✅ Ya estás en la fila "${queue.name}" de ${queue.business.businessName}.\n\n📍 Tu posición: ${position}\n🕐 Tiempo estimado: ${existingCustomer.estimatedWaitTime || 10} min`,
         },
       });
      return;
    }

    // Verificar capacidad de la fila
    if (queue.maxCapacity && queue.currentSize >= queue.maxCapacity) {
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: `❌ La fila "${queue.name}" está llena. Capacidad máxima: ${queue.maxCapacity}`,
         },
       });
      return;
    }

    // Agregar cliente a la fila
    const customer = await prisma.queueCustomer.create({
      data: {
        queueId: queue.id,
        name: phoneNumber,
        phoneNumber,
        status: 'WAITING',
        estimatedWaitTime: queue.estimatedWaitTime || 10,
      },
    });

    const position = await prisma.queueCustomer.count({
      where: {
        queueId: queue.id,
        status: 'WAITING',
        createdAt: {
          lte: customer.createdAt,
        },
      },
    });

    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: `🎉 ¡Te has unido exitosamente!\n\n📋 Fila: "${queue.name}"\n🏢 Negocio: ${queue.business.businessName}\n📍 Tu posición: ${position}\n🕐 Tiempo estimado: ${customer.estimatedWaitTime} min\n\n💡 Envía "estado" para consultar tu posición.`,
       },
     });

  } catch (error) {
    logger.error('Error joining queue by token', {
      error: error instanceof Error ? error.message : String(error),
      phoneNumber,
      queueToken,
    });
    
    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: '❌ Error al unirse a la fila. Por favor intenta nuevamente.',
       },
     });
  }
}

async function handleJoinQueueRequest(phoneNumber: string) {
  try {
    // Buscar filas activas
    const activeQueues = await prisma.queue.findMany({
      where: {
        isActive: true,
      },
      include: {
        business: {
          select: {
            name: true,
          },
        },
      },
      take: 10,
    });

    if (activeQueues.length === 0) {
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: '❌ No hay filas activas disponibles en este momento.',
         },
       });
      return;
    }

    if (activeQueues.length === 1) {
      // Auto-unirse si solo hay una fila
      await handleQueueTokenJoin(phoneNumber, activeQueues[0].queueToken);
      return;
    }

    // Mostrar lista de filas disponibles
    let message = '📋 *Filas disponibles:*\n\n';
    activeQueues.forEach((queue, index) => {
      message += `${index + 1}. **${queue.name}**\n`;
      message += `   🏢 ${queue.business.name}\n`;
      message += `   👥 ${queue.currentSize}/${queue.maxCapacity || '∞'} personas\n`;
      message += `   ⏱️ ~${queue.estimatedWaitTime || 0} min promedio\n\n`;
    });

    message += '💡 *Para unirte a una fila específica, escanea su código QR o envía el código de la fila.*';

    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: message,
       },
     });

  } catch (error) {
    logger.error('Error handling join queue request', {
      error: error instanceof Error ? error.message : String(error),
      phoneNumber,
    });
    
    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: '❌ Error al buscar filas disponibles. Por favor intenta nuevamente.',
       },
     });
  }
}

async function handleStatusRequest(phoneNumber: string) {
  try {
    // Buscar cliente en filas activas
    const customerInQueue = await prisma.queueCustomer.findFirst({
      where: {
        phoneNumber,
        status: {
          in: ['WAITING', 'CALLED'],
        },
      },
      include: {
        queue: {
          select: {
            name: true,
            business: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!customerInQueue) {
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: '❌ No estás en ninguna fila actualmente.\n\n💡 Envía "fila" para ver las filas disponibles.',
         },
       });
      return;
    }

    const position = await prisma.queueCustomer.count({
      where: {
        queueId: customerInQueue.queueId,
        status: 'WAITING',
        createdAt: {
          lte: customerInQueue.createdAt,
        },
      },
    });

    const statusEmoji = customerInQueue.status === 'CALLED' ? '📢' : '⏳';
    const statusText = customerInQueue.status === 'CALLED' ? 'Te están llamando' : 'Esperando';

    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: `${statusEmoji} *Estado de tu turno:*\n\n📋 Fila: "${customerInQueue.queue.name}"\n🏢 Negocio: ${customerInQueue.queue.business.name}\n📍 Posición: ${position}\n⏱️ Tiempo estimado: ${customerInQueue.estimatedWaitTime} min\n🔄 Estado: ${statusText}`,
       },
     });

  } catch (error) {
    logger.error('Error handling status request', {
      error: error instanceof Error ? error.message : String(error),
      phoneNumber,
    });
    
    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: '❌ Error al consultar tu estado. Por favor intenta nuevamente.',
       },
     });
  }
}

async function handleLeaveQueueRequest(phoneNumber: string) {
  try {
    // Buscar cliente en filas activas
    const customerInQueue = await prisma.queueCustomer.findFirst({
      where: {
        phoneNumber,
        status: {
          in: ['WAITING', 'CALLED'],
        },
      },
      include: {
        queue: {
          select: {
            name: true,
            business: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (!customerInQueue) {
      await sendWhatsAppMessage(phoneNumber, {
         type: 'text',
         text: {
           body: '❌ No estás en ninguna fila actualmente.',
         },
       });
      return;
    }

    // Actualizar estado del cliente
    await prisma.queueCustomer.update({
      where: { id: customerInQueue.id },
      data: { status: 'CANCELLED' },
    });

    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: `✅ Has salido exitosamente de la fila "${customerInQueue.queue.name}" de ${customerInQueue.queue.business.name}.`,
       },
     });

  } catch (error) {
    logger.error('Error handling leave queue request', {
      error: error instanceof Error ? error.message : String(error),
      phoneNumber,
    });
    
    await sendWhatsAppMessage(phoneNumber, {
       type: 'text',
       text: {
         body: '❌ Error al salir de la fila. Por favor intenta nuevamente.',
       },
     });
  }
}

async function handleHelpRequest(phoneNumber: string) {
  const helpMessage = `🤖 *Comandos disponibles:*\n\n` +
    `📋 *"fila"* - Ver filas disponibles\n` +
    `📍 *"estado"* - Consultar tu posición\n` +
    `🚪 *"salir"* - Abandonar la fila\n` +
    `❓ *"ayuda"* - Mostrar esta ayuda\n\n` +
    `💡 *Tip:* También puedes enviar el código QR de una fila para unirte directamente.`;

  await sendWhatsAppMessage(phoneNumber, {
     type: 'text',
     text: {
       body: helpMessage,
     },
   });
}

async function handleDefaultResponse(phoneNumber: string) {
  await sendWhatsAppMessage(phoneNumber, {
    type: 'text',
    text: {
      body: '❓ No entiendo ese comando.\n\n💡 Envía "ayuda" para ver los comandos disponibles.',
    },
  });
}

async function processMessages(value: WhatsAppWebhookValue) {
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

async function processMessageStatus(value: WhatsAppWebhookValue) {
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

    // Verificar si es un token de fila (formato: XXXXXX-XXXXXX)
    const queueTokenPattern = /^[A-Z0-9]{6,}-[A-Z0-9]{6,}$/;
    if (queueTokenPattern.test(text.toUpperCase())) {
      // Procesar como token de fila
      await handleQueueTokenJoin(from, text.toUpperCase());
      return;
    }

    switch (command) {
      case 'turno':
      case 'fila':
      case 'join':
      case 'unir':
        await handleJoinQueueRequest(from);
        break;
      case 'estado':
      case 'status':
        await handleStatusRequest(from);
        break;
      case 'cancelar':
      case 'salir':
      case 'leave':
        await handleLeaveQueueRequest(from);
        break;
      case 'ayuda':
      case 'help':
        await handleHelpRequest(from);
        break;
      default:
        // Enviar mensaje de ayuda por defecto
        await handleDefaultResponse(from);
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

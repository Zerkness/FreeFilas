import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import WhatsAppService from '../services/whatsappService';
import { logger } from '../utils/logger';
import { authenticateToken } from '../middleware/auth';
import { getWhatsAppConfig } from '../config/env';

const router = Router();
const prisma = new PrismaClient();
const whatsappService = new WhatsAppService(getWhatsAppConfig());

// Validation schemas
const webhookSchema = z.object({
  object: z.string(),
  entry: z.array(z.object({
    id: z.string(),
    changes: z.array(z.object({
      value: z.object({
        messaging_product: z.string().optional(),
        metadata: z.object({
          display_phone_number: z.string(),
          phone_number_id: z.string()
        }).optional(),
        contacts: z.array(z.any()).optional(),
        messages: z.array(z.object({
          from: z.string(),
          id: z.string(),
          timestamp: z.string(),
          text: z.object({
            body: z.string()
          }).optional(),
          type: z.string()
        })).optional(),
        statuses: z.array(z.any()).optional()
      }),
      field: z.string()
    }))
  }))
});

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
    
    const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN || 'freefilas-webhook-token';
    
    if (mode === 'subscribe' && token === verifyToken) {
      logger.info('WhatsApp webhook verified successfully');
      res.status(200).send(challenge);
    } else {
      logger.warn('WhatsApp webhook verification failed', {
        mode,
        token: token ? '[REDACTED]' : 'missing',
        expectedToken: verifyToken ? '[REDACTED]' : 'missing'
      });
      res.status(403).json({
        success: false,
        error: {
          code: 'WEBHOOK_VERIFICATION_FAILED',
          message: 'Token de verificación inválido'
        }
      });
    }
  } catch (error) {
    logger.error('WhatsApp webhook verification error', { error: error instanceof Error ? error.message : String(error) });
    res.status(500).json({
      success: false,
      error: {
        code: 'WEBHOOK_ERROR',
        message: 'Error interno del servidor'
      }
    });
  }
});

/**
 * @route POST /api/whatsapp/webhook
 * @desc Handle WhatsApp webhook events
 * @access Public
 */
router.post('/webhook', async (req: Request, res: Response) => {
  try {
    // Validate webhook payload
    const validatedData = webhookSchema.parse(req.body);
    
    logger.info('WhatsApp webhook received', {
      object: validatedData.object,
      entriesCount: validatedData.entry.length
    });
    
    // Process each entry
    for (const entry of validatedData.entry) {
      for (const change of entry.changes) {
        if (change.field === 'messages') {
          await processMessages(change.value);
        }
        
        if (change.field === 'message_status') {
          await processMessageStatus(change.value);
        }
      }
    }
    
    // Always respond with 200 to acknowledge receipt
    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      logger.warn('Invalid webhook payload', {
        errors: error.errors
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_PAYLOAD',
          message: 'Payload de webhook inválido'
        }
      });
    }
    
    logger.error('WhatsApp webhook processing error', { error: error instanceof Error ? error.message : String(error) });
    
    // Still return 200 to avoid webhook retries
    res.status(200).json({
      success: false,
      error: {
        code: 'PROCESSING_ERROR',
        message: 'Error procesando webhook'
      }
    });
  }
});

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
        message: 'Envío de mensajes no implementado aún'
      }
    });
  } catch (error) {
    logger.error('Send WhatsApp message failed', { error: error instanceof Error ? error.message : String(error) });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'SEND_MESSAGE_FAILED',
        message: 'Error interno del servidor'
      }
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
          hasVerifyToken
        },
        webhookUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/api/whatsapp/webhook`
      },
      meta: {
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Get WhatsApp status failed', { error: error instanceof Error ? error.message : String(error) });
    
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_STATUS_FAILED',
        message: 'Error interno del servidor'
      }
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
          type: message.type
        });
        
        await whatsappService.handleIncomingMessage(message);
      } catch (error) {
        logger.error('Error processing WhatsApp message', { 
          error: error instanceof Error ? error.message : String(error), 
          messageId: message.id,
          from: message.from 
        });
      }
    }
  } catch (error) {
    logger.error('Error processing messages', { error: error instanceof Error ? error.message : String(error) });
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
        status: status.status
      });
      
      // Update message status in database
      await prisma.whatsAppMessage.updateMany({
        where: {
          messageId: status.id
        },
        data: {
          status: status.status.toUpperCase(),
          updatedAt: new Date()
        }
      });
    }
  } catch (error) {
    logger.error('Error processing message status', { error: error instanceof Error ? error.message : String(error) });
  }
}

async function processTextMessage(from: string, text: string) {
  try {
    const command = text.toLowerCase().trim();
    
    logger.info('Processing text command', {
      from,
      command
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
    logger.error('Error processing text message', { error: error instanceof Error ? error.message : String(error) });
  }
}

/**
 * @route POST /api/whatsapp/send-message
 * @desc Send WhatsApp message
 * @access Private
 */
router.post('/send-message', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { to, message, type = 'text' } = req.body;
    
    if (!to || !message) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'Los campos "to" y "message" son requeridos'
        }
      });
    }
    
    const result = await whatsappService.sendTextMessage(to, message);
    
    res.status(200).json({
      success: true,
      data: { result },
      message: 'Mensaje enviado exitosamente'
    });
  } catch (error) {
    logger.error('Error sending WhatsApp message', { error: error instanceof Error ? error.message : String(error) });
    res.status(500).json({
      success: false,
      error: {
        code: 'SEND_MESSAGE_FAILED',
        message: 'Error al enviar mensaje'
      }
    });
  }
});

/**
 * @route POST /api/whatsapp/send-template
 * @desc Send WhatsApp template message
 * @access Private
 */
router.post('/send-template', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { to, templateName, parameters = [] } = req.body;
    
    if (!to || !templateName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'Los campos "to" y "templateName" son requeridos'
        }
      });
    }
    
    const result = await whatsappService.sendTemplateMessage(to, templateName, parameters);
    
    res.status(200).json({
      success: true,
      data: { result },
      message: 'Template enviado exitosamente'
    });
  } catch (error) {
    logger.error('Error sending WhatsApp template', { error: error instanceof Error ? error.message : String(error) });
    res.status(500).json({
      success: false,
      error: {
        code: 'SEND_TEMPLATE_FAILED',
        message: 'Error al enviar template'
      }
    });
  }
});

/**
 * @route GET /api/whatsapp/messages/:phoneNumber
 * @desc Get message history for a phone number
 * @access Private
 */
router.get('/messages/:phoneNumber', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { phoneNumber } = req.params;
    const { limit = 50, offset = 0 } = req.query;
    
    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PHONE_NUMBER',
          message: 'Número de teléfono es requerido'
        }
      });
    }
    
    const messages = await prisma.whatsAppMessage.findMany({
      where: {
        OR: [
          { from: phoneNumber },
          { to: phoneNumber }
        ]
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: parseInt(limit as string),
      skip: parseInt(offset as string)
    });
    
    res.status(200).json({
      success: true,
      data: { messages },
      message: 'Historial de mensajes obtenido exitosamente'
    });
  } catch (error) {
    logger.error('Error fetching message history', { error: error instanceof Error ? error.message : String(error) });
    return res.status(500).json({
      success: false,
      error: {
        code: 'FETCH_MESSAGES_FAILED',
        message: 'Error al obtener historial de mensajes'
      }
    });
  }
});

/**
 * @route POST /api/whatsapp/notify-queue-join
 * @desc Send queue join notification
 * @access Private
 */
router.post('/notify-queue-join', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { phoneNumber, queueName, position, estimatedWaitTime, queueToken } = req.body;
    
    if (!phoneNumber || !queueName || position === undefined) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'Los campos "phoneNumber", "queueName" y "position" son requeridos'
        }
      });
    }
    
    // TODO: Generar queueToken si no se proporciona
    const token = queueToken || `QUEUE-${Date.now()}`;
    
    await whatsappService.sendQueueJoinNotification(
      phoneNumber,
      queueName,
      position,
      estimatedWaitTime,
      token
    );
    
    res.status(200).json({
      success: true,
      message: 'Notificación de unión a cola enviada'
    });
  } catch (error) {
    logger.error('Error sending queue join notification', { error: error instanceof Error ? error.message : String(error) });
    return res.status(500).json({
      success: false,
      error: {
        code: 'SEND_NOTIFICATION_FAILED',
        message: 'Error al enviar notificación'
      }
    });
  }
});

/**
 * @route POST /api/whatsapp/notify-queue-call
 * @desc Send queue call notification
 * @access Private
 */
router.post('/notify-queue-call', authenticateToken, async (req: Request, res: Response) => {
  try {
    const { phoneNumber, queueName } = req.body;
    
    if (!phoneNumber || !queueName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_REQUIRED_FIELDS',
          message: 'Los campos "phoneNumber" y "queueName" son requeridos'
        }
      });
    }
    
    // TODO: Obtener businessName del usuario autenticado
    const businessName = 'FreeFilas'; // Valor temporal
    await whatsappService.sendQueueCallNotification(phoneNumber, queueName, businessName);
    
    res.status(200).json({
      success: true,
      message: 'Notificación de llamada enviada'
    });
  } catch (error) {
    logger.error('Error sending queue call notification', { 
      error: error instanceof Error ? error.message : String(error) 
    });
    return res.status(500).json({
      success: false,
      error: {
        code: 'NOTIFICATION_ERROR',
        message: 'Error al enviar notificación'
      }
    });
  }
});

export default router;
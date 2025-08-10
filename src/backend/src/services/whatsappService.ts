import axios, { AxiosInstance } from 'axios';
import {
  PrismaClient,
  WhatsAppMessage,
  MessageStatus,
  WhatsAppMessageType,
} from '@prisma/client';
import { logger } from '../utils/logger';
import { EventEmitter } from 'events';

interface WhatsAppConfig {
  accessToken: string;
  phoneNumberId: string;
  webhookVerifyToken: string;
  businessId: string;
  apiVersion?: string;
}

interface TemplateComponent {
  type: 'header' | 'body' | 'footer' | 'button';
  sub_type?: 'quick_reply' | 'url';
  index?: string;
  parameters?: TemplateParameter[];
}

interface TemplateParameter {
  type: 'text' | 'currency' | 'date_time' | 'image' | 'document' | 'video';
  text?: string;
  currency?: {
    fallback_value: string;
    code: string;
    amount_1000: number;
  };
  date_time?: {
    fallback_value: string;
  };
  image?: {
    id?: string;
    link?: string;
  };
  document?: {
    id?: string;
    link?: string;
    filename?: string;
  };
  video?: {
    id?: string;
    link?: string;
  };
}

interface WhatsAppWebhookData {
  object: 'whatsapp_business_account';
  entry: Array<{
    id: string;
    changes: Array<{
      value: {
        messaging_product: 'whatsapp';
        metadata: WhatsAppMetadata;
        contacts?: Array<{
          profile: {
            name: string;
          };
          wa_id: string;
        }>;
        messages?: WebhookMessage[];
        statuses?: WebhookStatus[];
      };
      field: 'messages';
    }>;
  }>;
}

interface WhatsAppMetadata {
  display_phone_number: string;
  phone_number_id: string;
}

interface BusinessInfo {
  id: string;
  name?: string;
  isActive: boolean;
  phoneNumberId?: string;
}

interface PhoneNumberInfo {
  verified_name: string;
  display_phone_number: string;
  id: string;
  quality_rating: string;
}

interface SendMessageData {
  to: string;
  type: 'text' | 'template';
  text?: {
    body: string;
  };
  template?: {
    name: string;
    language: {
      code: string;
    };
    components?: TemplateComponent[];
  };
}

interface WebhookMessage {
  id: string;
  from: string;
  timestamp: string;
  type: string;
  text?: {
    body: string;
  };
  button?: {
    text: string;
    payload: string;
  };
  interactive?: {
    type: string;
    button_reply?: {
      id: string;
      title: string;
    };
    list_reply?: {
      id: string;
      title: string;
    };
  };
}

interface WhatsAppError {
  code: number;
  title: string;
  message: string;
  error_data?: {
    details: string;
  };
}

interface WebhookStatus {
  id: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  recipient_id: string;
  errors?: WhatsAppError[];
}

class WhatsAppService extends EventEmitter {
  private prisma: PrismaClient;
  private client: AxiosInstance;
  private config: WhatsAppConfig;

  constructor(config: WhatsAppConfig) {
    super();
    this.prisma = new PrismaClient();
    this.config = {
      ...config,
      apiVersion: config.apiVersion || 'v18.0',
    };

    this.client = axios.create({
      baseURL: `https://graph.facebook.com/${this.config.apiVersion}`,
      headers: {
        Authorization: `Bearer ${this.config.accessToken}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    });

    // Interceptor para logging
    this.client.interceptors.request.use(
      config => {
        logger.info('WhatsApp API Request', {
          method: config.method,
          url: config.url,
          data: config.data,
        });
        return config;
      },
      error => {
        logger.error('WhatsApp API Request Error', {
          error: error instanceof Error ? error.message : String(error),
        });
        return Promise.reject(error);
      }
    );

    this.client.interceptors.response.use(
      response => {
        logger.info('WhatsApp API Response', {
          status: response.status,
          data: response.data,
        });
        return response;
      },
      error => {
        logger.error('WhatsApp API Response Error', {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
        });
        return Promise.reject(error);
      }
    );
  }

  /**
   * Enviar mensaje de texto
   */
  async sendTextMessage(
    to: string,
    message: string,
    context?: {
      queueId?: string;
      customerId?: string;
      messageType?: WhatsAppMessageType;
    }
  ): Promise<WhatsAppMessage> {
    try {
      const messageData: SendMessageData = {
        to: this.formatPhoneNumber(to),
        type: 'text',
        text: {
          body: message,
        },
      };

      const response = await this.client.post(
        `/${this.config.phoneNumberId}/messages`,
        messageData
      );

      const whatsappMessageId = response.data.messages[0].id;

      // Guardar mensaje en la base de datos
      const savedMessage = await this.prisma.whatsAppMessage.create({
        data: {
          businessId: this.config.businessId,
          whatsappId: whatsappMessageId,
          from: this.config.phoneNumberId,
          to: this.formatPhoneNumber(to),
          message: message,
          metadata: {
            text: {
              body: message,
            },
          },
          status: MessageStatus.SENT,
          customerId: context?.customerId || null,
          messageType: context?.messageType || WhatsAppMessageType.TEXT,
        },
      });

      logger.info('Text message sent successfully', {
        messageId: whatsappMessageId,
        to: this.formatPhoneNumber(to),
        queueId: context?.queueId,
      });

      // Emit event
      this.emit('messageSent', {
        message: savedMessage,
        context,
      });

      return savedMessage;
    } catch (error) {
      logger.error('Failed to send text message', {
        error: error instanceof Error ? error.message : String(error),
        to,
        message: message.substring(0, 100),
      });
      throw new Error('Error al enviar mensaje de WhatsApp');
    }
  }

  /**
   * Enviar mensaje con template
   */
  async sendTemplateMessage(
    to: string,
    templateName: string,
    languageCode: string = 'es',
    components?: TemplateComponent[],
    context?: {
      queueId?: string;
      customerId?: string;
      messageType?: WhatsAppMessageType;
    }
  ): Promise<WhatsAppMessage> {
    try {
      const messageData: SendMessageData = {
        to: this.formatPhoneNumber(to),
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: languageCode,
          },
          components: components || [],
        },
      };

      const response = await this.client.post(
        `/${this.config.phoneNumberId}/messages`,
        messageData
      );

      const whatsappMessageId = response.data.messages[0].id;

      // Guardar mensaje en la base de datos
      const savedMessage = await this.prisma.whatsAppMessage.create({
        data: {
          businessId: this.config.businessId,
          whatsappId: whatsappMessageId,
          from: this.config.phoneNumberId,
          to: this.formatPhoneNumber(to),
          message: `Template: ${templateName}`,
          templateName: templateName,
          metadata: {
            template: {
              name: templateName,
              language: { code: languageCode },
              components,
            },
          },
          status: MessageStatus.SENT,
          customerId: context?.customerId || null,
          messageType: context?.messageType || WhatsAppMessageType.TEMPLATE,
        },
      });

      logger.info('Template message sent successfully', {
        messageId: whatsappMessageId,
        to: this.formatPhoneNumber(to),
        templateName,
        queueId: context?.queueId,
      });

      // Emit event
      this.emit('messageSent', {
        message: savedMessage,
        context,
      });

      return savedMessage;
    } catch (error) {
      logger.error('Failed to send template message', {
        error: error instanceof Error ? error.message : String(error),
        to,
        templateName,
      });
      throw new Error('Error al enviar template de WhatsApp');
    }
  }

  /**
   * Notificaciones específicas para filas
   */
  async sendQueueJoinNotification(
    phoneNumber: string,
    queueName: string,
    position: number,
    estimatedWaitTime: number,
    queueToken: string
  ): Promise<WhatsAppMessage> {
    const message =
      `🎫 *¡Te has unido a la fila!*\n\n` +
      `📍 Fila: *${queueName}*\n` +
      `🔢 Tu posición: *${position}*\n` +
      `⏰ Tiempo estimado: *${estimatedWaitTime} minutos*\n` +
      `🎟️ Tu código: *${queueToken}*\n\n` +
      `Te notificaremos cuando sea tu turno. ¡Gracias por esperar! 😊`;

    return this.sendTextMessage(phoneNumber, message, {
      messageType: WhatsAppMessageType.TEMPLATE,
    });
  }

  async sendQueueCallNotification(
    phoneNumber: string,
    queueName: string,
    businessName: string
  ): Promise<WhatsAppMessage> {
    const message =
      `🔔 *¡Es tu turno!*\n\n` +
      `📍 Fila: *${queueName}*\n` +
      `🏢 Negocio: *${businessName}*\n\n` +
      `Por favor, acércate al mostrador. ¡Te están esperando! 🚀`;

    return this.sendTextMessage(phoneNumber, message, {
      messageType: WhatsAppMessageType.TEMPLATE,
    });
  }

  async sendQueueReminderNotification(
    phoneNumber: string,
    queueName: string,
    position: number,
    estimatedWaitTime: number
  ): Promise<WhatsAppMessage> {
    const message =
      `⏰ *Recordatorio de fila*\n\n` +
      `📍 Fila: *${queueName}*\n` +
      `🔢 Tu posición actual: *${position}*\n` +
      `⏰ Tiempo estimado: *${estimatedWaitTime} minutos*\n\n` +
      `¡Pronto será tu turno! 😊`;

    return this.sendTextMessage(phoneNumber, message, {
      messageType: WhatsAppMessageType.TEMPLATE,
    });
  }

  async sendQueueCancelledNotification(
    phoneNumber: string,
    queueName: string,
    reason: string
  ): Promise<WhatsAppMessage> {
    const message =
      `❌ *Fila cancelada*\n\n` +
      `📍 Fila: *${queueName}*\n` +
      `📝 Motivo: *${reason}*\n\n` +
      `Lamentamos las molestias. Puedes volver a unirte cuando esté disponible.`;

    return this.sendTextMessage(phoneNumber, message, {
      messageType: WhatsAppMessageType.TEMPLATE,
    });
  }

  /**
   * Procesar mensajes entrantes del webhook
   */
  async processIncomingMessage(webhookData: WhatsAppWebhookData): Promise<void> {
    try {
      const entry = webhookData.entry?.[0];
      const changes = entry?.changes?.[0];
      const value = changes?.value;

      if (!value) {
        logger.warn('Invalid webhook data structure', { webhookData });
        return;
      }

      // Procesar mensajes
      if (value.messages) {
        for (const message of value.messages) {
          await this.handleIncomingMessage(message, value.metadata);
        }
      }

      // Procesar estados de mensajes
      if (value.statuses) {
        for (const status of value.statuses) {
          await this.handleMessageStatus(status);
        }
      }
    } catch (error) {
      logger.error('Failed to process incoming message', {
        error: error instanceof Error ? error.message : String(error),
        webhookData,
      });
    }
  }

  /**
   * Manejar mensaje entrante
   */
  private async handleIncomingMessage(
    message: WebhookMessage,
    metadata: WhatsAppMetadata
  ): Promise<void> {
    try {
      // Buscar negocio por phone_number_id
      const business = await this.findBusinessByPhoneNumberId(
        metadata.phone_number_id
      );

      if (!business) {
        logger.warn('Business not found for phone_number_id', {
          phone_number_id: metadata.phone_number_id,
          messageId: message.id,
        });
        return;
      }

      // Guardar mensaje entrante
      const savedMessage = await this.prisma.whatsAppMessage.create({
        data: {
          businessId: business.id,
          whatsappId: message.id,
          from: message.from,
          to: metadata.phone_number_id,
          messageType:
            message.type === 'text'
              ? WhatsAppMessageType.TEXT
              : WhatsAppMessageType.TEMPLATE,
          message:
            message.text?.body || message.button?.text || 'Interactive message',
          metadata: {
            text: message.text,
            button: message.button,
            interactive: message.interactive,
          },
          status: MessageStatus.DELIVERED,
          createdAt: new Date(parseInt(message.timestamp) * 1000),
        },
      });

      logger.info('Incoming message processed', {
        messageId: message.id,
        from: message.from,
        type: message.type,
      });

      // Emit event para procesamiento adicional
      this.emit('messageReceived', {
        message: savedMessage,
        originalMessage: message,
        metadata,
      });

      // Procesar comandos específicos
      await this.processMessageCommands(message, savedMessage);
    } catch (error) {
      logger.error('Failed to handle incoming message', {
        error: error instanceof Error ? error.message : String(error),
        messageId: message.id,
      });
    }
  }

  /**
   * Procesar comandos en mensajes
   */
  private async processMessageCommands(
    message: WebhookMessage,
    savedMessage: WhatsAppMessage
  ): Promise<void> {
    try {
      let command = '';
      let payload = '';

      // Extraer comando del mensaje
      if (message.type === 'text' && message.text?.body) {
        const text = message.text.body.toLowerCase().trim();
        if (text.startsWith('/')) {
          const splitText = text.split(' ');
          if (splitText.length > 0 && splitText[0]) {
            command = splitText[0];
            payload = text.substring(command.length).trim();
          }
        }
      } else if (message.type === 'button' && message.button?.payload) {
        command = message.button.payload;
      } else if (
        message.type === 'interactive' &&
        message.interactive?.button_reply?.id
      ) {
        command = message.interactive.button_reply.id;
      }

      if (!command) return;

      // Procesar comandos
      switch (command) {
        case '/estado':
        case '/status':
          await this.handleStatusCommand(message.from);
          break;
        case '/salir':
        case '/leave':
          await this.handleLeaveCommand(message.from, payload);
          break;
        case '/ayuda':
        case '/help':
          await this.handleHelpCommand(message.from);
          break;
        default:
          // Comando no reconocido
          break;
      }

      // Verificar si el mensaje contiene un token de fila (formato: XXXXXX-XXXXXX)
      if (message.type === 'text' && message.text?.body) {
        const text = message.text.body.trim();
        const queueTokenPattern = /^[A-Z0-9]{6,}-[A-Z0-9]{6,}$/;
        
        if (queueTokenPattern.test(text)) {
          await this.handleJoinQueueByToken(message.from, text);
        } else if (text.toLowerCase().includes('join') || text.toLowerCase().includes('unir')) {
          await this.handleJoinCommand(message.from, text);
        }
      }
    } catch (error) {
      logger.error('Failed to process message commands', {
        error: error instanceof Error ? error.message : String(error),
        messageId: message.id,
      });
    }
  }

  /**
   * Comando: Estado de fila
   */
  private async handleStatusCommand(phoneNumber: string): Promise<void> {
    try {
      // Buscar cliente activo en alguna fila
      const activeCustomer = await this.prisma.queueCustomer.findFirst({
        where: {
          phoneNumber: this.formatPhoneNumber(phoneNumber),
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
        include: {
          queue: {
            include: {
              business: {
                select: {
                  businessName: true,
                },
              },
            },
          },
        },
      });

      if (!activeCustomer) {
        await this.sendTextMessage(
          phoneNumber,
          '❌ No estás en ninguna fila actualmente.\n\nPuedes unirte a una fila escaneando el código QR del negocio.'
        );
        return;
      }

      // Calcular posición actual
      const customersAhead = await this.prisma.queueCustomer.count({
        where: {
          queueId: activeCustomer.queueId,
          position: {
            lt: activeCustomer.position,
          },
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
      });

      const currentPosition = customersAhead + 1;
      const estimatedWaitTime = Math.max(
        0,
        (currentPosition - 1) * activeCustomer.queue.estimatedServiceTime
      );

      const statusMessage =
        `📊 *Estado de tu fila*\n\n` +
        `📍 Fila: *${activeCustomer.queue.name}*\n` +
        `🏢 Negocio: *${activeCustomer.queue.business.businessName}*\n` +
        `🔢 Tu posición: *${currentPosition}*\n` +
        `⏰ Tiempo estimado: *${estimatedWaitTime} minutos*\n` +
        `📱 Estado: *${activeCustomer.status === 'CALLED' ? 'Llamado' : 'Esperando'}*\n\n` +
        `🎟️ Tu código: *${activeCustomer.queueToken}*`;

      await this.sendTextMessage(phoneNumber, statusMessage);
    } catch (error) {
      logger.error('Failed to handle status command', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
      });
    }
  }

  /**
   * Comando: Salir de fila
   */
  private async handleLeaveCommand(
    phoneNumber: string,
    queueToken?: string
  ): Promise<void> {
    try {
      // Buscar cliente activo
      const whereClause: any = {
        phoneNumber: this.formatPhoneNumber(phoneNumber),
        status: {
          in: ['WAITING', 'CALLED'],
        },
      };

      if (queueToken) {
        whereClause.queueToken = queueToken.toUpperCase();
      }

      const activeCustomer = await this.prisma.queueCustomer.findFirst({
        where: whereClause,
        include: {
          queue: true,
        },
      });

      if (!activeCustomer) {
        await this.sendTextMessage(
          phoneNumber,
          '❌ No se encontró una fila activa para salir.'
        );
        return;
      }

      // Remover cliente de la fila
      await this.prisma.queueCustomer.update({
        where: { id: activeCustomer.id },
        data: {
          status: 'LEFT',
          leftAt: new Date(),
        },
      });

      // Actualizar tamaño de la fila
      await this.prisma.queue.update({
        where: { id: activeCustomer.queueId },
        data: {
          currentSize: {
            decrement: 1,
          },
        },
      });

      const leaveMessage =
        `✅ *Has salido de la fila*\n\n` +
        `📍 Fila: *${activeCustomer.queue.name}*\n\n` +
        `¡Gracias por usar nuestro servicio! Puedes volver a unirte cuando gustes.`;

      await this.sendTextMessage(phoneNumber, leaveMessage);

      // Emit event
      this.emit('customerLeft', {
        queueId: activeCustomer.queueId,
        customer: activeCustomer,
      });
    } catch (error) {
      logger.error('Failed to handle leave command', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
        queueToken,
      });
    }
  }

  /**
   * Comando: Ayuda
   */
  private async handleHelpCommand(phoneNumber: string): Promise<void> {
    const helpMessage =
      `🆘 *Comandos disponibles*\n\n` +
      `📊 */estado* - Ver tu posición en la fila\n` +
      `🚪 */salir* - Salir de la fila actual\n` +
      `🆘 */ayuda* - Mostrar esta ayuda\n\n` +
      `💡 *Consejos:*\n` +
      `• Escanea el código QR para unirte a una fila\n` +
      `• Envía el código de la fila para unirte\n` +
      `• Recibirás notificaciones automáticas\n` +
      `• Guarda tu código de fila por seguridad`;

    await this.sendTextMessage(phoneNumber, helpMessage);
  }

  /**
   * Unirse a fila por token
   */
  private async handleJoinQueueByToken(
    phoneNumber: string,
    queueToken: string
  ): Promise<void> {
    try {
      // Verificar si es un QR ID (formato UUID)
      const isQRId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(queueToken);
      
      let queue;
      let qrId: string | null = null;
      
      if (isQRId) {
        // Es un QR ID, buscar datos del QR
        const QRService = (await import('./qrService')).default;
        const qrData = await QRService['getQRData'](queueToken);
        
        if (!qrData || new Date() > qrData.expiresAt) {
          await this.sendTextMessage(
            phoneNumber,
            '❌ *Código QR inválido o expirado*\n\nEl código QR que escaneaste no es válido o ha expirado. Solicita un nuevo código al negocio.'
          );
          return;
        }
        
        qrId = queueToken;
        
        // Buscar la fila por businessId y queueId del QR
        queue = await this.prisma.queue.findFirst({
          where: {
            id: qrData.queueId || undefined,
            businessId: qrData.businessId,
            status: 'ACTIVE',
          },
          include: {
            business: {
              select: {
                businessName: true,
              },
            },
          },
        });
        
        // Si no hay queueId específico, buscar cualquier fila activa del negocio
        if (!queue && !qrData.queueId) {
          queue = await this.prisma.queue.findFirst({
            where: {
              businessId: qrData.businessId,
              status: 'ACTIVE',
            },
            include: {
              business: {
                select: {
                  businessName: true,
                },
              },
            },
          });
        }
      } else {
        // Es un token de fila tradicional, buscar por queueToken
        const customer = await this.prisma.queueCustomer.findFirst({
          where: {
            queueToken,
            status: {
              in: ['WAITING', 'CALLED'],
            },
          },
          include: {
            queue: {
              include: {
                business: {
                  select: {
                    businessName: true,
                  },
                },
              },
            },
          },
        });
        
        if (customer) {
          queue = customer.queue;
        }
      }

      if (!queue) {
        await this.sendTextMessage(
          phoneNumber,
          '❌ *Código de fila inválido*\n\nEl código que enviaste no corresponde a ninguna fila activa. Verifica el código e intenta nuevamente.'
        );
        return;
      }

      // Verificar si el cliente ya está en la fila
      const existingCustomer = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId: queue.id,
          phoneNumber: this.formatPhoneNumber(phoneNumber),
          status: {
            in: ['WAITING', 'CALLED'],
          },
        },
      });

      if (existingCustomer) {
        const position = await this.prisma.queueCustomer.count({
          where: {
            queueId: queue.id,
            position: {
              lt: existingCustomer.position,
            },
            status: {
              in: ['WAITING', 'CALLED'],
            },
          },
        });

        await this.sendTextMessage(
          phoneNumber,
          `ℹ️ *Ya estás en esta fila*\n\n` +
            `📍 Fila: *${queue.name}*\n` +
            `🔢 Tu posición: *${position + 1}*\n` +
            `🎟️ Tu código: *${existingCustomer.queueToken}*\n\n` +
            `Usa */estado* para ver tu posición actual.`
        );
        return;
      }

      // Verificar si la fila está llena
      if (queue.maxSize && queue.currentSize >= queue.maxSize) {
        await this.sendTextMessage(
          phoneNumber,
          `😔 *Fila llena*\n\n` +
            `La fila "*${queue.name}*" ha alcanzado su capacidad máxima (${queue.maxSize} personas).\n\n` +
            `Intenta más tarde o contacta al negocio directamente.`
        );
        return;
      }

      // Obtener la última posición
      const lastPosition = await this.prisma.queueCustomer.findFirst({
        where: {
          queueId: queue.id,
        },
        orderBy: {
          position: 'desc',
        },
      });

      const nextPosition = (lastPosition?.position || 0) + 1;
      const estimatedWaitTime = nextPosition * (queue.estimatedServiceTime || 10);
      const customerQueueToken = this.generateQueueToken();

      // Crear el cliente en la fila
      const customer = await this.prisma.queueCustomer.create({
        data: {
          queueId: queue.id,
          name: `Cliente ${phoneNumber.slice(-4)}`, // Nombre temporal
          phoneNumber: this.formatPhoneNumber(phoneNumber),
          position: nextPosition,
          estimatedWaitTime,
          queueToken: customerQueueToken,
        },
      });

      // Actualizar el tamaño actual de la fila
      await this.prisma.queue.update({
        where: { id: queue.id },
        data: {
          currentSize: {
            increment: 1,
          },
        },
      });

      // Enviar confirmación
      await this.sendQueueJoinNotification(
        phoneNumber,
        queue.name,
        nextPosition,
        estimatedWaitTime,
        customerQueueToken
      );

      // Registrar conversión QR si aplica
      if (qrId) {
        try {
          const QRService = (await import('./qrService')).default;
          await QRService.recordConversion(qrId);
          logger.info('QR conversion recorded', {
            qrId,
            customerId: customer.id,
            queueId: queue.id,
            phoneNumber
          });
        } catch (error) {
          logger.error('Failed to record QR conversion', {
            error: error instanceof Error ? error.message : String(error),
            qrId,
            customerId: customer.id
          });
        }
      }

      // Emit event para actualizaciones en tiempo real
      this.emit('customerAdded', {
        queueId: queue.id,
        customer,
      });

      logger.info('Customer joined queue via WhatsApp', {
        customerId: customer.id,
        queueId: queue.id,
        phoneNumber,
        position: nextPosition,
        qrId: qrId || 'none'
      });
    } catch (error) {
      logger.error('Failed to handle join queue by token', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
        queueToken,
      });

      await this.sendTextMessage(
        phoneNumber,
        '❌ *Error al unirse a la fila*\n\nOcurrió un error al procesar tu solicitud. Intenta nuevamente o contacta al negocio.'
      );
    }
  }

  /**
   * Comando: Unirse a fila
   */
  private async handleJoinCommand(
    phoneNumber: string,
    message: string
  ): Promise<void> {
    try {
      // Buscar filas activas disponibles
      const activeQueues = await this.prisma.queue.findMany({
        where: {
          status: 'ACTIVE',
          OR: [
            { maxSize: null },
            {
              currentSize: {
                lt: this.prisma.queue.fields.maxSize,
              },
            },
          ],
        },
        include: {
          business: {
            select: {
              businessName: true,
            },
          },
        },
        take: 5, // Limitar a 5 filas
      });

      if (activeQueues.length === 0) {
        await this.sendTextMessage(
          phoneNumber,
          '😔 *No hay filas disponibles*\n\nActualmente no hay filas activas disponibles. Intenta más tarde.'
        );
        return;
      }

      if (activeQueues.length === 1) {
        // Si solo hay una fila, unirse automáticamente
        const queue = activeQueues[0];
        await this.handleJoinQueueByToken(phoneNumber, 'AUTO-JOIN');
      } else {
        // Si hay múltiples filas, mostrar opciones
        let queueList = '📋 *Filas disponibles:*\n\n';
        activeQueues.forEach((queue, index) => {
          queueList += `${index + 1}. *${queue.name}*\n`;
          queueList += `   🏢 ${queue.business.businessName}\n`;
          queueList += `   👥 ${queue.currentSize}/${queue.maxSize || '∞'} personas\n`;
          queueList += `   ⏱️ ~${queue.estimatedServiceTime || 10} min/persona\n\n`;
        });

        queueList += '💡 *Para unirte a una fila específica, envía el código QR del negocio.*';

        await this.sendTextMessage(phoneNumber, queueList);
      }
    } catch (error) {
      logger.error('Failed to handle join command', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumber,
        message,
      });

      await this.sendTextMessage(
        phoneNumber,
        '❌ *Error al buscar filas*\n\nOcurrió un error al buscar filas disponibles. Intenta nuevamente.'
      );
    }
  }

  /**
   * Generar token único para cliente
   */
  private generateQueueToken(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return `${timestamp}-${random}`.toUpperCase();
  }

  /**
   * Manejar estado de mensaje
   */
  private async handleMessageStatus(status: WebhookStatus): Promise<void> {
    try {
      const statusMap: Record<string, MessageStatus> = {
        sent: 'SENT',
        delivered: 'DELIVERED',
        read: 'READ',
        failed: 'FAILED',
      };

      const mappedStatus = statusMap[status.status];
      if (!mappedStatus) return;

      // Actualizar estado del mensaje
      await this.prisma.whatsAppMessage.updateMany({
        where: {
          whatsappId: status.id,
        },
        data: {
          status: mappedStatus,
          deliveredAt:
            status.status === 'delivered'
              ? new Date(parseInt(status.timestamp) * 1000)
              : null,
          readAt:
            status.status === 'read'
              ? new Date(parseInt(status.timestamp) * 1000)
              : null,
        },
      });

      logger.info('Message status updated', {
        messageId: status.id,
        status: mappedStatus,
      });

      // Emit event
      this.emit('messageStatusUpdated', {
        messageId: status.id,
        status: mappedStatus,
        timestamp: new Date(parseInt(status.timestamp) * 1000),
      });
    } catch (error) {
      logger.error('Failed to handle message status', {
        error: error instanceof Error ? error.message : String(error),
        statusId: status.id,
      });
    }
  }

  /**
   * Buscar negocio por phone_number_id
   */
  private async findBusinessByPhoneNumberId(
    phoneNumberId: string
  ): Promise<BusinessInfo | null> {
    try {
      // Por ahora, buscar por el phoneNumberId en la configuración
      // En el futuro, esto debería estar en una tabla de configuración de WhatsApp
      const business = await this.prisma.user.findFirst({
        where: {
          // Asumiendo que el phoneNumberId se almacena en algún campo
          // Por ahora, usar el primer negocio activo como fallback
          isActive: true,
        },
      });

      return business;
    } catch (error) {
      logger.error('Failed to find business by phone_number_id', {
        error: error instanceof Error ? error.message : String(error),
        phoneNumberId,
      });
      return null;
    }
  }

  /**
   * Formatear número de teléfono
   */
  private formatPhoneNumber(phoneNumber: string): string {
    // Remover caracteres no numéricos
    let cleaned = phoneNumber.replace(/\D/g, '');

    // Si no tiene código de país, asumir México (+52)
    if (cleaned.length === 10) {
      cleaned = '52' + cleaned;
    }

    // Asegurar que tenga el formato correcto
    if (!cleaned.startsWith('52') && cleaned.length === 12) {
      cleaned = '52' + cleaned.substring(2);
    }

    return cleaned;
  }

  /**
   * Verificar webhook
   */
  verifyWebhook(mode: string, token: string, challenge: string): string | null {
    if (mode === 'subscribe' && token === this.config.webhookVerifyToken) {
      logger.info('Webhook verified successfully');
      return challenge;
    }

    logger.warn('Webhook verification failed', { mode, token });
    return null;
  }

  /**
   * Obtener información del número de teléfono
   */
  async getPhoneNumberInfo(): Promise<PhoneNumberInfo> {
    try {
      const response = await this.client.get(`/${this.config.phoneNumberId}`);
      return response.data;
    } catch (error) {
      logger.error('Failed to get phone number info', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw new Error('Error al obtener información del número');
    }
  }

  /**
   * Cleanup - cerrar conexión de Prisma
   */
  async disconnect(): Promise<void> {
    await this.prisma.$disconnect();
  }
}

export default WhatsAppService;

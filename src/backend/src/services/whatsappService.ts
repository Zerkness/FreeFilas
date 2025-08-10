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
  apiVersion?: string;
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
    components?: any[];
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

interface WebhookStatus {
  id: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  timestamp: string;
  recipient_id: string;
  errors?: any[];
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
          businessId: '', // TODO: Get businessId from context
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
    components?: any[],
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
          businessId: '', // TODO: Get businessId from context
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
  async processIncomingMessage(webhookData: any): Promise<void> {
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
    metadata: any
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
      `• Recibirás notificaciones automáticas\n` +
      `• Guarda tu código de fila por seguridad`;

    await this.sendTextMessage(phoneNumber, helpMessage);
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
  ): Promise<any> {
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
  async getPhoneNumberInfo(): Promise<any> {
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

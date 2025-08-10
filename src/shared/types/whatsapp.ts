// src/shared/types/whatsapp.ts
// Tipos para integración con WhatsApp Business API

/**
 * Estados de mensaje de WhatsApp
 */
export type MessageStatus = 'sent' | 'delivered' | 'read' | 'failed' | 'pending';

/**
 * Tipos de contenido de mensaje
 */
export type MessageType = 'text' | 'image' | 'document' | 'audio' | 'video' | 'location' | 'contact' | 'template';

/**
 * Dirección del mensaje
 */
export type MessageDirection = 'inbound' | 'outbound';

/**
 * Estados de conexión de WhatsApp
 */
export type WhatsAppConnectionStatus = 'connected' | 'disconnected' | 'connecting' | 'error' | 'unauthorized';

/**
 * Contenido de mensaje base
 */
export interface MessageContent {
  type: MessageType;
  text?: string;
  media?: {
    id?: string;
    url?: string;
    filename?: string;
    mimeType?: string;
    size?: number;
    caption?: string;
  };
  location?: {
    latitude: number;
    longitude: number;
    name?: string;
    address?: string;
  };
  contact?: {
    name: string;
    phoneNumber: string;
    email?: string;
  };
  template?: {
    name: string;
    language: string;
    parameters?: string[];
  };
}

/**
 * Mensaje de WhatsApp completo
 */
export interface WhatsAppMessage {
  id: string;
  businessId: string;
  queueId?: string;
  customerId?: string;
  from: string;
  to: string;
  direction: MessageDirection;
  content: MessageContent;
  status: MessageStatus;
  timestamp: Date;
  deliveredAt?: Date;
  readAt?: Date;
  errorCode?: string;
  errorMessage?: string;
  metadata?: Record<string, unknown>;
}

/**
 * DTO de mensaje para transferencia
 */
export interface WhatsAppMessageDTO {
  id: string;
  businessId: string;
  queueId?: string;
  customerId?: string;
  from: string;
  to: string;
  direction: MessageDirection;
  content: MessageContent;
  status: MessageStatus;
  timestamp: string; // ISO string
  deliveredAt?: string; // ISO string
  readAt?: string; // ISO string
  errorCode?: string;
  errorMessage?: string;
}

/**
 * Configuración de WhatsApp Business
 */
export interface WhatsAppConfig {
  businessId: string;
  phoneNumberId: string;
  accessToken: string;
  webhookUrl: string;
  verifyToken: string;
  isActive: boolean;
  settings: {
    autoReply: boolean;
    businessHours: {
      enabled: boolean;
      timezone: string;
      schedule: {
        [key: string]: { // 'monday', 'tuesday', etc.
          isOpen: boolean;
          openTime: string; // HH:mm
          closeTime: string; // HH:mm
        };
      };
    };
    templates: {
      welcome: string;
      queueJoin: string;
      positionUpdate: string;
      callNotification: string;
      serviceComplete: string;
      businessClosed: string;
      error: string;
    };
  };
}

/**
 * Estado de conexión de WhatsApp
 */
export interface WhatsAppConnectionState {
  status: WhatsAppConnectionStatus;
  lastConnected?: Date;
  lastError?: string;
  phoneNumber?: string;
  businessName?: string;
  isVerified: boolean;
  webhookStatus: 'active' | 'inactive' | 'error';
  messageQuota: {
    used: number;
    limit: number;
    resetDate: Date;
  };
}

/**
 * Template de mensaje de WhatsApp
 */
export interface MessageTemplate {
  id: string;
  name: string;
  category: 'marketing' | 'utility' | 'authentication';
  language: string;
  status: 'approved' | 'pending' | 'rejected';
  components: {
    type: 'header' | 'body' | 'footer' | 'button';
    text?: string;
    parameters?: {
      type: 'text' | 'currency' | 'date_time';
      text?: string;
    }[];
  }[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Request para enviar mensaje
 */
export interface SendMessageRequest {
  to: string;
  content: MessageContent;
  queueId?: string;
  customerId?: string;
  metadata?: Record<string, unknown>;
}

/**
 * Request para enviar template
 */
export interface SendTemplateRequest {
  to: string;
  templateName: string;
  language: string;
  parameters?: string[];
  queueId?: string;
  customerId?: string;
}

/**
 * Webhook de WhatsApp
 */
export interface WhatsAppWebhook {
  object: string;
  entry: {
    id: string;
    changes: {
      value: {
        messaging_product: string;
        metadata: {
          display_phone_number: string;
          phone_number_id: string;
        };
        contacts?: {
          profile: {
            name: string;
          };
          wa_id: string;
        }[];
        messages?: {
          from: string;
          id: string;
          timestamp: string;
          text?: {
            body: string;
          };
          type: MessageType;
          image?: {
            id: string;
            mime_type: string;
            sha256: string;
            caption?: string;
          };
          document?: {
            id: string;
            filename: string;
            mime_type: string;
            sha256: string;
            caption?: string;
          };
          audio?: {
            id: string;
            mime_type: string;
            sha256: string;
          };
          video?: {
            id: string;
            mime_type: string;
            sha256: string;
            caption?: string;
          };
          location?: {
            latitude: number;
            longitude: number;
            name?: string;
            address?: string;
          };
          contacts?: {
            name: {
              formatted_name: string;
              first_name?: string;
              last_name?: string;
            };
            phones?: {
              phone: string;
              type?: string;
            }[];
            emails?: {
              email: string;
              type?: string;
            }[];
          }[];
        }[];
        statuses?: {
          id: string;
          status: MessageStatus;
          timestamp: string;
          recipient_id: string;
          errors?: {
            code: number;
            title: string;
            message: string;
            error_data?: {
              details: string;
            };
          }[];
        }[];
      };
      field: string;
    }[];
  }[];
}

/**
 * Estadísticas de WhatsApp
 */
export interface WhatsAppStats {
  totalMessages: number;
  messagesSent: number;
  messagesReceived: number;
  messagesDelivered: number;
  messagesRead: number;
  messagesFailed: number;
  averageResponseTime: number; // minutes
  activeConversations: number;
  templateUsage: {
    templateName: string;
    count: number;
  }[];
  hourlyDistribution: {
    hour: number;
    count: number;
  }[];
  errorRate: number;
}

/**
 * Conversación de WhatsApp
 */
export interface WhatsAppConversation {
  id: string;
  businessId: string;
  customerPhone: string;
  customerName?: string;
  queueId?: string;
  customerId?: string;
  status: 'active' | 'closed' | 'archived';
  lastMessageAt: Date;
  messageCount: number;
  isUnread: boolean;
  tags: string[];
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Filtros para mensajes de WhatsApp
 */
export interface WhatsAppMessageFilters {
  businessId?: string;
  queueId?: string;
  customerId?: string;
  direction?: MessageDirection;
  status?: MessageStatus[];
  type?: MessageType[];
  from?: string;
  to?: string;
  dateFrom?: Date;
  dateTo?: Date;
  search?: string;
}

/**
 * Configuración de auto-respuestas
 */
export interface AutoReplyConfig {
  enabled: boolean;
  triggers: {
    keywords: string[];
    response: string;
    actions?: {
      type: 'add_to_queue' | 'send_template' | 'transfer_to_agent';
      queueId?: string;
      templateName?: string;
      agentId?: string;
    }[];
  }[];
  defaultResponse?: string;
  businessHoursOnly: boolean;
}

/**
 * Evento de WhatsApp
 */
export interface WhatsAppEvent {
  type: 'message_received' | 'message_sent' | 'message_delivered' | 'message_read' | 'status_changed';
  businessId: string;
  messageId?: string;
  conversationId?: string;
  data: any;
  timestamp: Date;
}
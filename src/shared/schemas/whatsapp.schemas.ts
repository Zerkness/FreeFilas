// src/shared/schemas/whatsapp.schemas.ts
// Esquemas de validación para integración con WhatsApp

import { z } from 'zod';
import {
  UUIDSchema,
  ChileanPhoneSchema,
  DateStringSchema,
  URLSchema,
  MetadataSchema,
  PaginationSchema,
  SearchSchema,
  DateRangeSchema
} from './common.schemas';

/**
 * Enums para WhatsApp
 */
export const WhatsAppMessageStatusSchema = z.enum([
  'pending',
  'sent',
  'delivered',
  'read',
  'failed',
  'rejected'
]);

export const WhatsAppMessageTypeSchema = z.enum([
  'text',
  'image',
  'audio',
  'video',
  'document',
  'location',
  'contact',
  'template',
  'interactive',
  'sticker'
]);

export const WhatsAppMessageDirectionSchema = z.enum([
  'inbound',
  'outbound'
]);

export const WhatsAppConnectionStatusSchema = z.enum([
  'connected',
  'disconnected',
  'connecting',
  'error',
  'unauthorized'
]);

export const WhatsAppWebhookEventSchema = z.enum([
  'message',
  'message_status',
  'connection_status',
  'error'
]);

/**
 * Esquemas para contenido de mensajes
 */
export const WhatsAppTextContentSchema = z.object({
  body: z.string().min(1).max(4096, 'Mensaje no puede exceder 4096 caracteres'),
});

export const WhatsAppMediaContentSchema = z.object({
  id: z.string().optional(),
  link: URLSchema.optional(),
  caption: z.string().max(1024).optional(),
  filename: z.string().optional(),
  mimeType: z.string().optional(),
  sha256: z.string().optional(),
  fileSize: z.number().int().min(0).optional(),
});

export const WhatsAppLocationContentSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  name: z.string().max(1000).optional(),
  address: z.string().max(1000).optional(),
});

export const WhatsAppContactContentSchema = z.object({
  addresses: z.array(z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional(),
    countryCode: z.string().optional(),
    type: z.enum(['HOME', 'WORK']).optional(),
  })).optional(),
  birthday: z.string().optional(),
  emails: z.array(z.object({
    email: z.string().email(),
    type: z.enum(['HOME', 'WORK']).optional(),
  })).optional(),
  name: z.object({
    formattedName: z.string(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    middleName: z.string().optional(),
    suffix: z.string().optional(),
    prefix: z.string().optional(),
  }),
  org: z.object({
    company: z.string().optional(),
    department: z.string().optional(),
    title: z.string().optional(),
  }).optional(),
  phones: z.array(z.object({
    phone: z.string(),
    type: z.enum(['HOME', 'WORK', 'CELL']).optional(),
    waId: z.string().optional(),
  })).optional(),
  urls: z.array(z.object({
    url: URLSchema,
    type: z.enum(['HOME', 'WORK']).optional(),
  })).optional(),
});

export const WhatsAppInteractiveContentSchema = z.object({
  type: z.enum(['button', 'list']),
  header: z.object({
    type: z.enum(['text', 'image', 'video', 'document']),
    text: z.string().max(60).optional(),
    image: WhatsAppMediaContentSchema.optional(),
    video: WhatsAppMediaContentSchema.optional(),
    document: WhatsAppMediaContentSchema.optional(),
  }).optional(),
  body: z.object({
    text: z.string().min(1).max(1024),
  }),
  footer: z.object({
    text: z.string().max(60),
  }).optional(),
  action: z.union([
    z.object({
      buttons: z.array(z.object({
        type: z.literal('reply'),
        reply: z.object({
          id: z.string().max(256),
          title: z.string().max(20),
        }),
      })).min(1).max(3),
    }),
    z.object({
      button: z.string().max(20),
      sections: z.array(z.object({
        title: z.string().max(24).optional(),
        rows: z.array(z.object({
          id: z.string().max(200),
          title: z.string().max(24),
          description: z.string().max(72).optional(),
        })).min(1).max(10),
      })).min(1).max(10),
    }),
  ]),
});

export const WhatsAppTemplateContentSchema = z.object({
  name: z.string(),
  language: z.object({
    code: z.string(),
  }),
  components: z.array(z.object({
    type: z.enum(['header', 'body', 'footer', 'button']),
    parameters: z.array(z.object({
      type: z.enum(['text', 'currency', 'date_time', 'image', 'document', 'video']),
      text: z.string().optional(),
      currency: z.object({
        fallbackValue: z.string(),
        code: z.string(),
        amount1000: z.number().int(),
      }).optional(),
      dateTime: z.object({
        fallbackValue: z.string(),
      }).optional(),
      image: WhatsAppMediaContentSchema.optional(),
      document: WhatsAppMediaContentSchema.optional(),
      video: WhatsAppMediaContentSchema.optional(),
    })).optional(),
    subType: z.enum(['quick_reply', 'url']).optional(),
    index: z.number().int().min(0).optional(),
  })).optional(),
});

/**
 * Esquema base para mensaje de WhatsApp
 */
export const BaseWhatsAppMessageSchema = z.object({
  id: UUIDSchema,
  waId: z.string(), // WhatsApp message ID
  from: ChileanPhoneSchema,
  to: ChileanPhoneSchema,
  type: WhatsAppMessageTypeSchema,
  direction: WhatsAppMessageDirectionSchema,
  status: WhatsAppMessageStatusSchema,
  timestamp: DateStringSchema,
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema completo para mensaje de WhatsApp
 */
export const WhatsAppMessageSchema = BaseWhatsAppMessageSchema.extend({
  businessId: UUIDSchema.optional(),
  queueId: UUIDSchema.optional(),
  customerId: UUIDSchema.optional(),
  content: z.union([
    WhatsAppTextContentSchema,
    WhatsAppMediaContentSchema,
    WhatsAppLocationContentSchema,
    WhatsAppContactContentSchema,
    WhatsAppInteractiveContentSchema,
    WhatsAppTemplateContentSchema,
  ]),
  context: z.object({
    messageId: z.string().optional(), // ID del mensaje al que responde
    from: ChileanPhoneSchema.optional(),
    id: z.string().optional(),
  }).optional(),
  errors: z.array(z.object({
    code: z.number().int(),
    title: z.string(),
    message: z.string(),
    errorData: z.any().optional(),
  })).optional(),
  metadata: MetadataSchema,
});

/**
 * Esquema para DTO de mensaje de WhatsApp
 */
export const WhatsAppMessageDTOSchema = WhatsAppMessageSchema.omit({
  metadata: true,
}).extend({
  queueName: z.string().optional(),
  customerName: z.string().optional(),
});

/**
 * Esquemas para envío de mensajes
 */
export const SendWhatsAppTextMessageSchema = z.object({
  to: ChileanPhoneSchema,
  text: WhatsAppTextContentSchema,
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

export const SendWhatsAppMediaMessageSchema = z.object({
  to: ChileanPhoneSchema,
  type: z.enum(['image', 'audio', 'video', 'document']),
  media: WhatsAppMediaContentSchema,
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

export const SendWhatsAppLocationMessageSchema = z.object({
  to: ChileanPhoneSchema,
  location: WhatsAppLocationContentSchema,
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

export const SendWhatsAppContactMessageSchema = z.object({
  to: ChileanPhoneSchema,
  contacts: z.array(WhatsAppContactContentSchema).min(1).max(5),
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

export const SendWhatsAppInteractiveMessageSchema = z.object({
  to: ChileanPhoneSchema,
  interactive: WhatsAppInteractiveContentSchema,
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

export const SendWhatsAppTemplateMessageSchema = z.object({
  to: ChileanPhoneSchema,
  template: WhatsAppTemplateContentSchema,
  context: z.object({
    messageId: z.string(),
  }).optional(),
});

/**
 * Esquema para configuración de WhatsApp
 */
export const WhatsAppConfigSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  phoneNumberId: z.string(),
  phoneNumber: ChileanPhoneSchema,
  displayName: z.string().max(100),
  accessToken: z.string(),
  webhookUrl: URLSchema.optional(),
  webhookSecret: z.string().min(16).optional(),
  isActive: z.boolean().default(true),
  settings: z.object({
    autoReply: z.boolean().default(false),
    businessHours: z.boolean().default(false),
    welcomeMessage: z.string().max(1000).optional(),
    awayMessage: z.string().max(1000).optional(),
    maxRetries: z.number().int().min(0).max(10).default(3),
    retryDelay: z.number().int().min(1000).max(300000).default(5000), // ms
  }),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema para estado de conexión de WhatsApp
 */
export const WhatsAppConnectionStateSchema = z.object({
  businessId: UUIDSchema,
  phoneNumber: ChileanPhoneSchema,
  status: WhatsAppConnectionStatusSchema,
  lastConnected: DateStringSchema.optional(),
  lastDisconnected: DateStringSchema.optional(),
  errorMessage: z.string().optional(),
  retryCount: z.number().int().min(0).default(0),
  nextRetry: DateStringSchema.optional(),
});

/**
 * Esquema para plantillas de WhatsApp
 */
export const WhatsAppTemplateSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  name: z.string().max(512),
  category: z.enum(['AUTHENTICATION', 'MARKETING', 'UTILITY']),
  language: z.string(),
  status: z.enum(['APPROVED', 'PENDING', 'REJECTED', 'DISABLED']),
  components: z.array(z.object({
    type: z.enum(['HEADER', 'BODY', 'FOOTER', 'BUTTONS']),
    format: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'DOCUMENT']).optional(),
    text: z.string().optional(),
    example: z.object({
      headerText: z.array(z.string()).optional(),
      bodyText: z.array(z.array(z.string())).optional(),
      headerHandle: z.array(z.string()).optional(),
    }).optional(),
    buttons: z.array(z.object({
      type: z.enum(['QUICK_REPLY', 'PHONE_NUMBER', 'URL']),
      text: z.string(),
      url: z.string().optional(),
      phoneNumber: z.string().optional(),
    })).optional(),
  })),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema para webhook de WhatsApp
 */
export const WhatsAppWebhookSchema = z.object({
  object: z.literal('whatsapp_business_account'),
  entry: z.array(z.object({
    id: z.string(),
    changes: z.array(z.object({
      value: z.object({
        messaging_product: z.literal('whatsapp'),
        metadata: z.object({
          display_phone_number: z.string(),
          phone_number_id: z.string(),
        }),
        contacts: z.array(z.object({
          profile: z.object({
            name: z.string(),
          }),
          wa_id: z.string(),
        })).optional(),
        messages: z.array(z.object({
          from: z.string(),
          id: z.string(),
          timestamp: z.string(),
          type: WhatsAppMessageTypeSchema,
          context: z.object({
            from: z.string(),
            id: z.string(),
          }).optional(),
          text: WhatsAppTextContentSchema.optional(),
          image: WhatsAppMediaContentSchema.optional(),
          audio: WhatsAppMediaContentSchema.optional(),
          video: WhatsAppMediaContentSchema.optional(),
          document: WhatsAppMediaContentSchema.optional(),
          location: WhatsAppLocationContentSchema.optional(),
          contacts: z.array(WhatsAppContactContentSchema).optional(),
          interactive: z.object({
            type: z.enum(['button_reply', 'list_reply']),
            button_reply: z.object({
              id: z.string(),
              title: z.string(),
            }).optional(),
            list_reply: z.object({
              id: z.string(),
              title: z.string(),
              description: z.string().optional(),
            }).optional(),
          }).optional(),
        })).optional(),
        statuses: z.array(z.object({
          id: z.string(),
          status: WhatsAppMessageStatusSchema,
          timestamp: z.string(),
          recipient_id: z.string(),
          conversation: z.object({
            id: z.string(),
            expiration_timestamp: z.string().optional(),
            origin: z.object({
              type: z.enum(['business_initiated', 'user_initiated']),
            }),
          }).optional(),
          pricing: z.object({
            billable: z.boolean(),
            pricing_model: z.enum(['CBP']),
            category: z.enum(['business_initiated', 'user_initiated']),
          }).optional(),
          errors: z.array(z.object({
            code: z.number().int(),
            title: z.string(),
            message: z.string(),
            error_data: z.object({
              details: z.string(),
            }).optional(),
          })).optional(),
        })).optional(),
        errors: z.array(z.object({
          code: z.number().int(),
          title: z.string(),
          message: z.string(),
          error_data: z.object({
            details: z.string(),
          }).optional(),
        })).optional(),
      }),
      field: z.literal('messages'),
    })),
  })),
});

/**
 * Esquemas para estadísticas de WhatsApp
 */
export const WhatsAppStatsSchema = z.object({
  businessId: UUIDSchema,
  period: z.object({
    start: DateStringSchema,
    end: DateStringSchema,
  }),
  messages: z.object({
    sent: z.number().int().min(0),
    delivered: z.number().int().min(0),
    read: z.number().int().min(0),
    failed: z.number().int().min(0),
  }),
  conversations: z.object({
    total: z.number().int().min(0),
    businessInitiated: z.number().int().min(0),
    userInitiated: z.number().int().min(0),
  }),
  templates: z.object({
    sent: z.number().int().min(0),
    delivered: z.number().int().min(0),
    read: z.number().int().min(0),
  }),
  costs: z.object({
    total: z.number().min(0),
    currency: z.string(),
    breakdown: z.array(z.object({
      category: z.string(),
      amount: z.number().min(0),
      count: z.number().int().min(0),
    })),
  }).optional(),
});

/**
 * Esquemas para conversaciones de WhatsApp
 */
export const WhatsAppConversationSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  phoneNumber: ChileanPhoneSchema,
  contactName: z.string().optional(),
  lastMessage: WhatsAppMessageDTOSchema.optional(),
  messageCount: z.number().int().min(0),
  unreadCount: z.number().int().min(0),
  status: z.enum(['active', 'archived', 'blocked']),
  tags: z.array(z.string()).default([]),
  assignedTo: UUIDSchema.optional(),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
  lastActivity: DateStringSchema,
});

/**
 * Esquemas para filtros de WhatsApp
 */
export const WhatsAppMessageFiltersSchema = SearchSchema.extend({
  businessId: UUIDSchema.optional(),
  queueId: UUIDSchema.optional(),
  customerId: UUIDSchema.optional(),
  from: ChileanPhoneSchema.optional(),
  to: ChileanPhoneSchema.optional(),
  type: WhatsAppMessageTypeSchema.optional(),
  direction: WhatsAppMessageDirectionSchema.optional(),
  status: WhatsAppMessageStatusSchema.optional(),
  dateRange: DateRangeSchema.optional(),
});

export const WhatsAppConversationFiltersSchema = SearchSchema.extend({
  businessId: UUIDSchema.optional(),
  status: z.enum(['active', 'archived', 'blocked']).optional(),
  assignedTo: UUIDSchema.optional(),
  hasUnread: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  lastActivityAfter: DateStringSchema.optional(),
  lastActivityBefore: DateStringSchema.optional(),
});

/**
 * Esquemas para configuración de auto-respuestas
 */
export const WhatsAppAutoReplyConfigSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  name: z.string().max(100),
  isActive: z.boolean().default(true),
  triggers: z.array(z.object({
    type: z.enum(['keyword', 'time', 'queue_status']),
    value: z.string(),
    caseSensitive: z.boolean().default(false),
  })),
  conditions: z.object({
    businessHours: z.boolean().default(false),
    queueStatus: z.array(z.enum(['active', 'paused', 'closed'])).optional(),
    customerStatus: z.array(z.enum(['new', 'waiting', 'served'])).optional(),
  }).optional(),
  response: z.object({
    type: z.enum(['text', 'template', 'interactive']),
    content: z.union([
      WhatsAppTextContentSchema,
      WhatsAppTemplateContentSchema,
      WhatsAppInteractiveContentSchema,
    ]),
    delay: z.number().int().min(0).max(300).default(0), // segundos
  }),
  priority: z.number().int().min(1).max(100).default(50),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquemas para eventos de WhatsApp
 */
export const WhatsAppEventSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  type: WhatsAppWebhookEventSchema,
  data: z.any(),
  processed: z.boolean().default(false),
  processedAt: DateStringSchema.optional(),
  error: z.string().optional(),
  retryCount: z.number().int().min(0).default(0),
  createdAt: DateStringSchema,
});
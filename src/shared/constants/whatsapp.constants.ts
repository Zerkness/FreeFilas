// src/shared/constants/whatsapp.constants.ts
// Constantes relacionadas con la integración de WhatsApp

/**
 * Estados de mensaje de WhatsApp
 */
export const WHATSAPP_MESSAGE_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed',
  REJECTED: 'rejected',
} as const;

/**
 * Tipos de mensaje de WhatsApp
 */
export const WHATSAPP_MESSAGE_TYPE = {
  TEXT: 'text',
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
  DOCUMENT: 'document',
  LOCATION: 'location',
  CONTACT: 'contact',
  TEMPLATE: 'template',
  INTERACTIVE: 'interactive',
  STICKER: 'sticker',
} as const;

/**
 * Dirección de mensaje
 */
export const WHATSAPP_MESSAGE_DIRECTION = {
  INBOUND: 'inbound',
  OUTBOUND: 'outbound',
} as const;

/**
 * Estados de conexión de WhatsApp
 */
export const WHATSAPP_CONNECTION_STATUS = {
  CONNECTED: 'connected',
  DISCONNECTED: 'disconnected',
  CONNECTING: 'connecting',
  ERROR: 'error',
  UNAUTHORIZED: 'unauthorized',
} as const;

/**
 * Eventos de webhook de WhatsApp
 */
export const WHATSAPP_WEBHOOK_EVENTS = {
  MESSAGE: 'message',
  MESSAGE_STATUS: 'message_status',
  CONNECTION_STATUS: 'connection_status',
  ERROR: 'error',
} as const;

/**
 * Configuración de límites de WhatsApp
 */
export const WHATSAPP_LIMITS = {
  MESSAGE: {
    TEXT_MAX_LENGTH: 4096,
    CAPTION_MAX_LENGTH: 1024,
    FILENAME_MAX_LENGTH: 240,
    INTERACTIVE_HEADER_TEXT_MAX: 60,
    INTERACTIVE_BODY_TEXT_MAX: 1024,
    INTERACTIVE_FOOTER_TEXT_MAX: 60,
    INTERACTIVE_BUTTON_TITLE_MAX: 20,
    INTERACTIVE_LIST_BUTTON_MAX: 20,
    INTERACTIVE_LIST_SECTION_TITLE_MAX: 24,
    INTERACTIVE_LIST_ROW_TITLE_MAX: 24,
    INTERACTIVE_LIST_ROW_DESCRIPTION_MAX: 72,
  },
  
  MEDIA: {
    IMAGE_MAX_SIZE: 5 * 1024 * 1024,    // 5MB
    AUDIO_MAX_SIZE: 16 * 1024 * 1024,   // 16MB
    VIDEO_MAX_SIZE: 16 * 1024 * 1024,   // 16MB
    DOCUMENT_MAX_SIZE: 100 * 1024 * 1024, // 100MB
  },
  
  INTERACTIVE: {
    MAX_BUTTONS: 3,
    MAX_LIST_SECTIONS: 10,
    MAX_LIST_ROWS_PER_SECTION: 10,
  },
  
  CONTACTS: {
    MAX_CONTACTS_PER_MESSAGE: 5,
  },
  
  TEMPLATE: {
    NAME_MAX_LENGTH: 512,
    PARAMETER_MAX_COUNT: 10,
  },
} as const;

/**
 * Tipos de contenido de medios permitidos
 */
export const WHATSAPP_MEDIA_TYPES = {
  IMAGE: {
    JPEG: 'image/jpeg',
    PNG: 'image/png',
    WEBP: 'image/webp',
  },
  
  AUDIO: {
    AAC: 'audio/aac',
    MP4: 'audio/mp4',
    MPEG: 'audio/mpeg',
    AMR: 'audio/amr',
    OGG: 'audio/ogg',
  },
  
  VIDEO: {
    MP4: 'video/mp4',
    THREEGPP: 'video/3gp',
  },
  
  DOCUMENT: {
    PDF: 'application/pdf',
    DOC: 'application/msword',
    DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    XLS: 'application/vnd.ms-excel',
    XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    PPT: 'application/vnd.ms-powerpoint',
    PPTX: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    TXT: 'text/plain',
  },
} as const;

/**
 * Categorías de plantillas de WhatsApp
 */
export const WHATSAPP_TEMPLATE_CATEGORIES = {
  AUTHENTICATION: 'AUTHENTICATION',
  MARKETING: 'MARKETING',
  UTILITY: 'UTILITY',
} as const;

/**
 * Estados de plantillas de WhatsApp
 */
export const WHATSAPP_TEMPLATE_STATUS = {
  APPROVED: 'APPROVED',
  PENDING: 'PENDING',
  REJECTED: 'REJECTED',
  DISABLED: 'DISABLED',
} as const;

/**
 * Tipos de componentes de plantillas
 */
export const WHATSAPP_TEMPLATE_COMPONENT_TYPES = {
  HEADER: 'HEADER',
  BODY: 'BODY',
  FOOTER: 'FOOTER',
  BUTTONS: 'BUTTONS',
} as const;

/**
 * Formatos de componentes de plantillas
 */
export const WHATSAPP_TEMPLATE_COMPONENT_FORMATS = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
  DOCUMENT: 'DOCUMENT',
} as const;

/**
 * Tipos de botones de plantillas
 */
export const WHATSAPP_TEMPLATE_BUTTON_TYPES = {
  QUICK_REPLY: 'QUICK_REPLY',
  PHONE_NUMBER: 'PHONE_NUMBER',
  URL: 'URL',
} as const;

/**
 * Configuración de auto-respuestas
 */
export const WHATSAPP_AUTO_REPLY_CONFIG = {
  TRIGGER_TYPES: {
    KEYWORD: 'keyword',
    TIME: 'time',
    QUEUE_STATUS: 'queue_status',
  },
  
  RESPONSE_TYPES: {
    TEXT: 'text',
    TEMPLATE: 'template',
    INTERACTIVE: 'interactive',
  },
  
  CONDITIONS: {
    BUSINESS_HOURS: 'business_hours',
    QUEUE_STATUS: 'queue_status',
    CUSTOMER_STATUS: 'customer_status',
  },
  
  MAX_DELAY_SECONDS: 300, // 5 minutos
  MAX_PRIORITY: 100,
  MIN_PRIORITY: 1,
} as const;

/**
 * Configuración de conversaciones
 */
export const WHATSAPP_CONVERSATION_CONFIG = {
  STATUS: {
    ACTIVE: 'active',
    ARCHIVED: 'archived',
    BLOCKED: 'blocked',
  },
  
  MAX_TAGS: 10,
  TAG_MAX_LENGTH: 50,
  
  AUTO_ARCHIVE_DAYS: 30,
  MAX_CONVERSATIONS_PER_BUSINESS: 10000,
} as const;

/**
 * Configuración de webhooks
 */
export const WHATSAPP_WEBHOOK_CONFIG = {
  VERIFY_TOKEN_LENGTH: 32,
  MAX_RETRY_ATTEMPTS: 5,
  RETRY_DELAY_MS: 1000,
  MAX_RETRY_DELAY_MS: 30000,
  TIMEOUT_MS: 30000,
} as const;

/**
 * Códigos de error de WhatsApp
 */
export const WHATSAPP_ERROR_CODES = {
  // Errores de autenticación
  INVALID_TOKEN: 190,
  TOKEN_EXPIRED: 190,
  
  // Errores de rate limiting
  RATE_LIMIT_HIT: 80007,
  MESSAGING_LIMIT_HIT: 131056,
  
  // Errores de mensaje
  INVALID_PARAMETER: 100,
  MISSING_PARAMETER: 100,
  INVALID_PHONE_NUMBER: 1006,
  PHONE_NUMBER_NOT_WHATSAPP: 1013,
  
  // Errores de medios
  MEDIA_DOWNLOAD_ERROR: 131051,
  MEDIA_UPLOAD_ERROR: 131052,
  UNSUPPORTED_MEDIA_TYPE: 131053,
  
  // Errores de plantillas
  TEMPLATE_NOT_FOUND: 132000,
  TEMPLATE_PAUSED: 132001,
  TEMPLATE_DISABLED: 132005,
  
  // Errores de webhook
  WEBHOOK_VERIFICATION_FAILED: 2000,
  WEBHOOK_CALLBACK_VERIFICATION_FAILED: 2001,
} as const;

/**
 * Plantillas de mensajes predefinidas
 */
export const WHATSAPP_MESSAGE_TEMPLATES = {
  QUEUE_WELCOME: {
    es: 'Hola {customerName}! Te has unido a la cola "{queueName}". Tu posición actual es {position}. Tiempo estimado de espera: {estimatedTime} minutos.',
    en: 'Hello {customerName}! You have joined the queue "{queueName}". Your current position is {position}. Estimated wait time: {estimatedTime} minutes.',
  },
  
  POSITION_UPDATE: {
    es: 'Tu nueva posición en la cola "{queueName}" es {position}. Tiempo estimado: {estimatedTime} minutos.',
    en: 'Your new position in queue "{queueName}" is {position}. Estimated time: {estimatedTime} minutes.',
  },
  
  CALL_NOTIFICATION: {
    es: '¡Es tu turno! Por favor dirígete al mostrador para ser atendido en "{queueName}".',
    en: 'It\'s your turn! Please go to the counter to be served at "{queueName}".',
  },
  
  QUEUE_CLOSED: {
    es: 'La cola "{queueName}" está cerrada en este momento. Horario de atención: {workingHours}.',
    en: 'The queue "{queueName}" is currently closed. Working hours: {workingHours}.',
  },
  
  QUEUE_FULL: {
    es: 'La cola "{queueName}" está llena en este momento. Por favor intenta más tarde.',
    en: 'The queue "{queueName}" is currently full. Please try again later.',
  },
  
  SERVICE_COMPLETED: {
    es: 'Gracias por usar nuestro servicio en "{queueName}". ¡Esperamos verte pronto!',
    en: 'Thank you for using our service at "{queueName}". We hope to see you soon!',
  },
  
  AWAY_MESSAGE: {
    es: 'Gracias por contactarnos. Estamos fuera del horario de atención. Te responderemos lo antes posible.',
    en: 'Thank you for contacting us. We are outside business hours. We will respond as soon as possible.',
  },
} as const;

/**
 * Configuración de rate limiting específica para WhatsApp
 */
export const WHATSAPP_RATE_LIMITS = {
  MESSAGES_PER_SECOND: 20,
  MESSAGES_PER_MINUTE: 1000,
  MESSAGES_PER_HOUR: 10000,
  MESSAGES_PER_DAY: 100000,
  
  TEMPLATE_MESSAGES_PER_DAY: 1000,
  MARKETING_MESSAGES_PER_DAY: 1000,
  
  API_CALLS_PER_SECOND: 100,
  API_CALLS_PER_MINUTE: 6000,
} as const;

/**
 * Configuración de métricas de WhatsApp
 */
export const WHATSAPP_METRICS = {
  CONVERSATION_CATEGORIES: {
    BUSINESS_INITIATED: 'business_initiated',
    USER_INITIATED: 'user_initiated',
  },
  
  PRICING_MODELS: {
    CBP: 'CBP', // Conversation-Based Pricing
  },
  
  MESSAGE_TAGS: {
    CUSTOMER_CARE: 'CUSTOMER_CARE',
    HUMAN_AGENT: 'HUMAN_AGENT',
    CONFIRMED_EVENT_UPDATE: 'CONFIRMED_EVENT_UPDATE',
    POST_PURCHASE_UPDATE: 'POST_PURCHASE_UPDATE',
    ACCOUNT_UPDATE: 'ACCOUNT_UPDATE',
  },
} as const;

/**
 * Configuración de integración con colas
 */
export const WHATSAPP_QUEUE_INTEGRATION = {
  EVENTS: {
    CUSTOMER_JOINED: 'customer_joined',
    POSITION_UPDATED: 'position_updated',
    CUSTOMER_CALLED: 'customer_called',
    SERVICE_COMPLETED: 'service_completed',
    QUEUE_STATUS_CHANGED: 'queue_status_changed',
  },
  
  AUTO_RESPONSES: {
    JOIN_QUEUE: 'join_queue',
    POSITION: 'position',
    CALLED: 'called',
    COMPLETED: 'completed',
    QUEUE_STATUS: 'queue_status',
  },
  
  COMMANDS: {
    JOIN: ['unirse', 'join', 'entrar'],
    POSITION: ['posicion', 'position', 'lugar'],
    LEAVE: ['salir', 'leave', 'cancelar'],
    STATUS: ['estado', 'status'],
    HELP: ['ayuda', 'help', 'info'],
  },
} as const;

/**
 * Configuración de notificaciones
 */
export const WHATSAPP_NOTIFICATION_CONFIG = {
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY_MS: 5000,
  BATCH_SIZE: 50,
  QUEUE_PROCESSING_INTERVAL_MS: 1000,
  
  PRIORITY_LEVELS: {
    LOW: 1,
    NORMAL: 2,
    HIGH: 3,
    URGENT: 4,
  },
} as const;

/**
 * Configuración de archivos y medios
 */
export const WHATSAPP_MEDIA_CONFIG = {
  UPLOAD_TIMEOUT_MS: 60000, // 1 minuto
  DOWNLOAD_TIMEOUT_MS: 30000, // 30 segundos
  
  COMPRESSION: {
    IMAGE_QUALITY: 0.8,
    IMAGE_MAX_WIDTH: 1600,
    IMAGE_MAX_HEIGHT: 1600,
  },
  
  STORAGE: {
    RETENTION_DAYS: 30,
    MAX_STORAGE_PER_BUSINESS_GB: 10,
  },
} as const;

/**
 * Mensajes de estado para UI
 */
export const WHATSAPP_STATUS_MESSAGES = {
  CONNECTION_STATUS: {
    [WHATSAPP_CONNECTION_STATUS.CONNECTED]: 'Conectado',
    [WHATSAPP_CONNECTION_STATUS.DISCONNECTED]: 'Desconectado',
    [WHATSAPP_CONNECTION_STATUS.CONNECTING]: 'Conectando...',
    [WHATSAPP_CONNECTION_STATUS.ERROR]: 'Error de conexión',
    [WHATSAPP_CONNECTION_STATUS.UNAUTHORIZED]: 'No autorizado',
  },
  
  MESSAGE_STATUS: {
    [WHATSAPP_MESSAGE_STATUS.PENDING]: 'Pendiente',
    [WHATSAPP_MESSAGE_STATUS.SENT]: 'Enviado',
    [WHATSAPP_MESSAGE_STATUS.DELIVERED]: 'Entregado',
    [WHATSAPP_MESSAGE_STATUS.READ]: 'Leído',
    [WHATSAPP_MESSAGE_STATUS.FAILED]: 'Falló',
    [WHATSAPP_MESSAGE_STATUS.REJECTED]: 'Rechazado',
  },
  
  TEMPLATE_STATUS: {
    [WHATSAPP_TEMPLATE_STATUS.APPROVED]: 'Aprobada',
    [WHATSAPP_TEMPLATE_STATUS.PENDING]: 'Pendiente',
    [WHATSAPP_TEMPLATE_STATUS.REJECTED]: 'Rechazada',
    [WHATSAPP_TEMPLATE_STATUS.DISABLED]: 'Deshabilitada',
  },
} as const;

/**
 * Configuración de desarrollo y testing
 */
export const WHATSAPP_DEV_CONFIG = {
  SANDBOX_PHONE_NUMBERS: [
    '+15550000001',
    '+15550000002',
    '+15550000003',
  ],
  
  TEST_WEBHOOK_URL: 'https://webhook.site/',
  
  MOCK_RESPONSES: {
    ENABLED: false,
    DELAY_MS: 1000,
  },
} as const;

/**
 * URLs de la API de WhatsApp
 */
export const WHATSAPP_API_URLS = {
  BASE: 'https://graph.facebook.com',
  VERSION: 'v18.0',
  MESSAGES: '/messages',
  MEDIA: '/media',
  PHONE_NUMBERS: '/phone_numbers',
  WEBHOOKS: '/webhooks',
} as const;

/**
 * Configuración de logging específica para WhatsApp
 */
export const WHATSAPP_LOGGING = {
  EVENTS: {
    MESSAGE_SENT: 'whatsapp:message_sent',
    MESSAGE_RECEIVED: 'whatsapp:message_received',
    MESSAGE_FAILED: 'whatsapp:message_failed',
    WEBHOOK_RECEIVED: 'whatsapp:webhook_received',
    CONNECTION_ESTABLISHED: 'whatsapp:connection_established',
    CONNECTION_LOST: 'whatsapp:connection_lost',
    RATE_LIMIT_HIT: 'whatsapp:rate_limit_hit',
  },
  
  RETENTION_DAYS: 30,
  MAX_LOG_SIZE_MB: 100,
} as const;
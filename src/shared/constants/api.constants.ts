// src/shared/constants/api.constants.ts
// Constantes relacionadas con APIs y comunicación

/**
 * Versiones de API
 */
export const API_VERSIONS = {
  V1: 'v1',
  V2: 'v2',
  CURRENT: 'v1',
} as const;

/**
 * Códigos de estado HTTP personalizados
 */
export const HTTP_STATUS_CODES = {
  // Success
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  
  // Client Errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  
  // Server Errors
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
} as const;

/**
 * Códigos de error personalizados
 */
export const ERROR_CODES = {
  // Authentication & Authorization
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  TOKEN_INVALID: 'TOKEN_INVALID',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  ACCOUNT_SUSPENDED: 'ACCOUNT_SUSPENDED',
  EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
  TWO_FACTOR_REQUIRED: 'TWO_FACTOR_REQUIRED',
  
  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  REQUIRED_FIELD: 'REQUIRED_FIELD',
  INVALID_FORMAT: 'INVALID_FORMAT',
  DUPLICATE_VALUE: 'DUPLICATE_VALUE',
  
  // Business Logic
  QUEUE_FULL: 'QUEUE_FULL',
  QUEUE_CLOSED: 'QUEUE_CLOSED',
  CUSTOMER_NOT_FOUND: 'CUSTOMER_NOT_FOUND',
  CUSTOMER_ALREADY_IN_QUEUE: 'CUSTOMER_ALREADY_IN_QUEUE',
  INVALID_QUEUE_STATUS: 'INVALID_QUEUE_STATUS',
  INVALID_CUSTOMER_STATUS: 'INVALID_CUSTOMER_STATUS',
  
  // Subscription & Billing
  SUBSCRIPTION_EXPIRED: 'SUBSCRIPTION_EXPIRED',
  PLAN_LIMIT_EXCEEDED: 'PLAN_LIMIT_EXCEEDED',
  PAYMENT_REQUIRED: 'PAYMENT_REQUIRED',
  INVOICE_OVERDUE: 'INVOICE_OVERDUE',
  
  // WhatsApp
  WHATSAPP_NOT_CONNECTED: 'WHATSAPP_NOT_CONNECTED',
  WHATSAPP_MESSAGE_FAILED: 'WHATSAPP_MESSAGE_FAILED',
  WHATSAPP_TEMPLATE_NOT_FOUND: 'WHATSAPP_TEMPLATE_NOT_FOUND',
  WHATSAPP_RATE_LIMIT: 'WHATSAPP_RATE_LIMIT',
  
  // System
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  DATABASE_ERROR: 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR: 'EXTERNAL_SERVICE_ERROR',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
} as const;

/**
 * Headers de API
 */
export const API_HEADERS = {
  CONTENT_TYPE: 'Content-Type',
  AUTHORIZATION: 'Authorization',
  ACCEPT: 'Accept',
  USER_AGENT: 'User-Agent',
  X_API_VERSION: 'X-API-Version',
  X_REQUEST_ID: 'X-Request-ID',
  X_CLIENT_VERSION: 'X-Client-Version',
  X_CORRELATION_ID: 'X-Correlation-ID',
  X_RATE_LIMIT_REMAINING: 'X-RateLimit-Remaining',
  X_RATE_LIMIT_RESET: 'X-RateLimit-Reset',
} as const;

/**
 * Tipos de contenido
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
  HTML: 'text/html',
  XML: 'application/xml',
  PDF: 'application/pdf',
  CSV: 'text/csv',
} as const;

/**
 * Métodos HTTP
 */
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
  HEAD: 'HEAD',
  OPTIONS: 'OPTIONS',
} as const;

/**
 * Configuración de timeouts (en milisegundos)
 */
export const TIMEOUTS = {
  DEFAULT: 30000, // 30 segundos
  SHORT: 5000,    // 5 segundos
  MEDIUM: 15000,  // 15 segundos
  LONG: 60000,    // 1 minuto
  UPLOAD: 300000, // 5 minutos
} as const;

/**
 * Configuración de reintentos
 */
export const RETRY_CONFIG = {
  MAX_RETRIES: 3,
  INITIAL_DELAY: 1000,    // 1 segundo
  MAX_DELAY: 10000,       // 10 segundos
  BACKOFF_FACTOR: 2,
  RETRYABLE_STATUS_CODES: [408, 429, 500, 502, 503, 504],
} as const;

/**
 * Límites de paginación
 */
export const PAGINATION_LIMITS = {
  MIN_LIMIT: 1,
  MAX_LIMIT: 100,
  DEFAULT_LIMIT: 10,
  DEFAULT_PAGE: 1,
} as const;

/**
 * Configuración de cache
 */
export const CACHE_CONFIG = {
  DEFAULT_TTL: 300,      // 5 minutos
  SHORT_TTL: 60,         // 1 minuto
  MEDIUM_TTL: 900,       // 15 minutos
  LONG_TTL: 3600,        // 1 hora
  VERY_LONG_TTL: 86400,  // 24 horas
} as const;

/**
 * Configuración de rate limiting
 */
export const RATE_LIMIT_CONFIG = {
  DEFAULT: {
    MAX_REQUESTS: 100,
    WINDOW_MS: 60000, // 1 minuto
  },
  STRICT: {
    MAX_REQUESTS: 10,
    WINDOW_MS: 60000, // 1 minuto
  },
  LENIENT: {
    MAX_REQUESTS: 1000,
    WINDOW_MS: 60000, // 1 minuto
  },
} as const;

/**
 * Endpoints base
 */
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_VERIFICATION: '/auth/resend-verification',
  },
  
  // Users
  USERS: {
    BASE: '/users',
    PROFILE: '/users/profile',
    PREFERENCES: '/users/preferences',
    SESSIONS: '/users/sessions',
    TWO_FACTOR: '/users/two-factor',
  },
  
  // Business
  BUSINESS: {
    BASE: '/business',
    SETTINGS: '/business/settings',
    SUBSCRIPTION: '/business/subscription',
    BILLING: '/business/billing',
    INVITATIONS: '/business/invitations',
  },
  
  // Queues
  QUEUES: {
    BASE: '/queues',
    CUSTOMERS: '/queues/:queueId/customers',
    STATS: '/queues/:queueId/stats',
    NOTIFICATIONS: '/queues/:queueId/notifications',
  },
  
  // Customers
  CUSTOMERS: {
    BASE: '/customers',
    CALL: '/customers/:customerId/call',
    COMPLETE: '/customers/:customerId/complete',
    CANCEL: '/customers/:customerId/cancel',
  },
  
  // WhatsApp
  WHATSAPP: {
    BASE: '/whatsapp',
    MESSAGES: '/whatsapp/messages',
    TEMPLATES: '/whatsapp/templates',
    WEBHOOK: '/whatsapp/webhook',
    CONFIG: '/whatsapp/config',
    CONVERSATIONS: '/whatsapp/conversations',
  },
  
  // System
  SYSTEM: {
    HEALTH: '/health',
    METRICS: '/metrics',
    VERSION: '/version',
  },
} as const;

/**
 * Eventos de WebSocket
 */
export const WEBSOCKET_EVENTS = {
  // Connection
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  
  // Authentication
  AUTHENTICATE: 'authenticate',
  AUTHENTICATED: 'authenticated',
  UNAUTHORIZED: 'unauthorized',
  
  // Queue Events
  QUEUE_UPDATED: 'queue:updated',
  QUEUE_STATUS_CHANGED: 'queue:status_changed',
  
  // Customer Events
  CUSTOMER_JOINED: 'customer:joined',
  CUSTOMER_CALLED: 'customer:called',
  CUSTOMER_COMPLETED: 'customer:completed',
  CUSTOMER_CANCELLED: 'customer:cancelled',
  CUSTOMER_POSITION_UPDATED: 'customer:position_updated',
  
  // WhatsApp Events
  WHATSAPP_MESSAGE_RECEIVED: 'whatsapp:message_received',
  WHATSAPP_MESSAGE_SENT: 'whatsapp:message_sent',
  WHATSAPP_STATUS_UPDATED: 'whatsapp:status_updated',
  
  // System Events
  SYSTEM_NOTIFICATION: 'system:notification',
  BUSINESS_UPDATED: 'business:updated',
  USER_UPDATED: 'user:updated',
} as const;

/**
 * Configuración de WebSocket
 */
export const WEBSOCKET_CONFIG = {
  RECONNECT_ATTEMPTS: 5,
  RECONNECT_DELAY: 1000,
  PING_INTERVAL: 25000,
  PING_TIMEOUT: 5000,
  UPGRADE_TIMEOUT: 10000,
} as const;

/**
 * Configuración de archivos
 */
export const FILE_CONFIG = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: {
    IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    AUDIO: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
    VIDEO: ['video/mp4', 'video/mpeg', 'video/quicktime'],
  },
  UPLOAD_PATH: '/uploads',
} as const;

/**
 * Configuración de validación
 */
export const VALIDATION_CONFIG = {
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SYMBOLS: false,
  },
  PHONE: {
    CHILE_PATTERN: /^\+569\d{8}$/,
    FORMAT: '+569XXXXXXXX',
  },
  EMAIL: {
    MAX_LENGTH: 254,
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100,
    PATTERN: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
  },
} as const;

/**
 * Mensajes de error estándar
 */
export const ERROR_MESSAGES = {
  REQUIRED: 'Este campo es requerido',
  INVALID_EMAIL: 'Email inválido',
  INVALID_PHONE: 'Número de teléfono inválido',
  INVALID_PASSWORD: 'Contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número',
  PASSWORDS_DONT_MATCH: 'Las contraseñas no coinciden',
  INVALID_UUID: 'ID inválido',
  INVALID_DATE: 'Fecha inválida',
  INVALID_URL: 'URL inválida',
  FILE_TOO_LARGE: 'Archivo muy grande',
  INVALID_FILE_TYPE: 'Tipo de archivo no permitido',
  NETWORK_ERROR: 'Error de conexión',
  SERVER_ERROR: 'Error del servidor',
  UNAUTHORIZED: 'No autorizado',
  FORBIDDEN: 'Acceso denegado',
  NOT_FOUND: 'No encontrado',
  CONFLICT: 'Conflicto de datos',
  RATE_LIMITED: 'Demasiadas solicitudes',
} as const;

/**
 * Configuración de notificaciones
 */
export const NOTIFICATION_CONFIG = {
  TYPES: {
    SUCCESS: 'success',
    ERROR: 'error',
    WARNING: 'warning',
    INFO: 'info',
  },
  DURATION: {
    SHORT: 3000,
    MEDIUM: 5000,
    LONG: 8000,
    PERSISTENT: 0,
  },
  POSITION: {
    TOP_RIGHT: 'top-right',
    TOP_LEFT: 'top-left',
    BOTTOM_RIGHT: 'bottom-right',
    BOTTOM_LEFT: 'bottom-left',
    TOP_CENTER: 'top-center',
    BOTTOM_CENTER: 'bottom-center',
  },
} as const;

/**
 * Configuración de logging
 */
export const LOG_LEVELS = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
  TRACE: 'trace',
} as const;

/**
 * Configuración de métricas
 */
export const METRICS_CONFIG = {
  COLLECTION_INTERVAL: 60000, // 1 minuto
  RETENTION_DAYS: 30,
  BATCH_SIZE: 100,
} as const;
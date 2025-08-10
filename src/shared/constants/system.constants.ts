// src/shared/constants/system.constants.ts
// Constantes relacionadas con la configuración del sistema

/**
 * Información de la aplicación
 */
export const APP_INFO = {
  NAME: 'FreeFilas',
  VERSION: '1.0.0',
  DESCRIPTION: 'Sistema de gestión de colas inteligente',
  AUTHOR: 'FreeFilas Team',
  LICENSE: 'MIT',
  REPOSITORY: 'https://github.com/freefilas/freefilas',
  WEBSITE: 'https://freefilas.com',
  SUPPORT_EMAIL: 'support@freefilas.com',
} as const;

/**
 * Configuración de entornos
 */
export const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
  TEST: 'test',
} as const;

/**
 * Configuración de base de datos
 */
export const DATABASE_CONFIG = {
  CONNECTION_TIMEOUT_MS: 30000,
  QUERY_TIMEOUT_MS: 60000,
  POOL_SIZE: {
    MIN: 2,
    MAX: 20,
  },
  
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 3,
    DELAY_MS: 1000,
    BACKOFF_MULTIPLIER: 2,
  },
  
  MIGRATION_CONFIG: {
    TABLE_NAME: 'migrations',
    DIRECTORY: 'migrations',
    EXTENSION: '.sql',
  },
} as const;

/**
 * Configuración de caché
 */
export const CACHE_CONFIG = {
  DEFAULT_TTL_SECONDS: 3600, // 1 hora
  
  KEYS: {
    USER_SESSION: 'user:session:',
    USER_PROFILE: 'user:profile:',
    BUSINESS_CONFIG: 'business:config:',
    QUEUE_STATUS: 'queue:status:',
    QUEUE_METRICS: 'queue:metrics:',
    API_RATE_LIMIT: 'api:rate_limit:',
    WHATSAPP_TOKEN: 'whatsapp:token:',
    SYSTEM_HEALTH: 'system:health',
  },
  
  TTL: {
    USER_SESSION: 28800, // 8 horas
    USER_PROFILE: 3600,  // 1 hora
    BUSINESS_CONFIG: 7200, // 2 horas
    QUEUE_STATUS: 60,    // 1 minuto
    QUEUE_METRICS: 300,  // 5 minutos
    API_RATE_LIMIT: 3600, // 1 hora
    WHATSAPP_TOKEN: 86400, // 24 horas
    SYSTEM_HEALTH: 300,  // 5 minutos
  },
  
  STRATEGIES: {
    LRU: 'lru',
    LFU: 'lfu',
    FIFO: 'fifo',
    TTL: 'ttl',
  },
  
  DEFAULT_STRATEGY: 'lru',
} as const;

/**
 * Configuración de logging
 */
export const LOGGING_CONFIG = {
  LEVELS: {
    ERROR: 'error',
    WARN: 'warn',
    INFO: 'info',
    DEBUG: 'debug',
    TRACE: 'trace',
  },
  
  DEFAULT_LEVEL: 'info',
  
  FORMATS: {
    JSON: 'json',
    TEXT: 'text',
    STRUCTURED: 'structured',
  },
  
  DEFAULT_FORMAT: 'json',
  
  TRANSPORTS: {
    CONSOLE: 'console',
    FILE: 'file',
    DATABASE: 'database',
    EXTERNAL: 'external',
  },
  
  RETENTION: {
    ERROR_LOGS_DAYS: 90,
    INFO_LOGS_DAYS: 30,
    DEBUG_LOGS_DAYS: 7,
  },
  
  MAX_FILE_SIZE_MB: 100,
  MAX_FILES: 10,
} as const;

/**
 * Configuración de seguridad
 */
export const SECURITY_CONFIG = {
  ENCRYPTION: {
    ALGORITHM: 'aes-256-gcm',
    KEY_LENGTH: 32,
    IV_LENGTH: 16,
    TAG_LENGTH: 16,
  },
  
  HASHING: {
    ALGORITHM: 'bcrypt',
    SALT_ROUNDS: 12,
  },
  
  JWT: {
    ALGORITHM: 'HS256',
    ACCESS_TOKEN_EXPIRY: '15m',
    REFRESH_TOKEN_EXPIRY: '7d',
    ISSUER: 'freefilas',
    AUDIENCE: 'freefilas-users',
  },
  
  CORS: {
    ALLOWED_ORIGINS: [
      'http://localhost:3000',
      'http://localhost:5173',
      'https://app.freefilas.com',
      'https://freefilas.com',
    ],
    ALLOWED_METHODS: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    ALLOWED_HEADERS: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-API-Key',
      'X-Client-Version',
    ],
    CREDENTIALS: true,
    MAX_AGE: 86400, // 24 horas
  },
  
  RATE_LIMITING: {
    WINDOW_MS: 900000, // 15 minutos
    MAX_REQUESTS: 1000,
    SKIP_SUCCESSFUL_REQUESTS: false,
    SKIP_FAILED_REQUESTS: false,
  },
  
  HEADERS: {
    CONTENT_SECURITY_POLICY: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;",
    X_FRAME_OPTIONS: 'DENY',
    X_CONTENT_TYPE_OPTIONS: 'nosniff',
    REFERRER_POLICY: 'strict-origin-when-cross-origin',
    PERMISSIONS_POLICY: 'geolocation=(), microphone=(), camera=()',
  },
} as const;

/**
 * Configuración de monitoreo
 */
export const MONITORING_CONFIG = {
  HEALTH_CHECK: {
    INTERVAL_MS: 30000, // 30 segundos
    TIMEOUT_MS: 5000,   // 5 segundos
    ENDPOINTS: [
      '/health',
      '/health/database',
      '/health/cache',
      '/health/external',
    ],
  },
  
  METRICS: {
    COLLECTION_INTERVAL_MS: 60000, // 1 minuto
    RETENTION_DAYS: 30,
    
    TYPES: {
      COUNTER: 'counter',
      GAUGE: 'gauge',
      HISTOGRAM: 'histogram',
      SUMMARY: 'summary',
    },
    
    CATEGORIES: {
      HTTP: 'http',
      DATABASE: 'database',
      CACHE: 'cache',
      QUEUE: 'queue',
      BUSINESS: 'business',
      SYSTEM: 'system',
    },
  },
  
  ALERTS: {
    THRESHOLDS: {
      CPU_USAGE_PERCENT: 80,
      MEMORY_USAGE_PERCENT: 85,
      DISK_USAGE_PERCENT: 90,
      RESPONSE_TIME_MS: 5000,
      ERROR_RATE_PERCENT: 5,
      DATABASE_CONNECTION_POOL_USAGE: 80,
    },
    
    CHANNELS: {
      EMAIL: 'email',
      SLACK: 'slack',
      WEBHOOK: 'webhook',
      SMS: 'sms',
    },
  },
} as const;

/**
 * Configuración de trabajos en segundo plano
 */
export const JOB_CONFIG = {
  QUEUES: {
    DEFAULT: 'default',
    HIGH_PRIORITY: 'high_priority',
    LOW_PRIORITY: 'low_priority',
    NOTIFICATIONS: 'notifications',
    REPORTS: 'reports',
    CLEANUP: 'cleanup',
  },
  
  PRIORITIES: {
    CRITICAL: 1,
    HIGH: 2,
    NORMAL: 3,
    LOW: 4,
    BACKGROUND: 5,
  },
  
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 3,
    BACKOFF_TYPE: 'exponential',
    DELAY_MS: 1000,
    MAX_DELAY_MS: 60000,
  },
  
  TIMEOUTS: {
    DEFAULT_MS: 300000,    // 5 minutos
    LONG_RUNNING_MS: 1800000, // 30 minutos
    CRITICAL_MS: 60000,    // 1 minuto
  },
  
  CONCURRENCY: {
    DEFAULT: 5,
    HIGH_PRIORITY: 10,
    LOW_PRIORITY: 2,
    NOTIFICATIONS: 20,
    REPORTS: 1,
    CLEANUP: 1,
  },
} as const;

/**
 * Configuración de archivos y almacenamiento
 */
export const STORAGE_CONFIG = {
  PROVIDERS: {
    LOCAL: 'local',
    S3: 's3',
    GOOGLE_CLOUD: 'google_cloud',
    AZURE: 'azure',
  },
  
  DEFAULT_PROVIDER: 'local',
  
  PATHS: {
    UPLOADS: '/uploads',
    AVATARS: '/uploads/avatars',
    LOGOS: '/uploads/logos',
    DOCUMENTS: '/uploads/documents',
    MEDIA: '/uploads/media',
    TEMP: '/temp',
    BACKUPS: '/backups',
  },
  
  LIMITS: {
    MAX_FILE_SIZE_MB: 100,
    MAX_TOTAL_SIZE_GB: 10,
    MAX_FILES_PER_USER: 1000,
  },
  
  CLEANUP: {
    TEMP_FILES_HOURS: 24,
    ORPHANED_FILES_DAYS: 7,
    OLD_BACKUPS_DAYS: 30,
  },
} as const;

/**
 * Configuración de notificaciones del sistema
 */
export const NOTIFICATION_CONFIG = {
  CHANNELS: {
    EMAIL: 'email',
    SMS: 'sms',
    PUSH: 'push',
    WHATSAPP: 'whatsapp',
    WEBHOOK: 'webhook',
    IN_APP: 'in_app',
  },
  
  PRIORITIES: {
    LOW: 1,
    NORMAL: 2,
    HIGH: 3,
    URGENT: 4,
  },
  
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 5,
    DELAY_MS: 5000,
    BACKOFF_MULTIPLIER: 2,
  },
  
  BATCH_CONFIG: {
    SIZE: 100,
    INTERVAL_MS: 10000, // 10 segundos
  },
  
  TEMPLATES: {
    WELCOME: 'welcome',
    PASSWORD_RESET: 'password_reset',
    EMAIL_VERIFICATION: 'email_verification',
    QUEUE_NOTIFICATION: 'queue_notification',
    SYSTEM_ALERT: 'system_alert',
    BILLING_REMINDER: 'billing_reminder',
  },
} as const;

/**
 * Configuración de API externa
 */
export const EXTERNAL_API_CONFIG = {
  TIMEOUTS: {
    DEFAULT_MS: 30000,
    WHATSAPP_MS: 60000,
    PAYMENT_MS: 45000,
    EMAIL_MS: 30000,
    SMS_MS: 15000,
  },
  
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 3,
    DELAY_MS: 1000,
    BACKOFF_MULTIPLIER: 2,
    RETRY_ON_STATUS: [408, 429, 500, 502, 503, 504],
  },
  
  CIRCUIT_BREAKER: {
    FAILURE_THRESHOLD: 5,
    RECOVERY_TIMEOUT_MS: 60000,
    MONITOR_INTERVAL_MS: 10000,
  },
} as const;

/**
 * Configuración de desarrollo
 */
export const DEVELOPMENT_CONFIG = {
  HOT_RELOAD: true,
  SOURCE_MAPS: true,
  DEBUG_MODE: true,
  
  MOCK_DATA: {
    ENABLED: false,
    SEED_DATABASE: false,
    GENERATE_FAKE_DATA: false,
  },
  
  TESTING: {
    COVERAGE_THRESHOLD: 80,
    TIMEOUT_MS: 30000,
    PARALLEL_TESTS: true,
  },
  
  LINTING: {
    ENABLED: true,
    FIX_ON_SAVE: true,
    STRICT_MODE: true,
  },
} as const;

/**
 * Configuración de producción
 */
export const PRODUCTION_CONFIG = {
  MINIFY_ASSETS: true,
  COMPRESS_RESPONSES: true,
  ENABLE_CACHING: true,
  
  PERFORMANCE: {
    ENABLE_CLUSTERING: true,
    WORKER_PROCESSES: 'auto',
    MEMORY_LIMIT_MB: 512,
  },
  
  MONITORING: {
    ENABLE_APM: true,
    ENABLE_ERROR_TRACKING: true,
    ENABLE_PERFORMANCE_MONITORING: true,
  },
  
  SECURITY: {
    ENABLE_HELMET: true,
    ENABLE_RATE_LIMITING: true,
    ENABLE_CSRF_PROTECTION: true,
  },
} as const;

/**
 * Configuración de localización del sistema
 */
export const LOCALIZATION_CONFIG = {
  DEFAULT_LOCALE: 'es-CL',
  FALLBACK_LOCALE: 'en-US',
  
  SUPPORTED_LOCALES: [
    'es-CL', // Español Chile
    'es-ES', // Español España
    'en-US', // Inglés Estados Unidos
    'pt-BR', // Portugués Brasil
    'fr-FR', // Francés Francia
  ],
  
  DATE_FORMATS: {
    'es-CL': 'DD/MM/YYYY',
    'es-ES': 'DD/MM/YYYY',
    'en-US': 'MM/DD/YYYY',
    'pt-BR': 'DD/MM/YYYY',
    'fr-FR': 'DD/MM/YYYY',
  },
  
  TIME_FORMATS: {
    'es-CL': 'HH:mm',
    'es-ES': 'HH:mm',
    'en-US': 'h:mm A',
    'pt-BR': 'HH:mm',
    'fr-FR': 'HH:mm',
  },
  
  CURRENCIES: {
    'es-CL': 'CLP',
    'es-ES': 'EUR',
    'en-US': 'USD',
    'pt-BR': 'BRL',
    'fr-FR': 'EUR',
  },
  
  TIMEZONES: {
    'es-CL': 'America/Santiago',
    'es-ES': 'Europe/Madrid',
    'en-US': 'America/New_York',
    'pt-BR': 'America/Sao_Paulo',
    'fr-FR': 'Europe/Paris',
  },
} as const;

/**
 * Configuración de features flags
 */
export const FEATURE_FLAGS = {
  // Características principales
  WHATSAPP_INTEGRATION: true,
  EMAIL_NOTIFICATIONS: true,
  SMS_NOTIFICATIONS: false,
  PUSH_NOTIFICATIONS: true,
  
  // Características avanzadas
  ADVANCED_ANALYTICS: true,
  REAL_TIME_UPDATES: true,
  MULTI_LOCATION: true,
  API_ACCESS: true,
  WEBHOOK_SUPPORT: true,
  
  // Características premium
  CUSTOM_BRANDING: false,
  WHITE_LABEL: false,
  PRIORITY_SUPPORT: false,
  ADVANCED_REPORTING: false,
  
  // Características experimentales
  AI_PREDICTIONS: false,
  VOICE_NOTIFICATIONS: false,
  VIDEO_CALLS: false,
  CHATBOT: false,
  
  // Características de desarrollo
  DEBUG_PANEL: false,
  PERFORMANCE_PROFILER: false,
  FEATURE_TOGGLES_UI: false,
} as const;

/**
 * Configuración de límites del sistema
 */
export const SYSTEM_LIMITS = {
  // Límites de usuarios
  MAX_USERS_PER_BUSINESS: 1000,
  MAX_BUSINESSES_PER_USER: 5,
  
  // Límites de colas
  MAX_QUEUES_PER_BUSINESS: 100,
  MAX_CUSTOMERS_PER_QUEUE: 1000,
  MAX_QUEUE_NAME_LENGTH: 50,
  
  // Límites de API
  MAX_API_REQUESTS_PER_MINUTE: 1000,
  MAX_API_REQUESTS_PER_HOUR: 10000,
  MAX_API_REQUESTS_PER_DAY: 100000,
  
  // Límites de almacenamiento
  MAX_STORAGE_PER_BUSINESS_GB: 10,
  MAX_FILE_SIZE_MB: 100,
  MAX_FILES_PER_UPLOAD: 10,
  
  // Límites de notificaciones
  MAX_NOTIFICATIONS_PER_MINUTE: 100,
  MAX_NOTIFICATIONS_PER_HOUR: 1000,
  MAX_NOTIFICATIONS_PER_DAY: 10000,
  
  // Límites de webhooks
  MAX_WEBHOOKS_PER_BUSINESS: 10,
  MAX_WEBHOOK_RETRIES: 5,
  
  // Límites de sesiones
  MAX_CONCURRENT_SESSIONS: 10,
  MAX_SESSION_DURATION_HOURS: 24,
} as const;

/**
 * Configuración de mantenimiento
 */
export const MAINTENANCE_CONFIG = {
  SCHEDULED_MAINTENANCE: {
    ENABLED: false,
    START_TIME: '02:00',
    END_TIME: '04:00',
    TIMEZONE: 'America/Santiago',
    DAYS: ['sunday'],
  },
  
  EMERGENCY_MAINTENANCE: {
    ENABLED: false,
    MESSAGE: 'Sistema en mantenimiento. Volveremos pronto.',
    ESTIMATED_DURATION_MINUTES: 30,
  },
  
  CLEANUP_TASKS: {
    OLD_LOGS: {
      ENABLED: true,
      SCHEDULE: '0 2 * * *', // Diario a las 2 AM
      RETENTION_DAYS: 30,
    },
    
    TEMP_FILES: {
      ENABLED: true,
      SCHEDULE: '0 3 * * *', // Diario a las 3 AM
      MAX_AGE_HOURS: 24,
    },
    
    EXPIRED_SESSIONS: {
      ENABLED: true,
      SCHEDULE: '*/15 * * * *', // Cada 15 minutos
    },
    
    ORPHANED_DATA: {
      ENABLED: true,
      SCHEDULE: '0 4 * * 0', // Semanal, domingos a las 4 AM
    },
  },
} as const;

/**
 * Configuración de métricas del sistema
 */
export const SYSTEM_METRICS = {
  COLLECTION_INTERVAL_MS: 60000, // 1 minuto
  RETENTION_DAYS: 90,
  
  METRICS: {
    // Métricas de rendimiento
    CPU_USAGE: 'system.cpu.usage',
    MEMORY_USAGE: 'system.memory.usage',
    DISK_USAGE: 'system.disk.usage',
    NETWORK_IO: 'system.network.io',
    
    // Métricas de aplicación
    ACTIVE_USERS: 'app.users.active',
    ACTIVE_QUEUES: 'app.queues.active',
    TOTAL_CUSTOMERS: 'app.customers.total',
    API_REQUESTS: 'app.api.requests',
    
    // Métricas de base de datos
    DB_CONNECTIONS: 'db.connections.active',
    DB_QUERY_TIME: 'db.query.duration',
    DB_ERRORS: 'db.errors.count',
    
    // Métricas de caché
    CACHE_HITS: 'cache.hits',
    CACHE_MISSES: 'cache.misses',
    CACHE_SIZE: 'cache.size',
    
    // Métricas de errores
    ERROR_RATE: 'errors.rate',
    ERROR_COUNT: 'errors.count',
    RESPONSE_TIME: 'response.time',
  },
} as const;
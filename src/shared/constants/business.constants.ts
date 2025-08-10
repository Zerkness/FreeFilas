// src/shared/constants/business.constants.ts
// Constantes relacionadas con la configuración de negocios

/**
 * Estados de negocio
 */
export const BUSINESS_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING_VERIFICATION: 'pending_verification',
  TRIAL: 'trial',
} as const;

/**
 * Tipos de industria
 */
export const BUSINESS_INDUSTRIES = {
  HEALTHCARE: 'healthcare',
  RETAIL: 'retail',
  BANKING: 'banking',
  GOVERNMENT: 'government',
  EDUCATION: 'education',
  HOSPITALITY: 'hospitality',
  AUTOMOTIVE: 'automotive',
  BEAUTY_WELLNESS: 'beauty_wellness',
  FOOD_BEVERAGE: 'food_beverage',
  TECHNOLOGY: 'technology',
  LEGAL: 'legal',
  REAL_ESTATE: 'real_estate',
  INSURANCE: 'insurance',
  TELECOMMUNICATIONS: 'telecommunications',
  TRANSPORTATION: 'transportation',
  ENTERTAINMENT: 'entertainment',
  NON_PROFIT: 'non_profit',
  OTHER: 'other',
} as const;

/**
 * Tamaños de empresa
 */
export const BUSINESS_SIZES = {
  MICRO: 'micro',        // 1-10 empleados
  SMALL: 'small',        // 11-50 empleados
  MEDIUM: 'medium',      // 51-250 empleados
  LARGE: 'large',        // 251-1000 empleados
  ENTERPRISE: 'enterprise', // 1000+ empleados
} as const;

/**
 * Configuración de límites por tamaño de empresa
 */
export const BUSINESS_SIZE_LIMITS = {
  [BUSINESS_SIZES.MICRO]: {
    MAX_QUEUES: 5,
    MAX_USERS: 10,
    MAX_CUSTOMERS_PER_DAY: 100,
    MAX_WHATSAPP_MESSAGES_PER_DAY: 500,
    STORAGE_LIMIT_GB: 1,
  },
  
  [BUSINESS_SIZES.SMALL]: {
    MAX_QUEUES: 15,
    MAX_USERS: 50,
    MAX_CUSTOMERS_PER_DAY: 500,
    MAX_WHATSAPP_MESSAGES_PER_DAY: 2000,
    STORAGE_LIMIT_GB: 5,
  },
  
  [BUSINESS_SIZES.MEDIUM]: {
    MAX_QUEUES: 50,
    MAX_USERS: 250,
    MAX_CUSTOMERS_PER_DAY: 2000,
    MAX_WHATSAPP_MESSAGES_PER_DAY: 10000,
    STORAGE_LIMIT_GB: 20,
  },
  
  [BUSINESS_SIZES.LARGE]: {
    MAX_QUEUES: 200,
    MAX_USERS: 1000,
    MAX_CUSTOMERS_PER_DAY: 10000,
    MAX_WHATSAPP_MESSAGES_PER_DAY: 50000,
    STORAGE_LIMIT_GB: 100,
  },
  
  [BUSINESS_SIZES.ENTERPRISE]: {
    MAX_QUEUES: -1, // Ilimitado
    MAX_USERS: -1,  // Ilimitado
    MAX_CUSTOMERS_PER_DAY: -1, // Ilimitado
    MAX_WHATSAPP_MESSAGES_PER_DAY: -1, // Ilimitado
    STORAGE_LIMIT_GB: 1000,
  },
} as const;

/**
 * Configuración de horarios de trabajo
 */
export const BUSINESS_WORKING_HOURS = {
  DEFAULT_TIMEZONE: 'America/Santiago',
  
  DAYS_OF_WEEK: {
    MONDAY: 'monday',
    TUESDAY: 'tuesday',
    WEDNESDAY: 'wednesday',
    THURSDAY: 'thursday',
    FRIDAY: 'friday',
    SATURDAY: 'saturday',
    SUNDAY: 'sunday',
  },
  
  DEFAULT_HOURS: {
    MONDAY: { open: '09:00', close: '18:00', enabled: true },
    TUESDAY: { open: '09:00', close: '18:00', enabled: true },
    WEDNESDAY: { open: '09:00', close: '18:00', enabled: true },
    THURSDAY: { open: '09:00', close: '18:00', enabled: true },
    FRIDAY: { open: '09:00', close: '18:00', enabled: true },
    SATURDAY: { open: '09:00', close: '14:00', enabled: false },
    SUNDAY: { open: '09:00', close: '14:00', enabled: false },
  },
  
  TIME_FORMAT: 'HH:mm',
  MIN_BREAK_MINUTES: 15,
  MAX_BREAK_MINUTES: 120,
} as const;

/**
 * Configuración de notificaciones de negocio
 */
export const BUSINESS_NOTIFICATIONS = {
  TYPES: {
    EMAIL: 'email',
    SMS: 'sms',
    WHATSAPP: 'whatsapp',
    PUSH: 'push',
    WEBHOOK: 'webhook',
  },
  
  EVENTS: {
    QUEUE_FULL: 'queue_full',
    QUEUE_EMPTY: 'queue_empty',
    LONG_WAIT_TIME: 'long_wait_time',
    CUSTOMER_ABANDONED: 'customer_abandoned',
    SYSTEM_ERROR: 'system_error',
    SUBSCRIPTION_EXPIRING: 'subscription_expiring',
    PAYMENT_FAILED: 'payment_failed',
    NEW_USER_REGISTERED: 'new_user_registered',
    DAILY_REPORT: 'daily_report',
    WEEKLY_REPORT: 'weekly_report',
    MONTHLY_REPORT: 'monthly_report',
  },
  
  PRIORITIES: {
    LOW: 1,
    NORMAL: 2,
    HIGH: 3,
    URGENT: 4,
  },
  
  DEFAULT_SETTINGS: {
    EMAIL_ENABLED: true,
    SMS_ENABLED: false,
    WHATSAPP_ENABLED: true,
    PUSH_ENABLED: true,
    WEBHOOK_ENABLED: false,
  },
} as const;

/**
 * Configuración de facturación
 */
export const BUSINESS_BILLING = {
  CURRENCIES: {
    CLP: 'CLP', // Peso Chileno
    USD: 'USD', // Dólar Americano
    EUR: 'EUR', // Euro
  },
  
  DEFAULT_CURRENCY: 'CLP',
  
  BILLING_CYCLES: {
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    YEARLY: 'yearly',
  },
  
  PAYMENT_METHODS: {
    CREDIT_CARD: 'credit_card',
    DEBIT_CARD: 'debit_card',
    BANK_TRANSFER: 'bank_transfer',
    PAYPAL: 'paypal',
    WEBPAY: 'webpay',
  },
  
  INVOICE_STATUS: {
    DRAFT: 'draft',
    PENDING: 'pending',
    PAID: 'paid',
    OVERDUE: 'overdue',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
  },
  
  TAX_RATES: {
    CL_IVA: 0.19, // IVA Chile 19%
    US_SALES_TAX: 0.08, // Promedio Sales Tax USA
    EU_VAT: 0.21, // Promedio VAT Europa
  },
} as const;

/**
 * Configuración de integración
 */
export const BUSINESS_INTEGRATIONS = {
  TYPES: {
    WHATSAPP: 'whatsapp',
    EMAIL: 'email',
    SMS: 'sms',
    WEBHOOK: 'webhook',
    API: 'api',
    CALENDAR: 'calendar',
    CRM: 'crm',
    POS: 'pos',
  },
  
  STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    ERROR: 'error',
    PENDING: 'pending',
  },
  
  WEBHOOK_EVENTS: {
    CUSTOMER_JOINED: 'customer.joined',
    CUSTOMER_CALLED: 'customer.called',
    CUSTOMER_SERVED: 'customer.served',
    CUSTOMER_ABANDONED: 'customer.abandoned',
    QUEUE_OPENED: 'queue.opened',
    QUEUE_CLOSED: 'queue.closed',
    QUEUE_PAUSED: 'queue.paused',
    QUEUE_RESUMED: 'queue.resumed',
  },
} as const;

/**
 * Configuración de seguridad
 */
export const BUSINESS_SECURITY = {
  PASSWORD_POLICY: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true,
    SPECIAL_CHARS: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  },
  
  SESSION_CONFIG: {
    MAX_CONCURRENT_SESSIONS: 5,
    SESSION_TIMEOUT_MINUTES: 480, // 8 horas
    REMEMBER_ME_DAYS: 30,
    FORCE_LOGOUT_ON_PASSWORD_CHANGE: true,
  },
  
  TWO_FACTOR_AUTH: {
    ENABLED_BY_DEFAULT: false,
    BACKUP_CODES_COUNT: 10,
    TOTP_WINDOW: 1,
    TOTP_PERIOD: 30,
  },
  
  API_SECURITY: {
    RATE_LIMIT_REQUESTS_PER_MINUTE: 1000,
    API_KEY_LENGTH: 32,
    WEBHOOK_SECRET_LENGTH: 64,
    MAX_FAILED_ATTEMPTS: 5,
    LOCKOUT_DURATION_MINUTES: 15,
  },
} as const;

/**
 * Configuración de reportes
 */
export const BUSINESS_REPORTS = {
  TYPES: {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
    QUARTERLY: 'quarterly',
    YEARLY: 'yearly',
    CUSTOM: 'custom',
  },
  
  FORMATS: {
    PDF: 'pdf',
    EXCEL: 'excel',
    CSV: 'csv',
    JSON: 'json',
  },
  
  METRICS: {
    TOTAL_CUSTOMERS: 'total_customers',
    AVERAGE_WAIT_TIME: 'average_wait_time',
    PEAK_HOURS: 'peak_hours',
    ABANDONMENT_RATE: 'abandonment_rate',
    SERVICE_TIME: 'service_time',
    CUSTOMER_SATISFACTION: 'customer_satisfaction',
    QUEUE_EFFICIENCY: 'queue_efficiency',
    STAFF_UTILIZATION: 'staff_utilization',
  },
  
  DELIVERY_METHODS: {
    EMAIL: 'email',
    DOWNLOAD: 'download',
    WEBHOOK: 'webhook',
  },
} as const;

/**
 * Configuración de personalización
 */
export const BUSINESS_CUSTOMIZATION = {
  THEMES: {
    DEFAULT: 'default',
    DARK: 'dark',
    LIGHT: 'light',
    CORPORATE: 'corporate',
    MODERN: 'modern',
    CLASSIC: 'classic',
  },
  
  COLORS: {
    PRIMARY: '#3B82F6',
    SECONDARY: '#64748B',
    SUCCESS: '#10B981',
    WARNING: '#F59E0B',
    ERROR: '#EF4444',
    INFO: '#06B6D4',
  },
  
  LOGO: {
    MAX_SIZE_MB: 5,
    ALLOWED_FORMATS: ['png', 'jpg', 'jpeg', 'svg'],
    RECOMMENDED_SIZE: '200x200',
  },
  
  BRANDING: {
    SHOW_POWERED_BY: true,
    CUSTOM_DOMAIN_ENABLED: false,
    WHITE_LABEL_ENABLED: false,
  },
} as const;

/**
 * Configuración de backup y recuperación
 */
export const BUSINESS_BACKUP = {
  FREQUENCY: {
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
  },
  
  RETENTION: {
    DAILY_BACKUPS_DAYS: 7,
    WEEKLY_BACKUPS_WEEKS: 4,
    MONTHLY_BACKUPS_MONTHS: 12,
  },
  
  TYPES: {
    FULL: 'full',
    INCREMENTAL: 'incremental',
    DIFFERENTIAL: 'differential',
  },
  
  STORAGE: {
    LOCAL: 'local',
    CLOUD: 'cloud',
    HYBRID: 'hybrid',
  },
} as const;

/**
 * Configuración de compliance y regulaciones
 */
export const BUSINESS_COMPLIANCE = {
  REGULATIONS: {
    GDPR: 'gdpr',        // Europa
    CCPA: 'ccpa',        // California
    LGPD: 'lgpd',        // Brasil
    PIPEDA: 'pipeda',    // Canadá
    LEY_19628: 'ley_19628', // Chile
  },
  
  DATA_RETENTION: {
    CUSTOMER_DATA_DAYS: 2555, // 7 años
    TRANSACTION_DATA_DAYS: 2555, // 7 años
    LOG_DATA_DAYS: 90,
    BACKUP_DATA_DAYS: 365,
  },
  
  PRIVACY_SETTINGS: {
    ANONYMIZE_DATA_AFTER_DAYS: 365,
    ALLOW_DATA_EXPORT: true,
    ALLOW_DATA_DELETION: true,
    REQUIRE_CONSENT: true,
  },
} as const;

/**
 * Configuración de monitoreo y alertas
 */
export const BUSINESS_MONITORING = {
  HEALTH_CHECKS: {
    INTERVAL_SECONDS: 60,
    TIMEOUT_SECONDS: 30,
    FAILURE_THRESHOLD: 3,
    SUCCESS_THRESHOLD: 2,
  },
  
  ALERTS: {
    SYSTEM_DOWN: 'system_down',
    HIGH_CPU_USAGE: 'high_cpu_usage',
    HIGH_MEMORY_USAGE: 'high_memory_usage',
    DISK_SPACE_LOW: 'disk_space_low',
    DATABASE_CONNECTION_FAILED: 'database_connection_failed',
    API_RATE_LIMIT_EXCEEDED: 'api_rate_limit_exceeded',
  },
  
  THRESHOLDS: {
    CPU_USAGE_PERCENT: 80,
    MEMORY_USAGE_PERCENT: 85,
    DISK_USAGE_PERCENT: 90,
    RESPONSE_TIME_MS: 5000,
    ERROR_RATE_PERCENT: 5,
  },
} as const;

/**
 * Mensajes de estado para UI
 */
export const BUSINESS_STATUS_MESSAGES = {
  [BUSINESS_STATUS.ACTIVE]: 'Activo',
  [BUSINESS_STATUS.INACTIVE]: 'Inactivo',
  [BUSINESS_STATUS.SUSPENDED]: 'Suspendido',
  [BUSINESS_STATUS.PENDING_VERIFICATION]: 'Pendiente de verificación',
  [BUSINESS_STATUS.TRIAL]: 'Período de prueba',
} as const;

/**
 * Configuración de límites generales
 */
export const BUSINESS_LIMITS = {
  NAME_MAX_LENGTH: 100,
  DESCRIPTION_MAX_LENGTH: 500,
  ADDRESS_MAX_LENGTH: 200,
  PHONE_MAX_LENGTH: 20,
  EMAIL_MAX_LENGTH: 100,
  WEBSITE_MAX_LENGTH: 200,
  
  MAX_LOCATIONS: 50,
  MAX_DEPARTMENTS: 20,
  MAX_CUSTOM_FIELDS: 10,
  
  FILE_UPLOAD_MAX_SIZE_MB: 10,
  BULK_OPERATION_MAX_ITEMS: 1000,
} as const;

/**
 * Configuración de localización
 */
export const BUSINESS_LOCALIZATION = {
  SUPPORTED_LANGUAGES: {
    ES: 'es',
    EN: 'en',
    PT: 'pt',
    FR: 'fr',
  },
  
  DEFAULT_LANGUAGE: 'es',
  
  SUPPORTED_COUNTRIES: {
    CL: 'Chile',
    AR: 'Argentina',
    PE: 'Perú',
    CO: 'Colombia',
    MX: 'México',
    US: 'Estados Unidos',
    BR: 'Brasil',
  },
  
  DEFAULT_COUNTRY: 'CL',
  
  DATE_FORMATS: {
    SHORT: 'DD/MM/YYYY',
    LONG: 'dddd, DD [de] MMMM [de] YYYY',
    TIME: 'HH:mm',
    DATETIME: 'DD/MM/YYYY HH:mm',
  },
} as const;

/**
 * Configuración de desarrollo
 */
export const BUSINESS_DEV_CONFIG = {
  DEMO_MODE: {
    ENABLED: false,
    DEMO_DATA_RESET_HOURS: 24,
    MAX_DEMO_CUSTOMERS: 100,
  },
  
  FEATURE_FLAGS: {
    WHATSAPP_INTEGRATION: true,
    ADVANCED_ANALYTICS: true,
    MULTI_LOCATION: true,
    API_ACCESS: true,
    CUSTOM_BRANDING: false,
    WHITE_LABEL: false,
  },
  
  DEBUG: {
    LOG_LEVEL: 'info',
    ENABLE_QUERY_LOGGING: false,
    ENABLE_PERFORMANCE_MONITORING: true,
  },
} as const;
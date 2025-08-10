// src/shared/constants/user.constants.ts
// Constantes relacionadas con usuarios y negocios

/**
 * Roles de usuario
 */
export const USER_ROLES = {
  SUPER_ADMIN: 'super_admin',
  BUSINESS_OWNER: 'business_owner',
  ADMIN: 'admin',
  MANAGER: 'manager',
  OPERATOR: 'operator',
  VIEWER: 'viewer',
} as const;

/**
 * Estados de usuario
 */
export const USER_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  SUSPENDED: 'suspended',
  PENDING_VERIFICATION: 'pending_verification',
} as const;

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
 * Planes de suscripción
 */
export const SUBSCRIPTION_PLANS = {
  FREE: 'free',
  BASIC: 'basic',
  PROFESSIONAL: 'professional',
  ENTERPRISE: 'enterprise',
  CUSTOM: 'custom',
} as const;

/**
 * Estados de suscripción
 */
export const SUBSCRIPTION_STATUS = {
  ACTIVE: 'active',
  CANCELLED: 'cancelled',
  PAST_DUE: 'past_due',
  UNPAID: 'unpaid',
  TRIALING: 'trialing',
} as const;

/**
 * Permisos del sistema
 */
export const PERMISSIONS = {
  // Gestión de usuarios
  USERS_VIEW: 'users:view',
  USERS_CREATE: 'users:create',
  USERS_UPDATE: 'users:update',
  USERS_DELETE: 'users:delete',
  USERS_INVITE: 'users:invite',
  
  // Gestión de colas
  QUEUES_VIEW: 'queues:view',
  QUEUES_CREATE: 'queues:create',
  QUEUES_UPDATE: 'queues:update',
  QUEUES_DELETE: 'queues:delete',
  QUEUES_MANAGE: 'queues:manage',
  
  // Gestión de clientes
  CUSTOMERS_VIEW: 'customers:view',
  CUSTOMERS_CREATE: 'customers:create',
  CUSTOMERS_UPDATE: 'customers:update',
  CUSTOMERS_DELETE: 'customers:delete',
  CUSTOMERS_CALL: 'customers:call',
  CUSTOMERS_COMPLETE: 'customers:complete',
  
  // Configuración del negocio
  BUSINESS_VIEW: 'business:view',
  BUSINESS_UPDATE: 'business:update',
  BUSINESS_SETTINGS: 'business:settings',
  BUSINESS_BILLING: 'business:billing',
  
  // WhatsApp
  WHATSAPP_VIEW: 'whatsapp:view',
  WHATSAPP_SEND: 'whatsapp:send',
  WHATSAPP_CONFIG: 'whatsapp:config',
  
  // Reportes y analytics
  REPORTS_VIEW: 'reports:view',
  REPORTS_EXPORT: 'reports:export',
  ANALYTICS_VIEW: 'analytics:view',
  
  // Administración del sistema
  SYSTEM_ADMIN: 'system:admin',
  SYSTEM_LOGS: 'system:logs',
  SYSTEM_METRICS: 'system:metrics',
} as const;

/**
 * Permisos por rol
 */
export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: Object.values(PERMISSIONS),
  
  [USER_ROLES.BUSINESS_OWNER]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_DELETE,
    PERMISSIONS.USERS_INVITE,
    PERMISSIONS.QUEUES_VIEW,
    PERMISSIONS.QUEUES_CREATE,
    PERMISSIONS.QUEUES_UPDATE,
    PERMISSIONS.QUEUES_DELETE,
    PERMISSIONS.QUEUES_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_UPDATE,
    PERMISSIONS.CUSTOMERS_DELETE,
    PERMISSIONS.CUSTOMERS_CALL,
    PERMISSIONS.CUSTOMERS_COMPLETE,
    PERMISSIONS.BUSINESS_VIEW,
    PERMISSIONS.BUSINESS_UPDATE,
    PERMISSIONS.BUSINESS_SETTINGS,
    PERMISSIONS.BUSINESS_BILLING,
    PERMISSIONS.WHATSAPP_VIEW,
    PERMISSIONS.WHATSAPP_SEND,
    PERMISSIONS.WHATSAPP_CONFIG,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  
  [USER_ROLES.ADMIN]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_CREATE,
    PERMISSIONS.USERS_UPDATE,
    PERMISSIONS.USERS_INVITE,
    PERMISSIONS.QUEUES_VIEW,
    PERMISSIONS.QUEUES_CREATE,
    PERMISSIONS.QUEUES_UPDATE,
    PERMISSIONS.QUEUES_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_UPDATE,
    PERMISSIONS.CUSTOMERS_DELETE,
    PERMISSIONS.CUSTOMERS_CALL,
    PERMISSIONS.CUSTOMERS_COMPLETE,
    PERMISSIONS.BUSINESS_VIEW,
    PERMISSIONS.WHATSAPP_VIEW,
    PERMISSIONS.WHATSAPP_SEND,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  
  [USER_ROLES.MANAGER]: [
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.QUEUES_VIEW,
    PERMISSIONS.QUEUES_UPDATE,
    PERMISSIONS.QUEUES_MANAGE,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_UPDATE,
    PERMISSIONS.CUSTOMERS_CALL,
    PERMISSIONS.CUSTOMERS_COMPLETE,
    PERMISSIONS.BUSINESS_VIEW,
    PERMISSIONS.WHATSAPP_VIEW,
    PERMISSIONS.WHATSAPP_SEND,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.ANALYTICS_VIEW,
  ],
  
  [USER_ROLES.OPERATOR]: [
    PERMISSIONS.QUEUES_VIEW,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.CUSTOMERS_CREATE,
    PERMISSIONS.CUSTOMERS_UPDATE,
    PERMISSIONS.CUSTOMERS_CALL,
    PERMISSIONS.CUSTOMERS_COMPLETE,
    PERMISSIONS.WHATSAPP_VIEW,
    PERMISSIONS.WHATSAPP_SEND,
  ],
  
  [USER_ROLES.VIEWER]: [
    PERMISSIONS.QUEUES_VIEW,
    PERMISSIONS.CUSTOMERS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
  ],
} as const;

/**
 * Límites por plan de suscripción
 */
export const PLAN_LIMITS = {
  [SUBSCRIPTION_PLANS.FREE]: {
    maxQueues: 1,
    maxCustomersPerQueue: 50,
    maxUsers: 2,
    storageGB: 0.5,
    whatsappIntegration: false,
    analytics: false,
    customBranding: false,
    apiAccess: false,
    prioritySupport: false,
  },
  
  [SUBSCRIPTION_PLANS.BASIC]: {
    maxQueues: 3,
    maxCustomersPerQueue: 200,
    maxUsers: 5,
    storageGB: 2,
    whatsappIntegration: true,
    analytics: true,
    customBranding: false,
    apiAccess: false,
    prioritySupport: false,
  },
  
  [SUBSCRIPTION_PLANS.PROFESSIONAL]: {
    maxQueues: 10,
    maxCustomersPerQueue: 500,
    maxUsers: 15,
    storageGB: 10,
    whatsappIntegration: true,
    analytics: true,
    customBranding: true,
    apiAccess: true,
    prioritySupport: true,
  },
  
  [SUBSCRIPTION_PLANS.ENTERPRISE]: {
    maxQueues: -1, // Ilimitado
    maxCustomersPerQueue: -1, // Ilimitado
    maxUsers: -1, // Ilimitado
    storageGB: 100,
    whatsappIntegration: true,
    analytics: true,
    customBranding: true,
    apiAccess: true,
    prioritySupport: true,
  },
} as const;

/**
 * Configuración de autenticación
 */
export const AUTH_CONFIG = {
  TOKEN_EXPIRY: {
    ACCESS_TOKEN: 15 * 60, // 15 minutos
    REFRESH_TOKEN: 7 * 24 * 60 * 60, // 7 días
    RESET_TOKEN: 60 * 60, // 1 hora
    VERIFICATION_TOKEN: 24 * 60 * 60, // 24 horas
  },
  
  PASSWORD_REQUIREMENTS: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SYMBOLS: false,
  },
  
  TWO_FACTOR: {
    CODE_LENGTH: 6,
    CODE_EXPIRY: 5 * 60, // 5 minutos
    BACKUP_CODES_COUNT: 10,
    BACKUP_CODE_LENGTH: 8,
  },
  
  SESSION: {
    MAX_CONCURRENT_SESSIONS: 5,
    INACTIVITY_TIMEOUT: 30 * 60, // 30 minutos
    REMEMBER_ME_DURATION: 30 * 24 * 60 * 60, // 30 días
  },
} as const;

/**
 * Configuración de perfil de usuario
 */
export const PROFILE_CONFIG = {
  AVATAR: {
    MAX_SIZE: 2 * 1024 * 1024, // 2MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    DIMENSIONS: {
      MIN_WIDTH: 100,
      MIN_HEIGHT: 100,
      MAX_WIDTH: 1000,
      MAX_HEIGHT: 1000,
    },
  },
  
  BIO: {
    MAX_LENGTH: 500,
  },
  
  TIMEZONES: [
    'America/Santiago',
    'America/New_York',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Madrid',
    'Asia/Tokyo',
    'Australia/Sydney',
  ],
  
  LANGUAGES: [
    { code: 'es', name: 'Español' },
    { code: 'en', name: 'English' },
    { code: 'pt', name: 'Português' },
  ],
  
  DATE_FORMATS: [
    'DD/MM/YYYY',
    'MM/DD/YYYY',
    'YYYY-MM-DD',
  ],
  
  TIME_FORMATS: [
    '12h',
    '24h',
  ],
} as const;

/**
 * Configuración de notificaciones
 */
export const NOTIFICATION_PREFERENCES = {
  CHANNELS: {
    EMAIL: 'email',
    PUSH: 'push',
    SMS: 'sms',
    DESKTOP: 'desktop',
  },
  
  TYPES: {
    QUEUE_UPDATES: 'queue_updates',
    CUSTOMER_NOTIFICATIONS: 'customer_notifications',
    SYSTEM_ALERTS: 'system_alerts',
    MARKETING: 'marketing',
    SECURITY: 'security',
  },
  
  FREQUENCY: {
    IMMEDIATE: 'immediate',
    HOURLY: 'hourly',
    DAILY: 'daily',
    WEEKLY: 'weekly',
    NEVER: 'never',
  },
} as const;

/**
 * Configuración de invitaciones
 */
export const INVITATION_CONFIG = {
  STATUS: {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled',
  },
  
  EXPIRY_DAYS: 7,
  MAX_PENDING_INVITATIONS: 10,
  RESEND_COOLDOWN: 60 * 60, // 1 hora
} as const;

/**
 * Configuración de actividad y logs
 */
export const ACTIVITY_CONFIG = {
  ACTIONS: {
    LOGIN: 'login',
    LOGOUT: 'logout',
    PASSWORD_CHANGE: 'password_change',
    PROFILE_UPDATE: 'profile_update',
    QUEUE_CREATE: 'queue_create',
    QUEUE_UPDATE: 'queue_update',
    QUEUE_DELETE: 'queue_delete',
    CUSTOMER_CREATE: 'customer_create',
    CUSTOMER_UPDATE: 'customer_update',
    CUSTOMER_DELETE: 'customer_delete',
    SETTINGS_UPDATE: 'settings_update',
  },
  
  RETENTION_DAYS: 90,
  MAX_ENTRIES_PER_USER: 1000,
} as const;

/**
 * Configuración de preferencias de usuario
 */
export const USER_PREFERENCES = {
  DASHBOARD: {
    LAYOUTS: {
      GRID: 'grid',
      LIST: 'list',
    },
    
    WIDGETS: [
      'queue_overview',
      'recent_customers',
      'daily_stats',
      'notifications',
      'quick_actions',
    ],
    
    REFRESH_INTERVALS: {
      FAST: 5,     // 5 segundos
      NORMAL: 30,  // 30 segundos
      SLOW: 60,    // 1 minuto
      MANUAL: 0,   // Solo manual
    },
  },
  
  QUEUES: {
    VIEWS: {
      TABLE: 'table',
      CARDS: 'cards',
      TIMELINE: 'timeline',
    },
    
    SORT_OPTIONS: [
      'position',
      'joinedAt',
      'priority',
      'estimatedTime',
    ],
  },
  
  ACCESSIBILITY: {
    HIGH_CONTRAST: false,
    LARGE_TEXT: false,
    REDUCE_MOTION: false,
    SCREEN_READER: false,
  },
} as const;

/**
 * Configuración de temas
 */
export const THEME_CONFIG = {
  THEMES: {
    LIGHT: 'light',
    DARK: 'dark',
    AUTO: 'auto',
  },
  
  PRIMARY_COLORS: [
    '#3B82F6', // Blue
    '#10B981', // Green
    '#F59E0B', // Yellow
    '#EF4444', // Red
    '#8B5CF6', // Purple
    '#EC4899', // Pink
  ],
} as const;

/**
 * Mensajes de estado para UI
 */
export const STATUS_MESSAGES = {
  USER_STATUS: {
    [USER_STATUS.ACTIVE]: 'Activo',
    [USER_STATUS.INACTIVE]: 'Inactivo',
    [USER_STATUS.SUSPENDED]: 'Suspendido',
    [USER_STATUS.PENDING_VERIFICATION]: 'Pendiente de verificación',
  },
  
  BUSINESS_STATUS: {
    [BUSINESS_STATUS.ACTIVE]: 'Activo',
    [BUSINESS_STATUS.INACTIVE]: 'Inactivo',
    [BUSINESS_STATUS.SUSPENDED]: 'Suspendido',
    [BUSINESS_STATUS.PENDING_VERIFICATION]: 'Pendiente de verificación',
    [BUSINESS_STATUS.TRIAL]: 'En período de prueba',
  },
  
  SUBSCRIPTION_STATUS: {
    [SUBSCRIPTION_STATUS.ACTIVE]: 'Activa',
    [SUBSCRIPTION_STATUS.CANCELLED]: 'Cancelada',
    [SUBSCRIPTION_STATUS.PAST_DUE]: 'Vencida',
    [SUBSCRIPTION_STATUS.UNPAID]: 'Sin pagar',
    [SUBSCRIPTION_STATUS.TRIALING]: 'En prueba',
  },
  
  USER_ROLES: {
    [USER_ROLES.SUPER_ADMIN]: 'Super Administrador',
    [USER_ROLES.BUSINESS_OWNER]: 'Propietario',
    [USER_ROLES.ADMIN]: 'Administrador',
    [USER_ROLES.MANAGER]: 'Gerente',
    [USER_ROLES.OPERATOR]: 'Operador',
    [USER_ROLES.VIEWER]: 'Visualizador',
  },
} as const;

/**
 * Configuración de facturación
 */
export const BILLING_CONFIG = {
  CURRENCIES: [
    { code: 'CLP', symbol: '$', name: 'Peso Chileno' },
    { code: 'USD', symbol: '$', name: 'Dólar Americano' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
  ],
  
  INTERVALS: {
    MONTHLY: 'monthly',
    YEARLY: 'yearly',
  },
  
  PAYMENT_METHODS: {
    CREDIT_CARD: 'credit_card',
    DEBIT_CARD: 'debit_card',
    BANK_TRANSFER: 'bank_transfer',
    PAYPAL: 'paypal',
  },
  
  INVOICE_STATUS: {
    DRAFT: 'draft',
    SENT: 'sent',
    PAID: 'paid',
    OVERDUE: 'overdue',
    CANCELLED: 'cancelled',
  },
} as const;

/**
 * Configuración de industrias
 */
export const BUSINESS_INDUSTRIES = [
  'Salud y Medicina',
  'Banca y Finanzas',
  'Gobierno',
  'Educación',
  'Retail y Comercio',
  'Restaurantes y Alimentación',
  'Belleza y Estética',
  'Automotriz',
  'Tecnología',
  'Legal',
  'Inmobiliario',
  'Seguros',
  'Telecomunicaciones',
  'Turismo y Hospitalidad',
  'Deportes y Fitness',
  'Entretenimiento',
  'Otro',
] as const;

/**
 * Tamaños de empresa
 */
export const BUSINESS_SIZES = [
  { value: '1-10', label: '1-10 empleados' },
  { value: '11-50', label: '11-50 empleados' },
  { value: '51-200', label: '51-200 empleados' },
  { value: '201-500', label: '201-500 empleados' },
  { value: '500+', label: 'Más de 500 empleados' },
] as const;
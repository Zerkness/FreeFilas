/**
 * Constantes de la aplicación
 */

// URLs y endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    RESEND_VERIFICATION: '/auth/resend-verification'
  },
  BUSINESS: {
    LIST: '/businesses',
    CREATE: '/businesses',
    UPDATE: '/businesses',
    DELETE: '/businesses',
    SETTINGS: '/businesses/settings'
  },
  QUEUE: {
    LIST: '/queues',
    CREATE: '/queues',
    UPDATE: '/queues',
    DELETE: '/queues',
    JOIN: '/queues/join',
    LEAVE: '/queues/leave',
    STATUS: '/queues/status'
  },
  ANALYTICS: {
    DASHBOARD: '/analytics/dashboard',
    REPORTS: '/analytics/reports',
    METRICS: '/analytics/metrics'
  }
} as const

// Roles de usuario
export const USER_ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  EMPLOYEE: 'employee',
  CUSTOMER: 'customer'
} as const

// Permisos
export const PERMISSIONS = {
  // Gestión de negocios
  MANAGE_BUSINESS: 'manage_business',
  VIEW_BUSINESS: 'view_business',
  
  // Gestión de colas
  MANAGE_QUEUES: 'manage_queues',
  VIEW_QUEUES: 'view_queues',
  JOIN_QUEUE: 'join_queue',
  
  // Gestión de usuarios
  MANAGE_USERS: 'manage_users',
  VIEW_USERS: 'view_users',
  
  // Analytics
  VIEW_ANALYTICS: 'view_analytics',
  EXPORT_REPORTS: 'export_reports',
  
  // Configuraciones
  MANAGE_SETTINGS: 'manage_settings'
} as const

// Estados de cola
export const QUEUE_STATUS = {
  WAITING: 'waiting',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show'
} as const

// Prioridades
export const PRIORITY_LEVELS = {
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent'
} as const

// Tipos de notificación
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
} as const

// Categorías de negocio
export const BUSINESS_CATEGORIES = [
  'restaurant',
  'healthcare',
  'retail',
  'government',
  'banking',
  'education',
  'entertainment',
  'automotive',
  'beauty',
  'fitness',
  'other'
] as const

// Días de la semana
export const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
] as const

// Configuraciones de paginación
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  MAX_PAGE_SIZE: 100
} as const

// Configuraciones de validación
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: true
  },
  EMAIL: {
    MAX_LENGTH: 254
  },
  PHONE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 15
  },
  BUSINESS_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100
  },
  QUEUE_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50
  }
} as const

// Configuraciones de archivos
export const FILE_UPLOAD = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: {
    IMAGES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    DOCUMENTS: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  }
} as const

// Configuraciones de tiempo
export const TIME_CONFIG = {
  REFRESH_INTERVAL: 30000, // 30 segundos
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 horas
  NOTIFICATION_DURATION: 5000, // 5 segundos
  DEBOUNCE_DELAY: 300, // 300ms
  POLLING_INTERVAL: 5000 // 5 segundos
} as const

// Configuraciones de UI
export const UI_CONFIG = {
  SIDEBAR_WIDTH: 280,
  HEADER_HEIGHT: 64,
  MOBILE_BREAKPOINT: 768,
  TABLET_BREAKPOINT: 1024,
  DESKTOP_BREAKPOINT: 1200
} as const

// Colores del tema
export const THEME_COLORS = {
  PRIMARY: '#1890ff',
  SUCCESS: '#52c41a',
  WARNING: '#faad14',
  ERROR: '#ff4d4f',
  INFO: '#1890ff',
  TEXT_PRIMARY: '#262626',
  TEXT_SECONDARY: '#8c8c8c',
  BACKGROUND: '#f5f5f5',
  BORDER: '#d9d9d9'
} as const

// Configuraciones de localStorage
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'freefilas-auth-token',
  REFRESH_TOKEN: 'freefilas-refresh-token',
  USER_DATA: 'freefilas-auth-user',
  THEME: 'freefilas-theme',
  LANGUAGE: 'freefilas-language',
  SIDEBAR_COLLAPSED: 'freefilas-sidebar-collapsed',
  RECENT_SEARCHES: 'freefilas-recent-searches'
} as const

// Configuraciones de WebSocket
export const WEBSOCKET_CONFIG = {
  RECONNECT_INTERVAL: 5000,
  MAX_RECONNECT_ATTEMPTS: 5,
  HEARTBEAT_INTERVAL: 30000
} as const

// Eventos de WebSocket
export const WEBSOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  QUEUE_UPDATE: 'queue_update',
  NOTIFICATION: 'notification',
  USER_JOINED: 'user_joined',
  USER_LEFT: 'user_left',
  STATUS_CHANGE: 'status_change'
} as const

// Configuraciones de analytics
export const ANALYTICS_CONFIG = {
  CHART_COLORS: [
    '#1890ff',
    '#52c41a',
    '#faad14',
    '#ff4d4f',
    '#722ed1',
    '#fa8c16',
    '#13c2c2',
    '#eb2f96'
  ],
  DATE_RANGES: {
    TODAY: 'today',
    YESTERDAY: 'yesterday',
    LAST_7_DAYS: 'last_7_days',
    LAST_30_DAYS: 'last_30_days',
    THIS_MONTH: 'this_month',
    LAST_MONTH: 'last_month',
    CUSTOM: 'custom'
  }
} as const

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Error de conexión. Verifica tu conexión a internet.',
  UNAUTHORIZED: 'No autorizado. Por favor, inicia sesión nuevamente.',
  FORBIDDEN: 'No tienes permisos para realizar esta acción.',
  NOT_FOUND: 'Recurso no encontrado.',
  SERVER_ERROR: 'Error interno del servidor. Intenta nuevamente más tarde.',
  VALIDATION_ERROR: 'Datos de entrada inválidos.',
  TIMEOUT_ERROR: 'La petición ha expirado. Intenta nuevamente.',
  UNKNOWN_ERROR: 'Error inesperado. Intenta nuevamente.'
} as const

// Mensajes de éxito
export const SUCCESS_MESSAGES = {
  LOGIN: 'Inicio de sesión exitoso',
  LOGOUT: 'Sesión cerrada correctamente',
  REGISTER: 'Registro exitoso',
  UPDATE_PROFILE: 'Perfil actualizado correctamente',
  PASSWORD_CHANGED: 'Contraseña cambiada correctamente',
  EMAIL_VERIFIED: 'Email verificado correctamente',
  BUSINESS_CREATED: 'Negocio creado correctamente',
  BUSINESS_UPDATED: 'Negocio actualizado correctamente',
  QUEUE_JOINED: 'Te has unido a la cola correctamente',
  QUEUE_LEFT: 'Has salido de la cola correctamente'
} as const

// Configuraciones de formato
export const FORMAT_CONFIG = {
  DATE_FORMAT: 'DD/MM/YYYY',
  TIME_FORMAT: 'HH:mm',
  DATETIME_FORMAT: 'DD/MM/YYYY HH:mm',
  CURRENCY: 'USD',
  LOCALE: 'es-ES'
} as const

// Configuraciones de exportación
export const EXPORT_CONFIG = {
  FORMATS: ['pdf', 'excel', 'csv'],
  MAX_RECORDS: 10000,
  FILENAME_PREFIX: 'freefilas_export'
} as const

// Configuraciones de búsqueda
export const SEARCH_CONFIG = {
  MIN_QUERY_LENGTH: 2,
  MAX_RESULTS: 50,
  DEBOUNCE_DELAY: 300,
  HIGHLIGHT_CLASS: 'search-highlight'
} as const

// Tipos de datos para TypeScript
export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES]
export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS]
export type QueueStatus = typeof QUEUE_STATUS[keyof typeof QUEUE_STATUS]
export type PriorityLevel = typeof PRIORITY_LEVELS[keyof typeof PRIORITY_LEVELS]
export type NotificationType = typeof NOTIFICATION_TYPES[keyof typeof NOTIFICATION_TYPES]
export type BusinessCategory = typeof BUSINESS_CATEGORIES[number]
export type DayOfWeek = typeof DAYS_OF_WEEK[number]
export type WebSocketEvent = typeof WEBSOCKET_EVENTS[keyof typeof WEBSOCKET_EVENTS]
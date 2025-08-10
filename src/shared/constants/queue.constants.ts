// src/shared/constants/queue.constants.ts
// Constantes relacionadas con colas y clientes

/**
 * Estados de cola
 */
export const QUEUE_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  CLOSED: 'closed',
  MAINTENANCE: 'maintenance',
} as const;

/**
 * Estados de cliente
 */
export const CUSTOMER_STATUS = {
  WAITING: 'waiting',
  CALLED: 'called',
  BEING_SERVED: 'being_served',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  NO_SHOW: 'no_show',
} as const;

/**
 * Prioridades de cliente
 */
export const CUSTOMER_PRIORITY = {
  LOW: 'low',
  NORMAL: 'normal',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

/**
 * Configuración por defecto de colas
 */
export const DEFAULT_QUEUE_SETTINGS = {
  MAX_CAPACITY: 100,
  ESTIMATED_SERVICE_TIME: 15, // minutos
  ALLOW_JOIN_WHEN_CLOSED: false,
  REQUIRE_PHONE: true,
  REQUIRE_EMAIL: false,
  AUTO_ADVANCE: false,
  NOTIFY_BEFORE_CALL: 5, // minutos
  MAX_WAIT_TIME: 120, // minutos
  ALLOW_PRIORITY: false,
  ALLOW_RESERVATIONS: false,
} as const;

/**
 * Límites de configuración
 */
export const QUEUE_LIMITS = {
  MIN_CAPACITY: 1,
  MAX_CAPACITY: 1000,
  MIN_SERVICE_TIME: 1, // minutos
  MAX_SERVICE_TIME: 480, // 8 horas
  MIN_WAIT_TIME: 5, // minutos
  MAX_WAIT_TIME: 1440, // 24 horas
  MIN_NOTIFY_TIME: 1, // minutos
  MAX_NOTIFY_TIME: 60, // minutos
  MAX_QUEUE_NAME_LENGTH: 100,
  MAX_QUEUE_DESCRIPTION_LENGTH: 500,
  MAX_CUSTOMER_NAME_LENGTH: 100,
  MAX_CUSTOMER_NOTES_LENGTH: 1000,
} as const;

/**
 * Colores predefinidos para colas
 */
export const QUEUE_COLORS = {
  BLUE: '#3B82F6',
  GREEN: '#10B981',
  YELLOW: '#F59E0B',
  RED: '#EF4444',
  PURPLE: '#8B5CF6',
  PINK: '#EC4899',
  INDIGO: '#6366F1',
  TEAL: '#14B8A6',
  ORANGE: '#F97316',
  GRAY: '#6B7280',
} as const;

/**
 * Iconos predefinidos para colas
 */
export const QUEUE_ICONS = {
  GENERAL: 'users',
  MEDICAL: 'heart',
  BANK: 'building-bank',
  RESTAURANT: 'utensils',
  RETAIL: 'shopping-bag',
  GOVERNMENT: 'building-office',
  EDUCATION: 'academic-cap',
  TECH: 'computer-desktop',
  AUTOMOTIVE: 'truck',
  BEAUTY: 'sparkles',
  FITNESS: 'fire',
  LEGAL: 'scale',
} as const;

/**
 * Intervalos de actualización (en milisegundos)
 */
export const UPDATE_INTERVALS = {
  QUEUE_STATUS: 5000,     // 5 segundos
  CUSTOMER_POSITION: 10000, // 10 segundos
  METRICS: 30000,         // 30 segundos
  NOTIFICATIONS: 15000,   // 15 segundos
} as const;

/**
 * Configuración de notificaciones
 */
export const NOTIFICATION_SETTINGS = {
  TYPES: {
    SMS: 'sms',
    EMAIL: 'email',
    WHATSAPP: 'whatsapp',
    PUSH: 'push',
  },
  EVENTS: {
    CUSTOMER_JOINED: 'customer_joined',
    CUSTOMER_CALLED: 'customer_called',
    CUSTOMER_COMPLETED: 'customer_completed',
    QUEUE_FULL: 'queue_full',
    QUEUE_EMPTY: 'queue_empty',
    POSITION_UPDATED: 'position_updated',
    ESTIMATED_TIME_UPDATED: 'estimated_time_updated',
  },
  DEFAULT_TEMPLATES: {
    WELCOME: 'Bienvenido a la cola {queueName}. Tu posición es {position}.',
    POSITION_UPDATE: 'Tu nueva posición en {queueName} es {position}. Tiempo estimado: {estimatedTime} minutos.',
    CALL_NOTIFICATION: 'Es tu turno en {queueName}. Por favor dirígete al mostrador.',
    QUEUE_FULL: 'La cola {queueName} está llena. Intenta más tarde.',
    QUEUE_CLOSED: 'La cola {queueName} está cerrada.',
  },
} as const;

/**
 * Configuración de horarios de trabajo
 */
export const WORKING_HOURS = {
  DAYS: {
    MONDAY: 'monday',
    TUESDAY: 'tuesday',
    WEDNESDAY: 'wednesday',
    THURSDAY: 'thursday',
    FRIDAY: 'friday',
    SATURDAY: 'saturday',
    SUNDAY: 'sunday',
  },
  DEFAULT_HOURS: {
    OPEN_TIME: '09:00',
    CLOSE_TIME: '18:00',
    IS_OPEN: true,
  },
  TIME_FORMAT: 'HH:mm',
} as const;

/**
 * Configuración de métricas
 */
export const METRICS_CONFIG = {
  CALCULATION_INTERVALS: {
    REAL_TIME: 'real_time',
    HOURLY: 'hourly',
    DAILY: 'daily',
    WEEKLY: 'weekly',
    MONTHLY: 'monthly',
  },
  KPI_THRESHOLDS: {
    EXCELLENT_WAIT_TIME: 5,    // minutos
    GOOD_WAIT_TIME: 15,        // minutos
    POOR_WAIT_TIME: 30,        // minutos
    EXCELLENT_COMPLETION_RATE: 95, // porcentaje
    GOOD_COMPLETION_RATE: 85,      // porcentaje
    POOR_COMPLETION_RATE: 70,      // porcentaje
  },
} as const;

/**
 * Configuración de reservas
 */
export const RESERVATION_CONFIG = {
  STATUS: {
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    CANCELLED: 'cancelled',
    COMPLETED: 'completed',
  },
  ADVANCE_BOOKING: {
    MIN_HOURS: 1,
    MAX_DAYS: 30,
  },
  DURATION: {
    MIN_MINUTES: 15,
    MAX_MINUTES: 240, // 4 horas
    DEFAULT_MINUTES: 30,
  },
} as const;

/**
 * Configuración de auto-avance
 */
export const AUTO_ADVANCE_CONFIG = {
  TRIGGERS: {
    TIME_BASED: 'time_based',
    MANUAL: 'manual',
    EXTERNAL: 'external',
  },
  DEFAULT_DELAY: 30, // segundos
  MAX_DELAY: 300,    // 5 minutos
} as const;

/**
 * Configuración de prioridades
 */
export const PRIORITY_CONFIG = {
  WEIGHTS: {
    [CUSTOMER_PRIORITY.LOW]: 0.5,
    [CUSTOMER_PRIORITY.NORMAL]: 1.0,
    [CUSTOMER_PRIORITY.HIGH]: 1.5,
    [CUSTOMER_PRIORITY.URGENT]: 2.0,
  },
  COLORS: {
    [CUSTOMER_PRIORITY.LOW]: '#10B981',    // Verde
    [CUSTOMER_PRIORITY.NORMAL]: '#3B82F6', // Azul
    [CUSTOMER_PRIORITY.HIGH]: '#F59E0B',   // Amarillo
    [CUSTOMER_PRIORITY.URGENT]: '#EF4444', // Rojo
  },
  ICONS: {
    [CUSTOMER_PRIORITY.LOW]: 'arrow-down',
    [CUSTOMER_PRIORITY.NORMAL]: 'minus',
    [CUSTOMER_PRIORITY.HIGH]: 'arrow-up',
    [CUSTOMER_PRIORITY.URGENT]: 'exclamation',
  },
} as const;

/**
 * Configuración de búsqueda y filtros
 */
export const SEARCH_CONFIG = {
  MIN_SEARCH_LENGTH: 2,
  MAX_SEARCH_LENGTH: 100,
  DEBOUNCE_DELAY: 300, // milisegundos
  MAX_RESULTS: 50,
} as const;

/**
 * Configuración de exportación
 */
export const EXPORT_CONFIG = {
  FORMATS: {
    CSV: 'csv',
    EXCEL: 'excel',
    PDF: 'pdf',
    JSON: 'json',
  },
  MAX_RECORDS: 10000,
  BATCH_SIZE: 1000,
} as const;

/**
 * Configuración de bulk operations
 */
export const BULK_OPERATIONS = {
  TYPES: {
    CALL_NEXT: 'call_next',
    COMPLETE_ALL: 'complete_all',
    CANCEL_ALL: 'cancel_all',
    MOVE_QUEUE: 'move_queue',
    UPDATE_PRIORITY: 'update_priority',
  },
  MAX_BATCH_SIZE: 100,
  CONFIRMATION_THRESHOLD: 10, // Requiere confirmación si afecta más de X clientes
} as const;

/**
 * Configuración de analytics
 */
export const ANALYTICS_CONFIG = {
  RETENTION_DAYS: {
    RAW_DATA: 90,
    HOURLY_AGGREGATES: 365,
    DAILY_AGGREGATES: 1095, // 3 años
    MONTHLY_AGGREGATES: -1, // Indefinido
  },
  CHART_TYPES: {
    LINE: 'line',
    BAR: 'bar',
    PIE: 'pie',
    AREA: 'area',
    SCATTER: 'scatter',
  },
  TIME_RANGES: {
    TODAY: 'today',
    YESTERDAY: 'yesterday',
    LAST_7_DAYS: 'last_7_days',
    LAST_30_DAYS: 'last_30_days',
    LAST_90_DAYS: 'last_90_days',
    LAST_YEAR: 'last_year',
    CUSTOM: 'custom',
  },
} as const;

/**
 * Configuración de integración
 */
export const INTEGRATION_CONFIG = {
  WEBHOOK_EVENTS: {
    QUEUE_CREATED: 'queue.created',
    QUEUE_UPDATED: 'queue.updated',
    QUEUE_DELETED: 'queue.deleted',
    CUSTOMER_JOINED: 'customer.joined',
    CUSTOMER_CALLED: 'customer.called',
    CUSTOMER_COMPLETED: 'customer.completed',
    CUSTOMER_CANCELLED: 'customer.cancelled',
  },
  RETRY_CONFIG: {
    MAX_ATTEMPTS: 5,
    INITIAL_DELAY: 1000,
    MAX_DELAY: 30000,
    BACKOFF_FACTOR: 2,
  },
} as const;

/**
 * Mensajes de estado para UI
 */
export const STATUS_MESSAGES = {
  QUEUE: {
    [QUEUE_STATUS.ACTIVE]: 'Cola activa',
    [QUEUE_STATUS.PAUSED]: 'Cola pausada',
    [QUEUE_STATUS.CLOSED]: 'Cola cerrada',
    [QUEUE_STATUS.MAINTENANCE]: 'En mantenimiento',
  },
  CUSTOMER: {
    [CUSTOMER_STATUS.WAITING]: 'Esperando',
    [CUSTOMER_STATUS.CALLED]: 'Llamado',
    [CUSTOMER_STATUS.BEING_SERVED]: 'Siendo atendido',
    [CUSTOMER_STATUS.COMPLETED]: 'Completado',
    [CUSTOMER_STATUS.CANCELLED]: 'Cancelado',
    [CUSTOMER_STATUS.NO_SHOW]: 'No se presentó',
  },
  PRIORITY: {
    [CUSTOMER_PRIORITY.LOW]: 'Baja',
    [CUSTOMER_PRIORITY.NORMAL]: 'Normal',
    [CUSTOMER_PRIORITY.HIGH]: 'Alta',
    [CUSTOMER_PRIORITY.URGENT]: 'Urgente',
  },
} as const;

/**
 * Configuración de sonidos
 */
export const SOUND_CONFIG = {
  NOTIFICATIONS: {
    CUSTOMER_JOINED: '/sounds/customer-joined.mp3',
    CUSTOMER_CALLED: '/sounds/customer-called.mp3',
    QUEUE_FULL: '/sounds/queue-full.mp3',
    ERROR: '/sounds/error.mp3',
    SUCCESS: '/sounds/success.mp3',
  },
  VOLUME: {
    DEFAULT: 0.7,
    MIN: 0.0,
    MAX: 1.0,
  },
} as const;

/**
 * Configuración de temas visuales
 */
export const THEME_CONFIG = {
  QUEUE_CARD_VARIANTS: {
    COMPACT: 'compact',
    DETAILED: 'detailed',
    MINIMAL: 'minimal',
  },
  CUSTOMER_LIST_VARIANTS: {
    TABLE: 'table',
    CARDS: 'cards',
    TIMELINE: 'timeline',
  },
  ANIMATION_DURATIONS: {
    FAST: 150,
    NORMAL: 300,
    SLOW: 500,
  },
} as const;
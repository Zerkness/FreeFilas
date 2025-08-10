// src/shared/constants/validation.constants.ts
// Constantes relacionadas con validación de datos

/**
 * Patrones de expresiones regulares
 */
export const VALIDATION_PATTERNS = {
  // Identificadores
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
  SLUG: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  
  // Comunicación
  EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  PHONE_CHILE: /^(\+56)?[2-9]\d{8}$/,
  PHONE_INTERNATIONAL: /^\+[1-9]\d{1,14}$/,
  WHATSAPP_NUMBER: /^\+[1-9]\d{1,14}$/,
  
  // Contraseñas y seguridad
  PASSWORD_STRONG: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  PASSWORD_MEDIUM: /^(?=.*[a-zA-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{6,}$/,
  API_KEY: /^[A-Za-z0-9]{32,64}$/,
  TOKEN: /^[A-Za-z0-9._-]+$/,
  
  // Nombres y texto
  NAME: /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s'.-]{2,50}$/,
  BUSINESS_NAME: /^[a-zA-ZÀ-ÿ\u00f1\u00d1\s'.-]{2,100}$/,
  USERNAME: /^[a-zA-Z0-9._-]{3,30}$/,
  
  // Documentos chilenos
  RUT_CHILE: /^[0-9]{1,2}\.[0-9]{3}\.[0-9]{3}-[0-9kK]{1}$/,
  RUT_SIMPLE: /^[0-9]{7,8}-[0-9kK]{1}$/,
  
  // URLs y dominios
  URL: /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/,
  DOMAIN: /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/,
  
  // Fechas y tiempo
  DATE_ISO: /^\d{4}-\d{2}-\d{2}$/,
  DATETIME_ISO: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/,
  TIME_24H: /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/,
  TIME_12H: /^(0?[1-9]|1[0-2]):[0-5][0-9]\s?(AM|PM)$/i,
  
  // Números y monedas
  DECIMAL: /^\d+(\.\d{1,2})?$/,
  INTEGER: /^\d+$/,
  POSITIVE_INTEGER: /^[1-9]\d*$/,
  CURRENCY_CLP: /^\$?[0-9]{1,3}(\.[0-9]{3})*(,[0-9]{2})?$/,
  
  // Códigos
  COLOR_HEX: /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/,
  POSTAL_CODE_CHILE: /^\d{7}$/,
  COUNTRY_CODE: /^[A-Z]{2}$/,
  LANGUAGE_CODE: /^[a-z]{2}(-[A-Z]{2})?$/,
  TIMEZONE: /^[A-Za-z_]+\/[A-Za-z_]+$/,
  
  // Archivos
  FILE_EXTENSION: /\.[a-zA-Z0-9]+$/,
  IMAGE_EXTENSION: /\.(jpg|jpeg|png|gif|webp|svg)$/i,
  DOCUMENT_EXTENSION: /\.(pdf|doc|docx|xls|xlsx|ppt|pptx|txt)$/i,
  
  // Versiones
  SEMANTIC_VERSION: /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/,
} as const;

/**
 * Límites de longitud para campos de texto
 */
export const VALIDATION_LENGTHS = {
  // Identificadores
  UUID: { min: 36, max: 36 },
  SLUG: { min: 3, max: 50 },
  
  // Nombres y texto básico
  FIRST_NAME: { min: 2, max: 50 },
  LAST_NAME: { min: 2, max: 50 },
  FULL_NAME: { min: 2, max: 100 },
  USERNAME: { min: 3, max: 30 },
  
  // Negocio
  BUSINESS_NAME: { min: 2, max: 100 },
  BUSINESS_DESCRIPTION: { min: 10, max: 500 },
  BUSINESS_ADDRESS: { min: 10, max: 200 },
  
  // Comunicación
  EMAIL: { min: 5, max: 100 },
  PHONE: { min: 8, max: 20 },
  WEBSITE: { min: 10, max: 200 },
  
  // Contraseñas y seguridad
  PASSWORD: { min: 8, max: 128 },
  API_KEY: { min: 32, max: 64 },
  TOKEN: { min: 10, max: 500 },
  
  // Colas y clientes
  QUEUE_NAME: { min: 3, max: 50 },
  QUEUE_DESCRIPTION: { min: 10, max: 200 },
  CUSTOMER_NAME: { min: 2, max: 100 },
  CUSTOMER_NOTES: { min: 0, max: 500 },
  
  // WhatsApp
  WHATSAPP_MESSAGE: { min: 1, max: 4096 },
  WHATSAPP_CAPTION: { min: 0, max: 1024 },
  WHATSAPP_FILENAME: { min: 1, max: 240 },
  
  // Configuración
  SETTING_KEY: { min: 3, max: 50 },
  SETTING_VALUE: { min: 0, max: 1000 },
  TAG_NAME: { min: 2, max: 30 },
  
  // Comentarios y notas
  COMMENT: { min: 1, max: 1000 },
  NOTE: { min: 1, max: 500 },
  FEEDBACK: { min: 10, max: 1000 },
  
  // Archivos
  FILENAME: { min: 1, max: 255 },
  FILE_DESCRIPTION: { min: 0, max: 200 },
} as const;

/**
 * Límites numéricos
 */
export const VALIDATION_NUMBERS = {
  // Colas
  QUEUE_CAPACITY: { min: 1, max: 10000 },
  QUEUE_POSITION: { min: 1, max: 10000 },
  ESTIMATED_TIME: { min: 0, max: 1440 }, // minutos en un día
  SERVICE_TIME: { min: 1, max: 480 }, // máximo 8 horas
  
  // Usuarios y roles
  USER_AGE: { min: 13, max: 120 },
  ROLE_PRIORITY: { min: 1, max: 100 },
  
  // Configuración de tiempo
  TIMEOUT_SECONDS: { min: 1, max: 3600 },
  RETRY_ATTEMPTS: { min: 0, max: 10 },
  DELAY_MS: { min: 0, max: 60000 },
  
  // Paginación
  PAGE_SIZE: { min: 1, max: 100 },
  PAGE_NUMBER: { min: 1, max: 10000 },
  
  // Archivos
  FILE_SIZE_MB: { min: 0, max: 100 },
  IMAGE_SIZE_MB: { min: 0, max: 5 },
  
  // Porcentajes
  PERCENTAGE: { min: 0, max: 100 },
  
  // Coordenadas
  LATITUDE: { min: -90, max: 90 },
  LONGITUDE: { min: -180, max: 180 },
  
  // Calificaciones
  RATING: { min: 1, max: 5 },
  
  // Precios (en centavos)
  PRICE_CENTS: { min: 0, max: 999999999 }, // hasta $9,999,999.99
} as const;

/**
 * Tipos de archivo permitidos
 */
export const VALIDATION_FILE_TYPES = {
  IMAGES: {
    MIME_TYPES: [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp',
      'image/svg+xml',
    ],
    EXTENSIONS: ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
    MAX_SIZE_MB: 5,
  },
  
  DOCUMENTS: {
    MIME_TYPES: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv',
    ],
    EXTENSIONS: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt', '.csv'],
    MAX_SIZE_MB: 10,
  },
  
  AUDIO: {
    MIME_TYPES: [
      'audio/mpeg',
      'audio/mp4',
      'audio/aac',
      'audio/ogg',
      'audio/wav',
    ],
    EXTENSIONS: ['.mp3', '.mp4', '.aac', '.ogg', '.wav'],
    MAX_SIZE_MB: 16,
  },
  
  VIDEO: {
    MIME_TYPES: [
      'video/mp4',
      'video/mpeg',
      'video/quicktime',
      'video/x-msvideo',
    ],
    EXTENSIONS: ['.mp4', '.mpeg', '.mov', '.avi'],
    MAX_SIZE_MB: 50,
  },
  
  AVATARS: {
    MIME_TYPES: [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
    ],
    EXTENSIONS: ['.jpg', '.jpeg', '.png', '.webp'],
    MAX_SIZE_MB: 2,
    MIN_WIDTH: 100,
    MIN_HEIGHT: 100,
    MAX_WIDTH: 1000,
    MAX_HEIGHT: 1000,
  },
  
  LOGOS: {
    MIME_TYPES: [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/svg+xml',
      'image/webp',
    ],
    EXTENSIONS: ['.jpg', '.jpeg', '.png', '.svg', '.webp'],
    MAX_SIZE_MB: 5,
    RECOMMENDED_WIDTH: 200,
    RECOMMENDED_HEIGHT: 200,
  },
} as const;

/**
 * Mensajes de error de validación
 */
export const VALIDATION_MESSAGES = {
  REQUIRED: 'Este campo es obligatorio',
  INVALID_FORMAT: 'El formato no es válido',
  TOO_SHORT: 'Debe tener al menos {min} caracteres',
  TOO_LONG: 'No puede tener más de {max} caracteres',
  TOO_SMALL: 'Debe ser mayor o igual a {min}',
  TOO_BIG: 'Debe ser menor o igual a {max}',
  
  // Específicos por tipo
  INVALID_EMAIL: 'Debe ser un email válido',
  INVALID_PHONE: 'Debe ser un número de teléfono válido',
  INVALID_URL: 'Debe ser una URL válida',
  INVALID_DATE: 'Debe ser una fecha válida',
  INVALID_TIME: 'Debe ser una hora válida',
  INVALID_UUID: 'Debe ser un UUID válido',
  INVALID_COLOR: 'Debe ser un color hexadecimal válido',
  
  // Contraseñas
  PASSWORD_TOO_WEAK: 'La contraseña debe contener al menos una mayúscula, una minúscula, un número y un carácter especial',
  PASSWORD_MISMATCH: 'Las contraseñas no coinciden',
  
  // Archivos
  FILE_TOO_LARGE: 'El archivo es demasiado grande (máximo {max}MB)',
  FILE_INVALID_TYPE: 'Tipo de archivo no permitido',
  FILE_REQUIRED: 'Debe seleccionar un archivo',
  
  // Fechas
  DATE_IN_PAST: 'La fecha no puede ser en el pasado',
  DATE_IN_FUTURE: 'La fecha no puede ser en el futuro',
  DATE_RANGE_INVALID: 'La fecha de inicio debe ser anterior a la fecha de fin',
  
  // Únicos
  ALREADY_EXISTS: 'Ya existe un registro con este valor',
  NOT_FOUND: 'No se encontró el registro',
  
  // Relaciones
  INVALID_REFERENCE: 'Referencia inválida',
  CIRCULAR_REFERENCE: 'Referencia circular detectada',
  
  // Negocio específico
  QUEUE_FULL: 'La cola está llena',
  QUEUE_CLOSED: 'La cola está cerrada',
  CUSTOMER_ALREADY_IN_QUEUE: 'El cliente ya está en la cola',
  INVALID_QUEUE_STATUS: 'Estado de cola inválido',
  INVALID_CUSTOMER_STATUS: 'Estado de cliente inválido',
  
  // WhatsApp
  WHATSAPP_NUMBER_INVALID: 'Número de WhatsApp inválido',
  WHATSAPP_MESSAGE_TOO_LONG: 'El mensaje es demasiado largo',
  WHATSAPP_MEDIA_TOO_LARGE: 'El archivo multimedia es demasiado grande',
  
  // API
  RATE_LIMIT_EXCEEDED: 'Límite de solicitudes excedido',
  UNAUTHORIZED: 'No autorizado',
  FORBIDDEN: 'Acceso denegado',
  INTERNAL_ERROR: 'Error interno del servidor',
} as const;

/**
 * Configuración de validación por contexto
 */
export const VALIDATION_CONTEXTS = {
  REGISTRATION: {
    REQUIRED_FIELDS: ['email', 'password', 'firstName', 'lastName'],
    PASSWORD_STRENGTH: 'strong',
    EMAIL_VERIFICATION_REQUIRED: true,
  },
  
  LOGIN: {
    REQUIRED_FIELDS: ['email', 'password'],
    MAX_ATTEMPTS: 5,
    LOCKOUT_DURATION_MINUTES: 15,
  },
  
  PROFILE_UPDATE: {
    REQUIRED_FIELDS: ['firstName', 'lastName'],
    ALLOW_EMAIL_CHANGE: true,
    EMAIL_VERIFICATION_ON_CHANGE: true,
  },
  
  BUSINESS_CREATION: {
    REQUIRED_FIELDS: ['name', 'industry', 'size'],
    REQUIRE_ADDRESS: true,
    REQUIRE_PHONE: true,
  },
  
  QUEUE_CREATION: {
    REQUIRED_FIELDS: ['name', 'capacity'],
    DEFAULT_CAPACITY: 50,
    MAX_CAPACITY: 1000,
  },
  
  CUSTOMER_REGISTRATION: {
    REQUIRED_FIELDS: ['name', 'phone'],
    PHONE_VERIFICATION: true,
    DUPLICATE_CHECK: true,
  },
  
  WHATSAPP_SETUP: {
    REQUIRED_FIELDS: ['phoneNumber', 'accessToken'],
    WEBHOOK_VERIFICATION: true,
    TEST_MESSAGE: true,
  },
} as const;

/**
 * Configuración de sanitización
 */
export const VALIDATION_SANITIZATION = {
  HTML_ALLOWED_TAGS: ['b', 'i', 'u', 'strong', 'em', 'br', 'p'],
  HTML_ALLOWED_ATTRIBUTES: {},
  
  TRIM_WHITESPACE: true,
  NORMALIZE_UNICODE: true,
  REMOVE_CONTROL_CHARS: true,
  
  PHONE_NORMALIZATION: {
    REMOVE_SPACES: true,
    REMOVE_DASHES: true,
    REMOVE_PARENTHESES: true,
    ADD_COUNTRY_CODE: '+56', // Chile por defecto
  },
  
  EMAIL_NORMALIZATION: {
    LOWERCASE: true,
    TRIM: true,
  },
  
  NAME_NORMALIZATION: {
    TITLE_CASE: true,
    TRIM: true,
    REMOVE_EXTRA_SPACES: true,
  },
} as const;

/**
 * Configuración de validación en tiempo real
 */
export const VALIDATION_REALTIME = {
  DEBOUNCE_MS: 300,
  
  FIELDS: {
    EMAIL: {
      CHECK_AVAILABILITY: true,
      DEBOUNCE_MS: 500,
    },
    
    USERNAME: {
      CHECK_AVAILABILITY: true,
      DEBOUNCE_MS: 300,
    },
    
    PHONE: {
      FORMAT_ON_TYPE: true,
      VALIDATE_ON_BLUR: true,
    },
    
    PASSWORD: {
      SHOW_STRENGTH: true,
      VALIDATE_ON_TYPE: true,
    },
  },
} as const;

/**
 * Configuración de validación de archivos
 */
export const VALIDATION_FILES = {
  SCAN_FOR_VIRUSES: true,
  CHECK_FILE_HEADERS: true,
  QUARANTINE_SUSPICIOUS: true,
  
  ALLOWED_UPLOAD_PATHS: [
    '/uploads/avatars/',
    '/uploads/logos/',
    '/uploads/documents/',
    '/uploads/media/',
  ],
  
  FORBIDDEN_EXTENSIONS: [
    '.exe', '.bat', '.cmd', '.com', '.pif', '.scr',
    '.vbs', '.js', '.jar', '.php', '.asp', '.aspx',
  ],
  
  MAX_TOTAL_SIZE_MB: 1000, // Por usuario/negocio
  MAX_FILES_PER_UPLOAD: 10,
} as const;

/**
 * Configuración de validación de API
 */
export const VALIDATION_API = {
  REQUEST_SIZE_LIMIT_MB: 10,
  RESPONSE_SIZE_LIMIT_MB: 50,
  
  RATE_LIMITS: {
    ANONYMOUS: {
      REQUESTS_PER_MINUTE: 60,
      REQUESTS_PER_HOUR: 1000,
    },
    
    AUTHENTICATED: {
      REQUESTS_PER_MINUTE: 1000,
      REQUESTS_PER_HOUR: 10000,
    },
    
    PREMIUM: {
      REQUESTS_PER_MINUTE: 5000,
      REQUESTS_PER_HOUR: 100000,
    },
  },
  
  VALIDATION_MODES: {
    STRICT: 'strict',     // Rechaza cualquier campo extra
    LENIENT: 'lenient',   // Ignora campos extra
    STRIP: 'strip',       // Remueve campos extra
  },
  
  DEFAULT_MODE: 'strip',
} as const;
// src/shared/utils/index.ts
// Exportación centralizada de utilidades compartidas

// Utilidades de validación
export * from './validation.utils';

// Utilidades de formato
export * from './format.utils';

// Utilidades de fecha y tiempo
export * from './date.utils';

// Utilidades de API
export * from './api.utils';

// Utilidades de colas
export * from './queue.utils';

// Utilidades de WhatsApp
export * from './whatsapp.utils';

// Utilidades de archivos
export * from './file.utils';

// Utilidades de seguridad
export * from './security.utils';

// Utilidades de localización
export * from './localization.utils';

// Utilidades de URL
export * from './url.utils';

// Utilidades de almacenamiento
export * from './storage.utils';

// Utilidades de errores
export * from './error.utils';

// Utilidades de logging
export * from './logger.utils';

// Utilidades de métricas
export * from './metrics.utils';

// Utilidades de testing
export * from './test.utils';

// Re-exportaciones para conveniencia
export {
  // Validación
  validateEmail,
  validatePhone,
  validatePassword,
  validateUUID,
  sanitizeInput,
  
  // Formato
  formatCurrency,
  formatPhone,
  formatDate,
  formatTime,
  formatDuration,
  
  // Fecha y tiempo
  isBusinessHours,
  calculateWaitTime,
  formatRelativeTime,
  parseDate,
  
  // API
  createApiResponse,
  handleApiError,
  buildQueryString,
  parseApiResponse,
  
  // Colas
  calculatePosition,
  estimateWaitTime,
  validateQueueCapacity,
  generateQueueCode,
  
  // WhatsApp
  formatWhatsAppNumber,
  validateWhatsAppMessage,
  buildWhatsAppTemplate,
  parseWhatsAppWebhook,
  
  // Archivos
  validateFileType,
  formatFileSize,
  generateFileName,
  getFileExtension,
  
  // Seguridad
  hashPassword,
  verifyPassword,
  generateToken,
  validateToken,
  
  // Localización
  translateText,
  formatLocaleDate,
  getTimezone,
  detectLanguage,
  
  // URL
  buildUrl,
  parseUrl,
  validateUrl,
  encodeUrlParams,
  
  // Almacenamiento
  setStorageItem,
  getStorageItem,
  removeStorageItem,
  clearStorage,
  
  // Errores
  createError,
  formatError,
  isApiError,
  getErrorMessage,
  
  // Logging
  createLogger,
  logInfo,
  logError,
  logWarning,
  
  // Métricas
  trackEvent,
  recordMetric,
  startTimer,
  endTimer,
  
  // Testing
  createMockData,
  generateTestId,
  waitFor,
  mockApiResponse,
} from './validation.utils';
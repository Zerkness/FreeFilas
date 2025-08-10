// src/shared/types/api.ts
// Tipos compartidos para respuestas de API y comunicación frontend-backend

/**
 * Respuesta estándar de la API
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

/**
 * Respuesta paginada estándar
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Respuesta de error detallada
 */
export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
  details?: ValidationError[];
  code?: string;
  timestamp: string;
}

/**
 * Error de validación específico
 */
export interface ValidationError {
  field: string;
  message: string;
  code: string;
  value?: unknown;
}

/**
 * Metadatos de request para tracking
 */
export interface RequestMetadata {
  requestId: string;
  userId?: string;
  businessId?: string;
  timestamp: string;
  userAgent?: string;
  ip?: string;
}

/**
 * Tipos de eventos WebSocket
 */
export type WebSocketEventType = 
  | 'queue-update'
  | 'customer-added'
  | 'customer-called'
  | 'customer-served'
  | 'customer-left'
  | 'queue-status-changed'
  | 'whatsapp-message'
  | 'notification';

/**
 * Estructura de evento WebSocket
 */
export interface WebSocketEvent<T = unknown> {
  type: WebSocketEventType;
  data: T;
  queueId?: string;
  businessId?: string;
  timestamp: string;
}

/**
 * Parámetros de consulta comunes
 */
export interface QueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filter?: Record<string, unknown>;
}

/**
 * Headers HTTP estándar
 */
export interface ApiHeaders {
  'Content-Type'?: string;
  'Authorization'?: string;
  'X-Request-ID'?: string;
  'X-Business-ID'?: string;
  'Accept'?: string;
}

/**
 * Configuración de cliente API
 */
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  retries: number;
  headers: ApiHeaders;
}

/**
 * Estado de carga para UI
 */
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
}

/**
 * Respuesta de autenticación
 */
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    role: string;
    businessId: string;
  };
}

/**
 * Request de refresh token
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Respuesta de health check
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  version: string;
  services: {
    database: 'up' | 'down';
    redis: 'up' | 'down';
    whatsapp: 'up' | 'down';
  };
  uptime: number;
}
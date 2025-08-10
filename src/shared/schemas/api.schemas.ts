// src/shared/schemas/api.schemas.ts
// Esquemas de validación para APIs y respuestas

import { z } from 'zod';
import { UUIDSchema, PaginationSchema, SearchSchema, DateStringSchema } from './common.schemas';

/**
 * Esquema base para respuestas de API
 */
export const ApiResponseSchema = z.object({
  success: z.boolean(),
  message: z.string().optional(),
  timestamp: DateStringSchema,
  requestId: UUIDSchema.optional(),
});

/**
 * Esquema para respuestas exitosas con datos
 */
export const ApiSuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  ApiResponseSchema.extend({
    success: z.literal(true),
    data: dataSchema,
  });

/**
 * Esquema para respuestas de error
 */
export const ApiErrorResponseSchema = ApiResponseSchema.extend({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
    field: z.string().optional(),
  }),
  data: z.null().optional(),
});

/**
 * Esquema para respuestas paginadas
 */
export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(itemSchema: T) =>
  ApiSuccessResponseSchema(
    z.object({
      items: z.array(itemSchema),
      pagination: z.object({
        page: z.number().int().min(1),
        limit: z.number().int().min(1),
        total: z.number().int().min(0),
        totalPages: z.number().int().min(0),
        hasNext: z.boolean(),
        hasPrev: z.boolean(),
      }),
    })
  );

/**
 * Esquema para errores de validación
 */
export const ValidationErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
  code: z.string(),
  value: z.unknown().optional(),
});

/**
 * Esquema para metadatos de request
 */
export const RequestMetadataSchema = z.object({
  userAgent: z.string().optional(),
  ip: z.string().optional(),
  timestamp: DateStringSchema,
  version: z.string().optional(),
  correlationId: UUIDSchema.optional(),
});

/**
 * Esquema para eventos de WebSocket
 */
export const WebSocketEventSchema = z.object({
  type: z.string(),
  payload: z.unknown(),
  timestamp: DateStringSchema,
  userId: UUIDSchema.optional(),
  businessId: UUIDSchema.optional(),
  queueId: UUIDSchema.optional(),
});

/**
 * Esquema para parámetros de query
 */
export const QueryParamsSchema = PaginationSchema.merge(SearchSchema).extend({
  filter: z.record(z.string(), z.unknown()).optional(),
  include: z.array(z.string()).optional(),
  fields: z.array(z.string()).optional(),
});

/**
 * Esquema para headers de API
 */
export const ApiHeadersSchema = z.object({
  'Content-Type': z.string().default('application/json'),
  'Accept': z.string().default('application/json'),
  'Authorization': z.string().optional(),
  'X-API-Version': z.string().optional(),
  'X-Request-ID': UUIDSchema.optional(),
  'X-Client-Version': z.string().optional(),
});

/**
 * Esquema para configuración del cliente API
 */
export const ApiClientConfigSchema = z.object({
  baseURL: z.string().url(),
  timeout: z.number().int().min(1000).max(60000).default(30000),
  retries: z.number().int().min(0).max(5).default(3),
  retryDelay: z.number().int().min(100).max(5000).default(1000),
  headers: ApiHeadersSchema.partial().optional(),
});

/**
 * Esquema para estado de carga
 */
export const LoadingStateSchema = z.object({
  isLoading: z.boolean(),
  error: z.string().nullable(),
  lastUpdated: DateStringSchema.optional(),
});

/**
 * Esquema para respuesta de autenticación
 */
export const AuthResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  expiresIn: z.number().int().min(1),
  tokenType: z.string().default('Bearer'),
  user: z.object({
    id: UUIDSchema,
    email: z.string().email(),
    firstName: z.string(),
    lastName: z.string(),
    role: z.string(),
    businessId: UUIDSchema.optional(),
  }),
});

/**
 * Esquema para request de refresh token
 */
export const RefreshTokenRequestSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token requerido'),
});

/**
 * Esquema para health check
 */
export const HealthCheckResponseSchema = z.object({
  status: z.enum(['healthy', 'degraded', 'unhealthy']),
  timestamp: DateStringSchema,
  version: z.string(),
  uptime: z.number(),
  services: z.record(z.string(), z.object({
    status: z.enum(['up', 'down', 'degraded']),
    responseTime: z.number().optional(),
    lastCheck: DateStringSchema,
    error: z.string().optional(),
  })),
});

/**
 * Esquema para respuesta de upload de archivos
 */
export const FileUploadResponseSchema = z.object({
  fileId: UUIDSchema,
  filename: z.string(),
  originalName: z.string(),
  mimeType: z.string(),
  size: z.number().int().min(0),
  url: z.string().url(),
  uploadedAt: DateStringSchema,
});

/**
 * Esquema para batch operations
 */
export const BatchOperationSchema = z.object({
  operation: z.enum(['create', 'update', 'delete']),
  items: z.array(z.unknown()).min(1, 'Al menos un item requerido').max(100, 'Máximo 100 items por batch'),
});

/**
 * Esquema para respuesta de batch operations
 */
export const BatchOperationResponseSchema = z.object({
  total: z.number().int().min(0),
  successful: z.number().int().min(0),
  failed: z.number().int().min(0),
  results: z.array(z.object({
    index: z.number().int().min(0),
    success: z.boolean(),
    data: z.unknown().optional(),
    error: z.string().optional(),
  })),
});

/**
 * Esquema para configuración de rate limiting
 */
export const RateLimitConfigSchema = z.object({
  maxRequests: z.number().int().min(1),
  windowMs: z.number().int().min(1000),
  skipSuccessfulRequests: z.boolean().default(false),
  skipFailedRequests: z.boolean().default(false),
});

/**
 * Esquema para información de rate limiting
 */
export const RateLimitInfoSchema = z.object({
  limit: z.number().int(),
  remaining: z.number().int(),
  reset: z.number().int(),
  retryAfter: z.number().int().optional(),
});

/**
 * Esquema para webhook payload
 */
export const WebhookPayloadSchema = z.object({
  event: z.string(),
  data: z.unknown(),
  timestamp: DateStringSchema,
  signature: z.string(),
  version: z.string().default('1.0'),
});

/**
 * Esquema para configuración de webhook
 */
export const WebhookConfigSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1, 'Al menos un evento requerido'),
  secret: z.string().min(16, 'Secret debe tener al menos 16 caracteres'),
  active: z.boolean().default(true),
  retryAttempts: z.number().int().min(0).max(10).default(3),
});

/**
 * Esquema para métricas de API
 */
export const ApiMetricsSchema = z.object({
  endpoint: z.string(),
  method: z.string(),
  statusCode: z.number().int(),
  responseTime: z.number(),
  timestamp: DateStringSchema,
  userId: UUIDSchema.optional(),
  userAgent: z.string().optional(),
  ip: z.string().optional(),
});

/**
 * Esquema para configuración de cache
 */
export const CacheConfigSchema = z.object({
  ttl: z.number().int().min(0), // Time to live en segundos
  maxSize: z.number().int().min(1).optional(),
  strategy: z.enum(['lru', 'fifo', 'lfu']).default('lru'),
});

/**
 * Esquema para información de cache
 */
export const CacheInfoSchema = z.object({
  key: z.string(),
  hit: z.boolean(),
  ttl: z.number().int(),
  size: z.number().int().optional(),
  createdAt: DateStringSchema,
  lastAccessed: DateStringSchema,
});
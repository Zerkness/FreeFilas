// src/shared/schemas/queue.schemas.ts
// Esquemas de validación para colas y clientes

import { z } from 'zod';
import {
  UUIDSchema,
  NameSchema,
  EmailSchema,
  ChileanPhoneSchema,
  DateStringSchema,
  PaginationSchema,
  SearchSchema,
  DateRangeSchema,
  DurationMinutesSchema,
  CapacitySchema,
  PositionSchema,
  ColorSchema,
  MetadataSchema,
  TagsSchema,
  NotificationSettingsSchema,
  WorkingHoursSchema,
  DayOfWeekSchema
} from './common.schemas';

/**
 * Enums para estados y prioridades
 */
export const QueueStatusSchema = z.enum([
  'active',
  'paused',
  'closed',
  'maintenance'
]);

export const CustomerStatusSchema = z.enum([
  'waiting',
  'called',
  'being_served',
  'completed',
  'cancelled',
  'no_show'
]);

export const CustomerPrioritySchema = z.enum([
  'low',
  'normal',
  'high',
  'urgent'
]);

/**
 * Esquema para configuración de cola
 */
export const QueueSettingsSchema = z.object({
  maxCapacity: CapacitySchema,
  estimatedServiceTime: DurationMinutesSchema,
  allowJoinWhenClosed: z.boolean().default(false),
  requirePhone: z.boolean().default(true),
  requireEmail: z.boolean().default(false),
  autoAdvance: z.boolean().default(false),
  notifyBeforeCall: DurationMinutesSchema.default(5),
  maxWaitTime: DurationMinutesSchema.optional(),
  allowPriority: z.boolean().default(false),
  allowReservations: z.boolean().default(false),
  workingHours: z.record(DayOfWeekSchema, WorkingHoursSchema).optional(),
});

/**
 * Esquema para métricas de cola
 */
export const QueueMetricsSchema = z.object({
  totalCustomers: z.number().int().min(0),
  waitingCustomers: z.number().int().min(0),
  servedCustomers: z.number().int().min(0),
  cancelledCustomers: z.number().int().min(0),
  averageWaitTime: z.number().min(0),
  averageServiceTime: z.number().min(0),
  peakHours: z.array(z.number().int().min(0).max(23)).optional(),
  satisfactionScore: z.number().min(0).max(5).optional(),
  lastUpdated: DateStringSchema,
});

/**
 * Esquema para metadatos de cola
 */
export const QueueMetadataSchema = z.object({
  createdBy: UUIDSchema,
  lastModifiedBy: UUIDSchema.optional(),
  version: z.number().int().min(1).default(1),
  tags: TagsSchema,
  customFields: MetadataSchema,
});

/**
 * Esquema base para cola
 */
export const BaseQueueSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  name: NameSchema,
  description: z.string().max(500, 'Descripción no puede exceder 500 caracteres').optional(),
  status: QueueStatusSchema,
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema completo para cola
 */
export const QueueSchema = BaseQueueSchema.extend({
  settings: QueueSettingsSchema,
  metrics: QueueMetricsSchema.optional(),
  metadata: QueueMetadataSchema.optional(),
  color: ColorSchema,
  icon: z.string().max(50).optional(),
  isDefault: z.boolean().default(false),
  sortOrder: z.number().int().min(0).default(0),
});

/**
 * Esquema para DTO de cola (transferencia de datos)
 */
export const QueueDTOSchema = QueueSchema.omit({
  metrics: true,
  metadata: true,
}).extend({
  currentCustomers: z.number().int().min(0).optional(),
  estimatedWaitTime: z.number().min(0).optional(),
});

/**
 * Esquema base para cliente
 */
export const BaseCustomerSchema = z.object({
  id: UUIDSchema,
  queueId: UUIDSchema,
  name: NameSchema,
  phone: ChileanPhoneSchema,
  email: EmailSchema.optional(),
  status: CustomerStatusSchema,
  priority: CustomerPrioritySchema.default('normal'),
  position: PositionSchema,
  joinedAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema completo para cliente
 */
export const CustomerSchema = BaseCustomerSchema.extend({
  calledAt: DateStringSchema.optional(),
  servedAt: DateStringSchema.optional(),
  completedAt: DateStringSchema.optional(),
  estimatedCallTime: DateStringSchema.optional(),
  actualWaitTime: DurationMinutesSchema.optional(),
  serviceTime: DurationMinutesSchema.optional(),
  notes: z.string().max(1000, 'Notas no pueden exceder 1000 caracteres').optional(),
  metadata: MetadataSchema,
  notificationsSent: z.array(z.object({
    type: z.enum(['sms', 'email', 'whatsapp', 'push']),
    sentAt: DateStringSchema,
    status: z.enum(['sent', 'delivered', 'failed']),
  })).default([]),
  rating: z.number().int().min(1).max(5).optional(),
  feedback: z.string().max(500).optional(),
});

/**
 * Esquema para DTO de cliente
 */
export const CustomerDTOSchema = CustomerSchema.omit({
  metadata: true,
  notificationsSent: true,
}).extend({
  queueName: z.string().optional(),
  estimatedWaitTime: z.number().min(0).optional(),
});

/**
 * Esquemas para requests de creación
 */
export const CreateQueueRequestSchema = z.object({
  name: NameSchema,
  description: z.string().max(500).optional(),
  settings: QueueSettingsSchema.partial(),
  color: ColorSchema,
  icon: z.string().max(50).optional(),
  tags: TagsSchema,
});

export const CreateCustomerRequestSchema = z.object({
  queueId: UUIDSchema,
  name: NameSchema,
  phone: ChileanPhoneSchema,
  email: EmailSchema.optional(),
  priority: CustomerPrioritySchema.default('normal'),
  notes: z.string().max(1000).optional(),
});

/**
 * Esquemas para requests de actualización
 */
export const UpdateQueueRequestSchema = CreateQueueRequestSchema.partial().extend({
  status: QueueStatusSchema.optional(),
});

export const UpdateCustomerRequestSchema = z.object({
  name: NameSchema.optional(),
  phone: ChileanPhoneSchema.optional(),
  email: EmailSchema.optional(),
  priority: CustomerPrioritySchema.optional(),
  notes: z.string().max(1000).optional(),
});

/**
 * Esquemas para cambios de estado
 */
export const ChangeCustomerStatusRequestSchema = z.object({
  status: CustomerStatusSchema,
  notes: z.string().max(500).optional(),
});

export const CallCustomerRequestSchema = z.object({
  customerId: UUIDSchema,
  notes: z.string().max(500).optional(),
});

export const CompleteServiceRequestSchema = z.object({
  customerId: UUIDSchema,
  serviceTime: DurationMinutesSchema.optional(),
  notes: z.string().max(500).optional(),
  rating: z.number().int().min(1).max(5).optional(),
  feedback: z.string().max(500).optional(),
});

/**
 * Esquemas para filtros y búsquedas
 */
export const QueueFiltersSchema = SearchSchema.extend({
  status: QueueStatusSchema.optional(),
  businessId: UUIDSchema.optional(),
  tags: z.array(z.string()).optional(),
  createdAfter: DateStringSchema.optional(),
  createdBefore: DateStringSchema.optional(),
});

export const CustomerFiltersSchema = SearchSchema.extend({
  queueId: UUIDSchema.optional(),
  status: CustomerStatusSchema.optional(),
  priority: CustomerPrioritySchema.optional(),
  joinedAfter: DateStringSchema.optional(),
  joinedBefore: DateStringSchema.optional(),
  phone: z.string().optional(),
  email: z.string().optional(),
});

/**
 * Esquemas para reportes y estadísticas
 */
export const QueueStatsRequestSchema = z.object({
  queueId: UUIDSchema.optional(),
  dateRange: DateRangeSchema,
  groupBy: z.enum(['hour', 'day', 'week', 'month']).default('day'),
  metrics: z.array(z.enum([
    'totalCustomers',
    'averageWaitTime',
    'averageServiceTime',
    'completionRate',
    'cancellationRate',
    'satisfactionScore'
  ])).default(['totalCustomers', 'averageWaitTime']),
});

export const QueueStatsResponseSchema = z.object({
  period: z.object({
    start: DateStringSchema,
    end: DateStringSchema,
  }),
  data: z.array(z.object({
    date: DateStringSchema,
    metrics: z.record(z.string(), z.number()),
  })),
  summary: z.object({
    totalCustomers: z.number().int().min(0),
    averageWaitTime: z.number().min(0),
    averageServiceTime: z.number().min(0),
    completionRate: z.number().min(0).max(100),
    cancellationRate: z.number().min(0).max(100),
    satisfactionScore: z.number().min(0).max(5).optional(),
  }),
});

/**
 * Esquemas para notificaciones
 */
export const QueueNotificationSchema = z.object({
  type: z.enum(['customer_joined', 'customer_called', 'customer_completed', 'queue_full', 'queue_empty']),
  queueId: UUIDSchema,
  customerId: UUIDSchema.optional(),
  message: z.string(),
  timestamp: DateStringSchema,
  metadata: MetadataSchema,
});

/**
 * Esquemas para configuración de notificaciones
 */
export const QueueNotificationSettingsSchema = z.object({
  queueId: UUIDSchema,
  settings: NotificationSettingsSchema,
  events: z.object({
    customerJoined: z.boolean().default(true),
    customerCalled: z.boolean().default(true),
    customerCompleted: z.boolean().default(false),
    queueFull: z.boolean().default(true),
    queueEmpty: z.boolean().default(false),
  }),
  templates: z.object({
    sms: z.record(z.string(), z.string()).optional(),
    email: z.record(z.string(), z.string()).optional(),
    whatsapp: z.record(z.string(), z.string()).optional(),
  }).optional(),
});

/**
 * Esquemas para reservas (si están habilitadas)
 */
export const ReservationSchema = z.object({
  id: UUIDSchema,
  queueId: UUIDSchema,
  customerId: UUIDSchema,
  reservedFor: DateStringSchema,
  duration: DurationMinutesSchema,
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed']),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
  notes: z.string().max(500).optional(),
});

export const CreateReservationRequestSchema = z.object({
  queueId: UUIDSchema,
  customerId: UUIDSchema,
  reservedFor: DateStringSchema,
  duration: DurationMinutesSchema,
  notes: z.string().max(500).optional(),
});

/**
 * Esquemas para bulk operations
 */
export const BulkCustomerOperationSchema = z.object({
  operation: z.enum(['call_next', 'complete_all', 'cancel_all', 'move_queue']),
  queueId: UUIDSchema,
  customerIds: z.array(UUIDSchema).optional(),
  targetQueueId: UUIDSchema.optional(), // Para move_queue
  notes: z.string().max(500).optional(),
});

/**
 * Esquemas para integración con WhatsApp
 */
export const WhatsAppQueueIntegrationSchema = z.object({
  queueId: UUIDSchema,
  enabled: z.boolean().default(false),
  phoneNumber: ChileanPhoneSchema,
  welcomeMessage: z.string().max(1000).optional(),
  positionUpdateMessage: z.string().max(1000).optional(),
  callNotificationMessage: z.string().max(1000).optional(),
  autoResponses: z.object({
    joinQueue: z.string().max(1000).optional(),
    position: z.string().max(1000).optional(),
    called: z.string().max(1000).optional(),
    completed: z.string().max(1000).optional(),
  }).optional(),
});
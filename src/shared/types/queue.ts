// src/shared/types/queue.ts
// Tipos unificados para gestión de filas entre frontend y backend

/**
 * Estados posibles de una fila
 */
export type QueueStatus = 'active' | 'paused' | 'closed';

/**
 * Estados posibles de un cliente en la fila
 */
export type CustomerStatus = 'waiting' | 'called' | 'served' | 'left' | 'no-show';

/**
 * Prioridades de cliente
 */
export type CustomerPriority = 'low' | 'normal' | 'high' | 'urgent';

/**
 * Configuraciones de una fila
 */
export interface QueueSettings {
  maxCapacity: number;
  estimatedServiceTime: number; // en minutos
  isActive: boolean;
  allowJoinWhenFull: boolean;
  enablePriority: boolean;
  enableNotifications: boolean;
  autoCallNext: boolean;
  maxWaitTime: number; // en minutos
}

/**
 * Métricas de una fila
 */
export interface QueueMetrics {
  currentCount: number;
  averageWaitTime: number; // en minutos
  averageServiceTime: number; // en minutos
  totalServed: number;
  totalLeft: number;
  totalNoShow: number;
  peakHours: string[];
  efficiency: number; // porcentaje
}

/**
 * Metadatos adicionales de una fila
 */
export interface QueueMetadata {
  description?: string;
  category?: string;
  tags: string[];
  color?: string;
  icon?: string;
  isPublic: boolean;
  allowOnlineJoin: boolean;
  requiresAppointment: boolean;
}

/**
 * Estructura base de una fila
 */
export interface BaseQueue {
  id: string;
  name: string;
  businessId: string;
  status: QueueStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Fila completa con todas las propiedades
 */
export interface Queue extends BaseQueue {
  settings: QueueSettings;
  metrics: QueueMetrics;
  metadata: QueueMetadata;
  customers: Customer[];
  // Campos de compatibilidad con versión anterior
  currentPosition: number; // Calculado desde metrics.currentCount
  estimatedWaitTime: number; // Calculado desde metrics.averageWaitTime
  maxSize: number; // Alias de settings.maxCapacity
}

/**
 * DTO simplificado para transferencia de datos
 */
export interface QueueDTO {
  id: string;
  name: string;
  businessId: string;
  status: QueueStatus;
  currentCount: number;
  maxCapacity: number;
  averageWaitTime: number;
  isActive: boolean;
  createdAt: string; // ISO string para JSON
  updatedAt: string; // ISO string para JSON
}

/**
 * Estructura de un cliente en la fila
 */
export interface Customer {
  id: string;
  queueId: string;
  name: string;
  phoneNumber: string;
  email?: string;
  position: number;
  status: CustomerStatus;
  priority: CustomerPriority;
  estimatedWaitTime: number; // en minutos
  actualWaitTime?: number; // en minutos
  serviceTime?: number; // en minutos
  joinedAt: Date;
  calledAt?: Date;
  servedAt?: Date;
  leftAt?: Date;
  notes?: string;
  metadata?: Record<string, unknown>;
}

/**
 * DTO de cliente para transferencia
 */
export interface CustomerDTO {
  id: string;
  queueId: string;
  name: string;
  phoneNumber: string;
  email?: string;
  position: number;
  status: CustomerStatus;
  priority: CustomerPriority;
  estimatedWaitTime: number;
  joinedAt: string; // ISO string
  calledAt?: string; // ISO string
  servedAt?: string; // ISO string
  leftAt?: string; // ISO string
  notes?: string;
}

/**
 * Request para crear una nueva fila
 */
export interface CreateQueueRequest {
  name: string;
  businessId: string;
  settings: Partial<QueueSettings>;
  metadata?: Partial<QueueMetadata>;
}

/**
 * Request para actualizar una fila
 */
export interface UpdateQueueRequest {
  name?: string;
  status?: QueueStatus;
  settings?: Partial<QueueSettings>;
  metadata?: Partial<QueueMetadata>;
}

/**
 * Request para agregar un cliente
 */
export interface AddCustomerRequest {
  name: string;
  phoneNumber: string;
  email?: string;
  priority?: CustomerPriority;
  notes?: string;
}

/**
 * Request para actualizar un cliente
 */
export interface UpdateCustomerRequest {
  name?: string;
  phoneNumber?: string;
  email?: string;
  status?: CustomerStatus;
  priority?: CustomerPriority;
  notes?: string;
}

/**
 * Filtros para consultar filas
 */
export interface QueueFilters {
  businessId?: string;
  status?: QueueStatus[];
  isActive?: boolean;
  category?: string;
  tags?: string[];
  createdAfter?: Date;
  createdBefore?: Date;
}

/**
 * Filtros para consultar clientes
 */
export interface CustomerFilters {
  queueId?: string;
  status?: CustomerStatus[];
  priority?: CustomerPriority[];
  joinedAfter?: Date;
  joinedBefore?: Date;
  search?: string; // buscar por nombre o teléfono
}

/**
 * Estadísticas de una fila
 */
export interface QueueStats {
  totalCustomers: number;
  averageWaitTime: number;
  averageServiceTime: number;
  customersSatisfied: number;
  customersLeft: number;
  peakHour: string;
  efficiency: number;
  trends: {
    waitTime: 'increasing' | 'decreasing' | 'stable';
    volume: 'increasing' | 'decreasing' | 'stable';
  };
}

/**
 * Evento de cambio en la fila
 */
export interface QueueEvent {
  type: 'customer-added' | 'customer-called' | 'customer-served' | 'customer-left' | 'queue-updated';
  queueId: string;
  customerId?: string;
  data: any;
  timestamp: Date;
}

/**
 * Configuración de notificaciones
 */
export interface NotificationSettings {
  enabled: boolean;
  methods: ('whatsapp' | 'sms' | 'email')[];
  templates: {
    welcome: string;
    position_update: string;
    call_notification: string;
    service_complete: string;
  };
  timing: {
    welcome: boolean;
    position_updates: boolean;
    call_notification: boolean;
    reminder_minutes: number;
  };
}
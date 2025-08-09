export interface Queue {
  id: string
  businessId: string
  name: string
  description?: string
  status: QueueStatus
  maxCapacity: number
  currentCount: number
  estimatedWaitTime: number // in minutes
  averageServiceTime: number // in minutes
  isActive: boolean
  settings: QueueSettings
  metadata: QueueMetadata
  createdAt: string
  updatedAt: string
  customers?: QueueCustomer[]
}

export interface QueueCustomer {
  id: string
  queueId: string
  name: string
  phone: string
  email?: string
  position: number
  status: CustomerStatus
  priority: CustomerPriority
  estimatedCallTime?: string
  actualCallTime?: string
  completedAt?: string
  noShowAt?: string
  cancelledAt?: string
  notes?: string
  metadata: CustomerMetadata
  notifications: CustomerNotification[]
  createdAt: string
  updatedAt: string
}

export interface QueueSettings {
  allowJoinWhenFull: boolean
  requirePhoneVerification: boolean
  maxWaitTime: number // in minutes
  autoAdvance: boolean
  sendReminders: boolean
  reminderIntervals: number[] // minutes before estimated call time
  allowCancellation: boolean
  allowRescheduling: boolean
  collectCustomerInfo: CustomerInfoRequirements
  operatingHours: OperatingHours[]
}

export interface CustomerInfoRequirements {
  name: boolean
  phone: boolean
  email: boolean
  partySize: boolean
  specialRequests: boolean
  customFields: CustomField[]
}

export interface CustomField {
  id: string
  name: string
  type: 'text' | 'number' | 'select' | 'multiselect' | 'boolean' | 'date'
  required: boolean
  options?: string[] // for select/multiselect
  placeholder?: string
  validation?: FieldValidation
}

export interface FieldValidation {
  min?: number
  max?: number
  pattern?: string
  message?: string
}

export interface OperatingHours {
  dayOfWeek: number // 0 = Sunday, 1 = Monday, etc.
  isOpen: boolean
  openTime?: string // HH:mm format
  closeTime?: string // HH:mm format
  breaks?: TimeSlot[]
}

export interface TimeSlot {
  startTime: string // HH:mm format
  endTime: string // HH:mm format
}

export interface QueueMetadata {
  totalServed: number
  totalCancelled: number
  totalNoShows: number
  averageWaitTime: number // in minutes
  averageServiceTime: number // in minutes
  peakHours: PeakHour[]
  lastResetAt?: string
}

export interface PeakHour {
  hour: number // 0-23
  averageCount: number
  dayOfWeek?: number // optional, for weekly patterns
}

export interface CustomerMetadata {
  source: CustomerSource
  device?: string
  userAgent?: string
  ipAddress?: string
  referrer?: string
  utmParams?: {
    source?: string
    medium?: string
    campaign?: string
    term?: string
    content?: string
  }
  customData?: Record<string, any>
}

export interface CustomerNotification {
  id: string
  type: NotificationType
  channel: NotificationChannel
  status: NotificationStatus
  message: string
  scheduledAt?: string
  sentAt?: string
  deliveredAt?: string
  readAt?: string
  errorMessage?: string
  retryCount: number
  metadata?: Record<string, any>
}

// Enums
export enum QueueStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  CLOSED = 'closed',
  ARCHIVED = 'archived'
}

export enum CustomerStatus {
  WAITING = 'waiting',
  CALLED = 'called',
  BEING_SERVED = 'being_served',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  NO_SHOW = 'no_show'
}

export enum CustomerPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum CustomerSource {
  WHATSAPP = 'whatsapp',
  WEB = 'web',
  QR_CODE = 'qr_code',
  STAFF = 'staff',
  API = 'api'
}

export enum NotificationType {
  WELCOME = 'welcome',
  POSITION_UPDATE = 'position_update',
  REMINDER = 'reminder',
  CALL_NOTIFICATION = 'call_notification',
  COMPLETION = 'completion',
  CANCELLATION = 'cancellation',
  NO_SHOW = 'no_show'
}

export enum NotificationChannel {
  WHATSAPP = 'whatsapp',
  SMS = 'sms',
  EMAIL = 'email',
  PUSH = 'push',
  IN_APP = 'in_app'
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

// API Request/Response types
export interface CreateQueueData {
  name: string
  description?: string
  maxCapacity: number
  estimatedServiceTime: number
  settings?: Partial<QueueSettings>
}

export interface UpdateQueueData {
  name?: string
  description?: string
  maxCapacity?: number
  estimatedServiceTime?: number
  status?: QueueStatus
  settings?: Partial<QueueSettings>
}

export interface JoinQueueData {
  name: string
  phone: string
  email?: string
  partySize?: number
  specialRequests?: string
  customFields?: Record<string, any>
  source?: CustomerSource
  metadata?: Partial<CustomerMetadata>
}

export interface UpdateCustomerData {
  name?: string
  phone?: string
  email?: string
  status?: CustomerStatus
  priority?: CustomerPriority
  position?: number
  notes?: string
  customFields?: Record<string, any>
}

export interface QueueStatsResponse {
  totalQueues: number
  activeQueues: number
  totalCustomers: number
  waitingCustomers: number
  servedToday: number
  averageWaitTime: number
  averageServiceTime: number
  peakHours: PeakHour[]
}

export interface QueueAnalytics {
  queueId: string
  period: AnalyticsPeriod
  metrics: QueueMetrics
  trends: QueueTrends
  comparisons: QueueComparisons
}

export interface QueueMetrics {
  totalCustomers: number
  servedCustomers: number
  cancelledCustomers: number
  noShowCustomers: number
  averageWaitTime: number
  averageServiceTime: number
  customerSatisfaction?: number
  throughput: number // customers per hour
  utilizationRate: number // percentage
}

export interface QueueTrends {
  customerFlow: DataPoint[]
  waitTimes: DataPoint[]
  serviceTimes: DataPoint[]
  satisfaction: DataPoint[]
}

export interface QueueComparisons {
  previousPeriod: QueueMetrics
  percentageChanges: Record<keyof QueueMetrics, number>
}

export interface DataPoint {
  timestamp: string
  value: number
  label?: string
}

export enum AnalyticsPeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = 'last_7_days',
  LAST_30_DAYS = 'last_30_days',
  THIS_MONTH = 'this_month',
  LAST_MONTH = 'last_month',
  CUSTOM = 'custom'
}

// Form data types
export interface QueueFormData {
  name: string
  description: string
  maxCapacity: number
  estimatedServiceTime: number
  allowJoinWhenFull: boolean
  requirePhoneVerification: boolean
  maxWaitTime: number
  autoAdvance: boolean
  sendReminders: boolean
  reminderIntervals: number[]
}

export interface CustomerFormData {
  name: string
  phone: string
  email: string
  partySize: number
  specialRequests: string
  priority: CustomerPriority
}

export interface JoinQueueFormData {
  name: string
  phone: string
  email?: string
  partySize?: number
  specialRequests?: string
  acceptTerms: boolean
}

// Real-time event types
export interface QueueUpdateEvent {
  type: 'queue_updated'
  queueId: string
  queue: Queue
  timestamp: string
}

export interface CustomerUpdateEvent {
  type: 'customer_updated'
  queueId: string
  customerId: string
  customer: QueueCustomer
  previousStatus?: CustomerStatus
  timestamp: string
}

export interface CustomerJoinedEvent {
  type: 'customer_joined'
  queueId: string
  customer: QueueCustomer
  timestamp: string
}

export interface CustomerLeftEvent {
  type: 'customer_left'
  queueId: string
  customerId: string
  reason: 'completed' | 'cancelled' | 'no_show'
  timestamp: string
}

export interface PositionUpdateEvent {
  type: 'position_updated'
  queueId: string
  customerId: string
  newPosition: number
  estimatedWaitTime: number
  timestamp: string
}
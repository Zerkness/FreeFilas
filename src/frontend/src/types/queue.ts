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
  maxCount: number
}

export interface CustomerMetadata {
  source: CustomerSource
  referralCode?: string
  loyaltyPoints?: number
  previousVisits: number
  averageWaitTime?: number
  averageServiceTime?: number
  preferredContactMethod?: NotificationChannel
  tags: string[]
  notes: string[]
  customData: Record<string, any>
}

export interface CustomerNotification {
  id: string
  customerId: string
  type: NotificationType
  channel: NotificationChannel
  status: NotificationStatus
  message: string
  scheduledAt: string
  sentAt?: string
  deliveredAt?: string
  readAt?: string
  failedAt?: string
  errorMessage?: string
  metadata: Record<string, any>
  createdAt: string
  updatedAt: string
}

export enum QueueStatus {
  ACTIVE = 'active',
  PAUSED = 'paused',
  CLOSED = 'closed',
  MAINTENANCE = 'maintenance'
}

export enum CustomerStatus {
  WAITING = 'waiting',
  CALLED = 'called',
  BEING_SERVED = 'being_served',
  COMPLETED = 'completed',
  NO_SHOW = 'no_show',
  CANCELLED = 'cancelled',
  LEFT = 'left'
}

export enum CustomerPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent'
}

export enum CustomerSource {
  WALK_IN = 'walk_in',
  ONLINE = 'online',
  PHONE = 'phone',
  WHATSAPP = 'whatsapp',
  REFERRAL = 'referral',
  LOYALTY = 'loyalty'
}

export enum NotificationType {
  QUEUE_JOINED = 'queue_joined',
  POSITION_UPDATE = 'position_update',
  CALL_SOON = 'call_soon',
  NOW_SERVING = 'now_serving',
  MISSED_CALL = 'missed_call',
  QUEUE_CLOSED = 'queue_closed',
  CUSTOM = 'custom'
}

export enum NotificationChannel {
  SMS = 'sms',
  EMAIL = 'email',
  WHATSAPP = 'whatsapp',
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

// API Request/Response Types
export interface CreateQueueData {
  name: string
  description?: string
  maxCapacity: number
  estimatedWaitTime: number
  settings?: Partial<QueueSettings>
}

export interface UpdateQueueData {
  name?: string
  description?: string
  status?: QueueStatus
  maxCapacity?: number
  estimatedWaitTime?: number
  settings?: Partial<QueueSettings>
}

export interface JoinQueueData {
  name: string
  phone: string
  email?: string
  priority?: CustomerPriority
  partySize?: number
  specialRequests?: string
  customFields?: Record<string, any>
}

export interface UpdateCustomerData {
  name?: string
  phone?: string
  email?: string
  status?: CustomerStatus
  priority?: CustomerPriority
  notes?: string
  customFields?: Record<string, any>
}

// Analytics Types
export interface QueueStatsResponse {
  totalQueues: number
  activeQueues: number
  totalCustomers: number
  averageWaitTime: number
  totalServed: number
  totalCancelled: number
  totalNoShows: number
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
  averageWaitTime: number
  averageServiceTime: number
  completionRate: number
  noShowRate: number
  cancellationRate: number
  peakHours: PeakHour[]
  customerSatisfaction?: number
}

export interface QueueTrends {
  waitTime: DataPoint[]
  customerCount: DataPoint[]
  completionRate: DataPoint[]
  satisfaction: DataPoint[]
}

export interface QueueComparisons {
  previousPeriod: QueueMetrics
  percentageChange: Record<string, number>
}

export interface DataPoint {
  timestamp: string
  value: number
  label?: string
}

export enum AnalyticsPeriod {
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year'
}

// Form Data Types
export interface QueueFormData {
  name: string
  description: string
  maxCapacity: number
  estimatedWaitTime: number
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
  email?: string
  priority: CustomerPriority
  partySize?: number
  specialRequests?: string
}

export interface JoinQueueFormData {
  queueId: string
  name: string
  phone: string
  email?: string
  partySize?: number
  specialRequests?: string
  acceptTerms: boolean
}

// WebSocket Event Types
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
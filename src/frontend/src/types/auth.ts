export interface User {
  id: string
  email: string
  name: string
  phone?: string
  avatar?: string
  businessId?: string
  business?: Business
  subscription?: Subscription
  role: UserRole
  emailVerified: boolean
  phoneVerified: boolean
  onboardingCompleted: boolean
  preferences: UserPreferences
  createdAt: string
  updatedAt: string
}

export interface Business {
  id: string
  name: string
  description?: string
  category: BusinessCategory
  phone: string
  email?: string
  address?: Address
  website?: string
  logo?: string
  settings: BusinessSettings
  whatsappConfig?: WhatsAppConfig
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Address {
  street: string
  city: string
  state: string
  country: string
  postalCode: string
  coordinates?: {
    lat: number
    lng: number
  }
}

export interface BusinessSettings {
  timezone: string
  language: string
  currency: string
  operatingHours: OperatingHours[]
  queueSettings: QueueSettings
  notificationSettings: NotificationSettings
}

export interface OperatingHours {
  dayOfWeek: number // 0 = Sunday, 1 = Monday, etc.
  isOpen: boolean
  openTime?: string // HH:mm format
  closeTime?: string // HH:mm format
  breaks?: {
    startTime: string
    endTime: string
  }[]
}

export interface QueueSettings {
  maxCustomersPerQueue: number
  estimatedServiceTime: number // in minutes
  allowJoinWhenClosed: boolean
  requirePhoneVerification: boolean
  autoAdvanceQueue: boolean
  sendReminders: boolean
  reminderMinutes: number[]
}

export interface NotificationSettings {
  emailNotifications: boolean
  smsNotifications: boolean
  whatsappNotifications: boolean
  pushNotifications: boolean
  notifyOnJoin: boolean
  notifyOnLeave: boolean
  notifyOnNoShow: boolean
  dailyReports: boolean
  weeklyReports: boolean
}

export interface WhatsAppConfig {
  phoneNumberId: string
  accessToken: string
  webhookVerifyToken: string
  isConnected: boolean
  lastSyncAt?: string
}

export interface Subscription {
  id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  currentPeriodStart: string
  currentPeriodEnd: string
  cancelAtPeriodEnd: boolean
  trialEnd?: string
  customerId?: string // Stripe customer ID
  subscriptionId?: string // Stripe subscription ID
  usage: SubscriptionUsage
  createdAt: string
  updatedAt: string
}

export interface SubscriptionUsage {
  queuesUsed: number
  customersServed: number
  whatsappMessagesSent: number
  storageUsed: number // in MB
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  language: string
  timezone: string
  notifications: {
    email: boolean
    push: boolean
    sound: boolean
  }
  dashboard: {
    defaultView: 'overview' | 'queues' | 'customers' | 'analytics'
    refreshInterval: number // in seconds
  }
}

// Enums
export enum UserRole {
  OWNER = 'owner',
  ADMIN = 'admin',
  MANAGER = 'manager',
  STAFF = 'staff'
}

export enum BusinessCategory {
  RESTAURANT = 'restaurant',
  RETAIL = 'retail',
  HEALTHCARE = 'healthcare',
  BEAUTY = 'beauty',
  AUTOMOTIVE = 'automotive',
  GOVERNMENT = 'government',
  EDUCATION = 'education',
  ENTERTAINMENT = 'entertainment',
  OTHER = 'other'
}

export enum SubscriptionPlan {
  FREE = 'free',
  PRO = 'pro',
  ENTERPRISE = 'enterprise'
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PAST_DUE = 'past_due',
  CANCELED = 'canceled',
  TRIALING = 'trialing'
}

// API Request/Response types
export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
  businessName: string
  businessCategory: BusinessCategory
  acceptTerms: boolean
  acceptMarketing?: boolean
}

export interface ForgotPasswordData {
  email: string
}

export interface ResetPasswordData {
  token: string
  password: string
  confirmPassword: string
}

export interface ChangePasswordData {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export interface UpdateProfileData {
  name?: string
  phone?: string
  avatar?: File
  preferences?: Partial<UserPreferences>
}

export interface UpdateBusinessData {
  name?: string
  description?: string
  category?: BusinessCategory
  phone?: string
  email?: string
  address?: Partial<Address>
  website?: string
  logo?: File
  settings?: Partial<BusinessSettings>
}

export interface AuthResponse {
  user: User
  token: string
  refreshToken: string
  expiresIn: number
}

export interface RefreshTokenResponse {
  token: string
  user: User
  expiresIn: number
}

// Form validation schemas (for use with react-hook-form + zod)
export interface LoginFormData {
  email: string
  password: string
  rememberMe: boolean
}

export interface RegisterFormData {
  name: string
  email: string
  password: string
  confirmPassword: string
  phone: string
  businessName: string
  businessCategory: BusinessCategory
  acceptTerms: boolean
  acceptMarketing: boolean
}

export interface ForgotPasswordFormData {
  email: string
}

export interface ResetPasswordFormData {
  password: string
  confirmPassword: string
}

export interface ProfileFormData {
  name: string
  phone: string
  email: string
}

export interface BusinessFormData {
  name: string
  description: string
  category: BusinessCategory
  phone: string
  email: string
  website: string
  address: {
    street: string
    city: string
    state: string
    country: string
    postalCode: string
  }
}
export interface User {
  id: string
  email: string
  businessName: string
  phoneNumber: string
  whatsappNumber: string
  plan: 'free' | 'pro' | 'business' | 'enterprise'
  settings: BusinessSettings
  isActive?: boolean
  emailVerified?: boolean
  whatsappVerified?: boolean
  lastLoginAt?: string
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
  autoAccept: boolean
  maxQueueSize: number
  estimatedWaitTime: number
  notifications: NotificationSettings
}

// Removed unused interfaces

export interface NotificationSettings {
  whatsapp: boolean
  email: boolean
  sms: boolean
  webhook?: string
}

// Removed unused interfaces

// Removed unused enums

// API Request/Response types
export interface LoginCredentials {
  email: string
  password: string
  rememberMe?: boolean
}

export interface RegisterData {
  email: string
  password: string
  businessName: string
  phoneNumber: string
  whatsappNumber: string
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
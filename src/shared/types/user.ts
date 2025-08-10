// src/shared/types/user.ts
// Tipos unificados para usuarios y negocios entre frontend y backend

/**
 * Roles de usuario en el sistema
 */
export type UserRole = 'admin' | 'manager' | 'operator' | 'viewer';

/**
 * Planes de suscripción disponibles
 */
export type SubscriptionPlan = 'free' | 'basic' | 'premium' | 'enterprise';

/**
 * Estados de usuario
 */
export type UserStatus = 'active' | 'inactive' | 'suspended' | 'pending';

/**
 * Estados de negocio
 */
export type BusinessStatus = 'active' | 'inactive' | 'suspended' | 'trial';

/**
 * Estructura base de usuario
 */
export interface BaseUser {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

/**
 * Perfil de usuario
 */
export interface UserProfile {
  name: string;
  avatar?: string;
  phoneNumber?: string;
  timezone?: string;
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
}

/**
 * Información del negocio
 */
export interface BusinessInfo {
  businessId: string;
  businessName: string;
  plan: SubscriptionPlan;
  status: BusinessStatus;
  industry?: string;
  website?: string;
  logo?: string;
}

/**
 * Dirección física
 */
export interface Address {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

/**
 * Configuraciones del negocio
 */
export interface BusinessSettings {
  timezone: string;
  currency: string;
  language: string;
  workingHours: {
    [key: string]: { // 'monday', 'tuesday', etc.
      isOpen: boolean;
      openTime: string; // HH:mm format
      closeTime: string; // HH:mm format
    };
  };
  holidays: string[]; // ISO date strings
  autoNotifications: boolean;
  maxQueuesPerBusiness: number;
  maxCustomersPerQueue: number;
}

/**
 * Preferencias de usuario
 */
export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    desktop: boolean;
  };
  dashboard: {
    defaultView: 'grid' | 'list';
    autoRefresh: boolean;
    refreshInterval: number; // seconds
  };
}

/**
 * Información de suscripción
 */
export interface Subscription {
  plan: SubscriptionPlan;
  status: 'active' | 'cancelled' | 'expired' | 'trial';
  startDate: Date;
  endDate?: Date;
  trialEndDate?: Date;
  features: string[];
  limits: {
    maxQueues: number;
    maxCustomersPerQueue: number;
    maxUsers: number;
    storageGB: number;
  };
  billing: {
    amount: number;
    currency: string;
    interval: 'monthly' | 'yearly';
    nextBillingDate?: Date;
  };
}

/**
 * Negocio completo
 */
export interface Business {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  website?: string;
  logo?: string;
  address: Address;
  settings: BusinessSettings;
  subscription: Subscription;
  status: BusinessStatus;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Usuario completo con todas las relaciones
 */
export interface User extends BaseUser {
  profile: UserProfile;
  business: BusinessInfo;
  preferences: UserPreferences;
  permissions: string[];
  // Campos de compatibilidad con versión anterior
  name: string; // Alias de profile.name
  avatar?: string; // Alias de profile.avatar
  businessId: string; // Alias de business.businessId
  businessName: string; // Alias de business.businessName
  phoneNumber?: string; // Alias de profile.phoneNumber
  whatsappNumber?: string; // Para compatibilidad
  plan: SubscriptionPlan; // Alias de business.plan
}

/**
 * DTO de usuario para transferencia
 */
export interface UserDTO {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  status: UserStatus;
  businessId: string;
  businessName: string;
  plan: SubscriptionPlan;
  phoneNumber?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  lastLoginAt?: string; // ISO string
}

/**
 * DTO de negocio para transferencia
 */
export interface BusinessDTO {
  id: string;
  name: string;
  description?: string;
  industry?: string;
  logo?: string;
  plan: SubscriptionPlan;
  status: BusinessStatus;
  ownerId: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

/**
 * Request para registro de usuario
 */
export interface RegisterUserRequest {
  email: string;
  password: string;
  name: string;
  businessName: string;
  phoneNumber?: string;
  industry?: string;
  plan?: SubscriptionPlan;
}

/**
 * Request para crear usuario (alias para compatibilidad con backend)
 */
export interface CreateUserRequest {
  email: string;
  password: string;
  businessName: string;
  phoneNumber: string;
  whatsappNumber: string;
}

/**
 * Respuesta de autenticación
 */
export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

/**
 * Request para login
 */
export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

/**
 * Request para actualizar perfil
 */
export interface UpdateProfileRequest {
  name?: string;
  avatar?: string;
  phoneNumber?: string;
  timezone?: string;
  language?: string;
  preferences?: Partial<UserPreferences>;
}

/**
 * Request para actualizar negocio
 */
export interface UpdateBusinessRequest {
  name?: string;
  description?: string;
  industry?: string;
  website?: string;
  logo?: string;
  address?: Partial<Address>;
  settings?: Partial<BusinessSettings>;
}

/**
 * Request para cambiar contraseña
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Request para reset de contraseña
 */
export interface ResetPasswordRequest {
  email: string;
}

/**
 * Request para confirmar reset de contraseña
 */
export interface ConfirmResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

/**
 * Filtros para consultar usuarios
 */
export interface UserFilters {
  businessId?: string;
  role?: UserRole[];
  status?: UserStatus[];
  createdAfter?: Date;
  createdBefore?: Date;
  search?: string; // buscar por nombre o email
}

/**
 * Filtros para consultar negocios
 */
export interface BusinessFilters {
  plan?: SubscriptionPlan[];
  status?: BusinessStatus[];
  industry?: string[];
  createdAfter?: Date;
  createdBefore?: Date;
  search?: string; // buscar por nombre
}

/**
 * Estadísticas de usuario
 */
export interface UserStats {
  totalLogins: number;
  lastLoginDays: number;
  queuesCreated: number;
  customersServed: number;
  averageSessionTime: number; // minutes
  mostActiveHour: string;
  activityTrend: 'increasing' | 'decreasing' | 'stable';
}

/**
 * Estadísticas de negocio
 */
export interface BusinessStats {
  totalUsers: number;
  totalQueues: number;
  totalCustomers: number;
  averageWaitTime: number;
  customerSatisfaction: number;
  monthlyGrowth: number;
  planUsage: {
    queuesUsed: number;
    queuesLimit: number;
    usersUsed: number;
    usersLimit: number;
    storageUsed: number; // GB
    storageLimit: number; // GB
  };
}

/**
 * Permisos del sistema
 */
export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: string;
}

/**
 * Rol con permisos
 */
export interface RoleWithPermissions {
  role: UserRole;
  permissions: Permission[];
  description: string;
}

/**
 * Invitación de usuario
 */
export interface UserInvitation {
  id: string;
  email: string;
  role: UserRole;
  businessId: string;
  invitedBy: string;
  status: 'pending' | 'accepted' | 'expired';
  token: string;
  expiresAt: Date;
  createdAt: Date;
}
// src/shared/schemas/user.schemas.ts
// Esquemas de validación para usuarios y negocios

import { z } from 'zod';
import {
  UUIDSchema,
  NameSchema,
  BusinessNameSchema,
  EmailSchema,
  ChileanPhoneSchema,
  PasswordSchema,
  DateStringSchema,
  AddressSchema,
  TimezoneSchema,
  LanguageSchema,
  CurrencySchema,
  URLSchema,
  PaginationSchema,
  SearchSchema,
  NotificationSettingsSchema,
  MetadataSchema,
  TagsSchema,
  PlanLimitsSchema,
  BillingConfigSchema,
  ThemeConfigSchema,
  WorkingHoursSchema,
  DayOfWeekSchema
} from './common.schemas';

/**
 * Enums para roles y estados
 */
export const UserRoleSchema = z.enum([
  'super_admin',
  'business_owner',
  'admin',
  'manager',
  'operator',
  'viewer'
]);

export const UserStatusSchema = z.enum([
  'active',
  'inactive',
  'suspended',
  'pending_verification'
]);

export const BusinessStatusSchema = z.enum([
  'active',
  'inactive',
  'suspended',
  'pending_verification',
  'trial'
]);

export const SubscriptionPlanSchema = z.enum([
  'free',
  'basic',
  'professional',
  'enterprise',
  'custom'
]);

export const SubscriptionStatusSchema = z.enum([
  'active',
  'cancelled',
  'past_due',
  'unpaid',
  'trialing'
]);

/**
 * Esquema base para usuario
 */
export const BaseUserSchema = z.object({
  id: UUIDSchema,
  email: EmailSchema,
  firstName: NameSchema,
  lastName: NameSchema,
  role: UserRoleSchema,
  status: UserStatusSchema,
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema para perfil de usuario
 */
export const UserProfileSchema = z.object({
  phone: ChileanPhoneSchema.optional(),
  avatar: URLSchema,
  bio: z.string().max(500, 'Biografía no puede exceder 500 caracteres').optional(),
  timezone: TimezoneSchema,
  language: LanguageSchema,
  dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']).default('DD/MM/YYYY'),
  timeFormat: z.enum(['12h', '24h']).default('24h'),
  theme: ThemeConfigSchema,
  notifications: NotificationSettingsSchema,
});

/**
 * Esquema completo para usuario
 */
export const UserSchema = BaseUserSchema.extend({
  businessId: UUIDSchema.optional(),
  profile: UserProfileSchema.optional(),
  permissions: z.array(z.string()).default([]),
  lastLoginAt: DateStringSchema.optional(),
  emailVerifiedAt: DateStringSchema.optional(),
  phoneVerifiedAt: DateStringSchema.optional(),
  twoFactorEnabled: z.boolean().default(false),
  metadata: MetadataSchema,
});

/**
 * Esquema para DTO de usuario
 */
export const UserDTOSchema = UserSchema.omit({
  metadata: true,
}).extend({
  businessName: z.string().optional(),
  fullName: z.string().optional(),
});

/**
 * Esquema base para negocio
 */
export const BaseBusinessSchema = z.object({
  id: UUIDSchema,
  name: BusinessNameSchema,
  email: EmailSchema,
  phone: ChileanPhoneSchema,
  status: BusinessStatusSchema,
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquema para información del negocio
 */
export const BusinessInfoSchema = z.object({
  description: z.string().max(1000, 'Descripción no puede exceder 1000 caracteres').optional(),
  website: URLSchema,
  logo: URLSchema,
  industry: z.string().max(100).optional(),
  size: z.enum(['1-10', '11-50', '51-200', '201-500', '500+']).optional(),
  foundedYear: z.number().int().min(1800).max(new Date().getFullYear()).optional(),
  taxId: z.string().max(50).optional(),
  registrationNumber: z.string().max(50).optional(),
});

/**
 * Esquema para configuración del negocio
 */
export const BusinessSettingsSchema = z.object({
  timezone: TimezoneSchema,
  language: LanguageSchema,
  currency: CurrencySchema,
  dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']).default('DD/MM/YYYY'),
  timeFormat: z.enum(['12h', '24h']).default('24h'),
  workingHours: z.record(DayOfWeekSchema, WorkingHoursSchema),
  holidays: z.array(z.object({
    date: DateStringSchema,
    name: z.string().max(100),
    recurring: z.boolean().default(false),
  })).default([]),
  notifications: NotificationSettingsSchema,
  features: z.object({
    whatsappIntegration: z.boolean().default(false),
    smsNotifications: z.boolean().default(false),
    emailNotifications: z.boolean().default(true),
    analytics: z.boolean().default(true),
    multipleQueues: z.boolean().default(true),
    reservations: z.boolean().default(false),
    priorities: z.boolean().default(false),
  }),
});

/**
 * Esquema completo para negocio
 */
export const BusinessSchema = BaseBusinessSchema.extend({
  ownerId: UUIDSchema,
  address: AddressSchema.optional(),
  info: BusinessInfoSchema.optional(),
  settings: BusinessSettingsSchema.optional(),
  tags: TagsSchema,
  metadata: MetadataSchema,
});

/**
 * Esquema para DTO de negocio
 */
export const BusinessDTOSchema = BusinessSchema.omit({
  metadata: true,
}).extend({
  ownerName: z.string().optional(),
  totalUsers: z.number().int().min(0).optional(),
  totalQueues: z.number().int().min(0).optional(),
});

/**
 * Esquema para suscripción
 */
export const SubscriptionSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  plan: SubscriptionPlanSchema,
  status: SubscriptionStatusSchema,
  startDate: DateStringSchema,
  endDate: DateStringSchema.optional(),
  trialEndDate: DateStringSchema.optional(),
  billing: BillingConfigSchema,
  limits: PlanLimitsSchema,
  features: z.array(z.string()).default([]),
  usage: z.object({
    queues: z.number().int().min(0).default(0),
    users: z.number().int().min(0).default(0),
    customers: z.number().int().min(0).default(0),
    storageUsed: z.number().min(0).default(0),
  }),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});

/**
 * Esquemas para requests de autenticación
 */
export const RegisterRequestSchema = z.object({
  email: EmailSchema,
  password: PasswordSchema,
  firstName: NameSchema,
  lastName: NameSchema,
  businessName: BusinessNameSchema,
  phone: ChileanPhoneSchema,
  acceptTerms: z.boolean().refine(val => val === true, {
    message: 'Debe aceptar los términos y condiciones'
  }),
  marketingConsent: z.boolean().default(false),
});

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1, 'Contraseña requerida'),
  rememberMe: z.boolean().default(false),
  twoFactorCode: z.string().length(6).optional(),
});

export const ForgotPasswordRequestSchema = z.object({
  email: EmailSchema,
});

export const ResetPasswordRequestSchema = z.object({
  token: z.string().min(1, 'Token requerido'),
  password: PasswordSchema,
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
});

export const ChangePasswordRequestSchema = z.object({
  currentPassword: z.string().min(1, 'Contraseña actual requerida'),
  newPassword: PasswordSchema,
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  message: 'Las contraseñas no coinciden',
  path: ['confirmPassword']
});

/**
 * Esquemas para requests de creación
 */
export const CreateUserRequestSchema = z.object({
  email: EmailSchema,
  firstName: NameSchema,
  lastName: NameSchema,
  role: UserRoleSchema,
  phone: ChileanPhoneSchema.optional(),
  sendInvitation: z.boolean().default(true),
  permissions: z.array(z.string()).default([]),
});

export const CreateBusinessRequestSchema = z.object({
  name: BusinessNameSchema,
  email: EmailSchema,
  phone: ChileanPhoneSchema,
  address: AddressSchema.optional(),
  info: BusinessInfoSchema.partial().optional(),
  settings: BusinessSettingsSchema.partial().optional(),
  tags: TagsSchema,
});

/**
 * Esquemas para requests de actualización
 */
export const UpdateUserRequestSchema = z.object({
  firstName: NameSchema.optional(),
  lastName: NameSchema.optional(),
  phone: ChileanPhoneSchema.optional(),
  role: UserRoleSchema.optional(),
  status: UserStatusSchema.optional(),
  profile: UserProfileSchema.partial().optional(),
  permissions: z.array(z.string()).optional(),
});

export const UpdateBusinessRequestSchema = z.object({
  name: BusinessNameSchema.optional(),
  email: EmailSchema.optional(),
  phone: ChileanPhoneSchema.optional(),
  status: BusinessStatusSchema.optional(),
  address: AddressSchema.optional(),
  info: BusinessInfoSchema.partial().optional(),
  settings: BusinessSettingsSchema.partial().optional(),
  tags: TagsSchema.optional(),
});

/**
 * Esquemas para filtros y búsquedas
 */
export const UserFiltersSchema = SearchSchema.extend({
  role: UserRoleSchema.optional(),
  status: UserStatusSchema.optional(),
  businessId: UUIDSchema.optional(),
  createdAfter: DateStringSchema.optional(),
  createdBefore: DateStringSchema.optional(),
  lastLoginAfter: DateStringSchema.optional(),
  lastLoginBefore: DateStringSchema.optional(),
});

export const BusinessFiltersSchema = SearchSchema.extend({
  status: BusinessStatusSchema.optional(),
  industry: z.string().optional(),
  size: z.enum(['1-10', '11-50', '51-200', '201-500', '500+']).optional(),
  plan: SubscriptionPlanSchema.optional(),
  createdAfter: DateStringSchema.optional(),
  createdBefore: DateStringSchema.optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * Esquemas para invitaciones
 */
export const InvitationSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  email: EmailSchema,
  role: UserRoleSchema,
  invitedBy: UUIDSchema,
  status: z.enum(['pending', 'accepted', 'expired', 'cancelled']),
  token: z.string(),
  expiresAt: DateStringSchema,
  createdAt: DateStringSchema,
  acceptedAt: DateStringSchema.optional(),
});

export const SendInvitationRequestSchema = z.object({
  email: EmailSchema,
  role: UserRoleSchema,
  message: z.string().max(500).optional(),
});

export const AcceptInvitationRequestSchema = z.object({
  token: z.string().min(1, 'Token requerido'),
  firstName: NameSchema,
  lastName: NameSchema,
  password: PasswordSchema,
  phone: ChileanPhoneSchema.optional(),
});

/**
 * Esquemas para configuración de dos factores
 */
export const TwoFactorSetupSchema = z.object({
  secret: z.string(),
  qrCode: z.string(),
  backupCodes: z.array(z.string().length(8)),
});

export const EnableTwoFactorRequestSchema = z.object({
  code: z.string().length(6, 'Código debe tener 6 dígitos'),
});

export const DisableTwoFactorRequestSchema = z.object({
  password: z.string().min(1, 'Contraseña requerida'),
  code: z.string().length(6, 'Código debe tener 6 dígitos'),
});

/**
 * Esquemas para sesiones
 */
export const SessionSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  token: z.string(),
  refreshToken: z.string(),
  userAgent: z.string().optional(),
  ip: z.string().optional(),
  location: z.string().optional(),
  isActive: z.boolean(),
  expiresAt: DateStringSchema,
  createdAt: DateStringSchema,
  lastUsedAt: DateStringSchema,
});

/**
 * Esquemas para logs de actividad
 */
export const ActivityLogSchema = z.object({
  id: UUIDSchema,
  userId: UUIDSchema,
  businessId: UUIDSchema.optional(),
  action: z.string(),
  resource: z.string(),
  resourceId: UUIDSchema.optional(),
  details: MetadataSchema,
  ip: z.string().optional(),
  userAgent: z.string().optional(),
  timestamp: DateStringSchema,
});

/**
 * Esquemas para preferencias de usuario
 */
export const UserPreferencesSchema = z.object({
  userId: UUIDSchema,
  dashboard: z.object({
    layout: z.enum(['grid', 'list']).default('grid'),
    widgets: z.array(z.string()).default([]),
    refreshInterval: z.number().int().min(5).max(300).default(30), // segundos
  }),
  queues: z.object({
    defaultView: z.enum(['table', 'cards', 'timeline']).default('table'),
    autoRefresh: z.boolean().default(true),
    soundNotifications: z.boolean().default(true),
    showEstimatedTime: z.boolean().default(true),
  }),
  notifications: NotificationSettingsSchema,
  accessibility: z.object({
    highContrast: z.boolean().default(false),
    largeText: z.boolean().default(false),
    reduceMotion: z.boolean().default(false),
    screenReader: z.boolean().default(false),
  }),
});

/**
 * Esquemas para configuración de plan
 */
export const PlanConfigSchema = z.object({
  plan: SubscriptionPlanSchema,
  features: z.array(z.string()),
  limits: PlanLimitsSchema,
  pricing: z.object({
    monthly: z.number().min(0),
    yearly: z.number().min(0),
    currency: CurrencySchema,
  }),
  trial: z.object({
    enabled: z.boolean(),
    days: z.number().int().min(1).max(90),
  }).optional(),
});

/**
 * Esquemas para facturación
 */
export const InvoiceSchema = z.object({
  id: UUIDSchema,
  businessId: UUIDSchema,
  subscriptionId: UUIDSchema,
  number: z.string(),
  status: z.enum(['draft', 'sent', 'paid', 'overdue', 'cancelled']),
  amount: z.number().min(0),
  currency: CurrencySchema,
  issueDate: DateStringSchema,
  dueDate: DateStringSchema,
  paidDate: DateStringSchema.optional(),
  items: z.array(z.object({
    description: z.string(),
    quantity: z.number().min(0),
    unitPrice: z.number().min(0),
    total: z.number().min(0),
  })),
  taxes: z.array(z.object({
    name: z.string(),
    rate: z.number().min(0).max(100),
    amount: z.number().min(0),
  })).default([]),
  subtotal: z.number().min(0),
  total: z.number().min(0),
  createdAt: DateStringSchema,
  updatedAt: DateStringSchema,
});
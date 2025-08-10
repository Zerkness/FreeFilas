// src/shared/schemas/common.schemas.ts
// Esquemas de validación comunes reutilizables

import { z } from 'zod';

/**
 * Validación de UUID
 */
export const UUIDSchema = z.string().uuid('ID debe ser un UUID válido');

/**
 * Validación de email
 */
export const EmailSchema = z.string().email('Email inválido').toLowerCase();

/**
 * Validación de teléfono chileno
 */
export const ChileanPhoneSchema = z.string()
  .regex(/^\+569\d{8}$/, 'Formato de teléfono inválido. Debe ser +569XXXXXXXX')
  .describe('Número de teléfono chileno con formato +569XXXXXXXX');

/**
 * Validación de contraseña segura
 */
export const PasswordSchema = z.string()
  .min(8, 'Contraseña debe tener al menos 8 caracteres')
  .max(128, 'Contraseña no puede exceder 128 caracteres')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 
    'Contraseña debe contener al menos una minúscula, una mayúscula y un número');

/**
 * Validación de nombre
 */
export const NameSchema = z.string()
  .min(2, 'Nombre debe tener al menos 2 caracteres')
  .max(100, 'Nombre no puede exceder 100 caracteres')
  .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/, 'Nombre solo puede contener letras y espacios')
  .transform(val => val.trim());

/**
 * Validación de nombre de negocio
 */
export const BusinessNameSchema = z.string()
  .min(2, 'Nombre del negocio debe tener al menos 2 caracteres')
  .max(200, 'Nombre del negocio no puede exceder 200 caracteres')
  .transform(val => val.trim());

/**
 * Validación de URL
 */
export const URLSchema = z.string().url('URL inválida').optional();

/**
 * Validación de fecha ISO
 */
export const DateStringSchema = z.string().datetime('Fecha debe estar en formato ISO');

/**
 * Validación de fecha
 */
export const DateSchema = z.date();

/**
 * Validación de paginación
 */
export const PaginationSchema = z.object({
  page: z.number().int().min(1, 'Página debe ser mayor a 0').default(1),
  limit: z.number().int().min(1, 'Límite debe ser mayor a 0').max(100, 'Límite no puede exceder 100').default(10),
});

/**
 * Validación de búsqueda
 */
export const SearchSchema = z.object({
  search: z.string().min(1, 'Término de búsqueda no puede estar vacío').max(100, 'Término de búsqueda no puede exceder 100 caracteres').optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

/**
 * Validación de rango de fechas
 */
export const DateRangeSchema = z.object({
  startDate: DateSchema.optional(),
  endDate: DateSchema.optional(),
}).refine(data => {
  if (data.startDate && data.endDate) {
    return data.startDate <= data.endDate;
  }
  return true;
}, {
  message: 'Fecha de inicio debe ser anterior a fecha de fin',
  path: ['endDate']
});

/**
 * Validación de coordenadas geográficas
 */
export const CoordinatesSchema = z.object({
  latitude: z.number().min(-90, 'Latitud debe estar entre -90 y 90').max(90, 'Latitud debe estar entre -90 y 90'),
  longitude: z.number().min(-180, 'Longitud debe estar entre -180 y 180').max(180, 'Longitud debe estar entre -180 y 180'),
});

/**
 * Validación de dirección
 */
export const AddressSchema = z.object({
  street: z.string().min(5, 'Dirección debe tener al menos 5 caracteres').max(200, 'Dirección no puede exceder 200 caracteres'),
  city: z.string().min(2, 'Ciudad debe tener al menos 2 caracteres').max(100, 'Ciudad no puede exceder 100 caracteres'),
  state: z.string().min(2, 'Estado/Región debe tener al menos 2 caracteres').max(100, 'Estado/Región no puede exceder 100 caracteres'),
  country: z.string().min(2, 'País debe tener al menos 2 caracteres').max(100, 'País no puede exceder 100 caracteres').default('Chile'),
  postalCode: z.string().min(3, 'Código postal debe tener al menos 3 caracteres').max(20, 'Código postal no puede exceder 20 caracteres'),
  coordinates: CoordinatesSchema.optional(),
});

/**
 * Validación de timezone
 */
export const TimezoneSchema = z.string()
  .refine(tz => {
    try {
      Intl.DateTimeFormat(undefined, { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  }, 'Timezone inválido')
  .default('America/Santiago');

/**
 * Validación de idioma
 */
export const LanguageSchema = z.enum(['es', 'en', 'pt']).default('es');

/**
 * Validación de moneda
 */
export const CurrencySchema = z.enum(['CLP', 'USD', 'EUR']).default('CLP');

/**
 * Validación de horario (HH:mm)
 */
export const TimeSchema = z.string()
  .regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Horario debe estar en formato HH:mm')
  .describe('Horario en formato HH:mm (24 horas)');

/**
 * Validación de día de la semana
 */
export const DayOfWeekSchema = z.enum([
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
]);

/**
 * Validación de horario de trabajo
 */
export const WorkingHoursSchema = z.object({
  isOpen: z.boolean(),
  openTime: TimeSchema,
  closeTime: TimeSchema,
}).refine(data => {
  if (data.isOpen) {
    const [openHour, openMin] = data.openTime.split(':').map(Number);
    const [closeHour, closeMin] = data.closeTime.split(':').map(Number);
    const openMinutes = openHour * 60 + openMin;
    const closeMinutes = closeHour * 60 + closeMin;
    return openMinutes < closeMinutes;
  }
  return true;
}, {
  message: 'Hora de apertura debe ser anterior a hora de cierre',
  path: ['closeTime']
});

/**
 * Validación de configuración de notificaciones
 */
export const NotificationSettingsSchema = z.object({
  email: z.boolean().default(true),
  push: z.boolean().default(true),
  sms: z.boolean().default(false),
  desktop: z.boolean().default(true),
});

/**
 * Validación de metadatos genéricos
 */
export const MetadataSchema = z.record(z.string(), z.any()).optional();

/**
 * Validación de tags
 */
export const TagsSchema = z.array(z.string().min(1).max(50)).max(10, 'No puede tener más de 10 tags').default([]);

/**
 * Validación de color hexadecimal
 */
export const ColorSchema = z.string()
  .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, 'Color debe estar en formato hexadecimal (#RRGGBB o #RGB)')
  .optional();

/**
 * Validación de porcentaje
 */
export const PercentageSchema = z.number()
  .min(0, 'Porcentaje no puede ser negativo')
  .max(100, 'Porcentaje no puede exceder 100');

/**
 * Validación de duración en minutos
 */
export const DurationMinutesSchema = z.number()
  .int('Duración debe ser un número entero')
  .min(1, 'Duración debe ser al menos 1 minuto')
  .max(1440, 'Duración no puede exceder 24 horas (1440 minutos)');

/**
 * Validación de capacidad
 */
export const CapacitySchema = z.number()
  .int('Capacidad debe ser un número entero')
  .min(1, 'Capacidad debe ser al menos 1')
  .max(10000, 'Capacidad no puede exceder 10,000');

/**
 * Validación de posición en fila
 */
export const PositionSchema = z.number()
  .int('Posición debe ser un número entero')
  .min(1, 'Posición debe ser al menos 1');

/**
 * Validación de archivo base64
 */
export const Base64FileSchema = z.string()
  .regex(/^data:[a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+;base64,/, 'Archivo debe estar en formato base64 válido')
  .optional();

/**
 * Validación de límites de plan
 */
export const PlanLimitsSchema = z.object({
  maxQueues: CapacitySchema,
  maxCustomersPerQueue: CapacitySchema,
  maxUsers: CapacitySchema,
  storageGB: z.number().min(0.1).max(1000),
});

/**
 * Validación de configuración de facturación
 */
export const BillingConfigSchema = z.object({
  amount: z.number().min(0, 'Monto no puede ser negativo'),
  currency: CurrencySchema,
  interval: z.enum(['monthly', 'yearly']),
  nextBillingDate: DateSchema.optional(),
});

/**
 * Esquema para validar archivos subidos
 */
export const FileUploadSchema = z.object({
  filename: z.string().min(1, 'Nombre de archivo requerido'),
  mimeType: z.string().min(1, 'Tipo de archivo requerido'),
  size: z.number().min(1, 'Tamaño de archivo debe ser mayor a 0').max(10 * 1024 * 1024, 'Archivo no puede exceder 10MB'),
  data: z.string().min(1, 'Datos de archivo requeridos'),
});

/**
 * Validación de configuración de tema
 */
export const ThemeConfigSchema = z.object({
  theme: z.enum(['light', 'dark', 'auto']).default('light'),
  primaryColor: ColorSchema,
  secondaryColor: ColorSchema,
});
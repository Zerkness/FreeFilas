// src/shared/utils/validation.utils.ts
// Utilidades de validación compartidas

import { VALIDATION_PATTERNS, VALIDATION_LENGTHS, VALIDATION_NUMBERS } from '../constants/validation.constants';

/**
 * Valida si un email es válido
 */
export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  
  const trimmedEmail = email.trim().toLowerCase();
  
  // Verificar longitud
  if (trimmedEmail.length < VALIDATION_LENGTHS.EMAIL.min || 
      trimmedEmail.length > VALIDATION_LENGTHS.EMAIL.max) {
    return false;
  }
  
  // Verificar formato
  return VALIDATION_PATTERNS.EMAIL.test(trimmedEmail);
}

/**
 * Valida si un número de teléfono chileno es válido
 */
export function validatePhone(phone: string, country: string = 'CL'): boolean {
  if (!phone || typeof phone !== 'string') return false;
  
  const cleanPhone = phone.replace(/[\s\-\(\)]/g, '');
  
  if (country === 'CL') {
    return VALIDATION_PATTERNS.PHONE_CHILE.test(cleanPhone);
  }
  
  return VALIDATION_PATTERNS.PHONE_INTERNATIONAL.test(cleanPhone);
}

/**
 * Valida la fortaleza de una contraseña
 */
export function validatePassword(password: string, strength: 'weak' | 'medium' | 'strong' = 'medium'): {
  isValid: boolean;
  errors: string[];
  score: number;
} {
  const errors: string[] = [];
  let score = 0;
  
  if (!password || typeof password !== 'string') {
    return { isValid: false, errors: ['Contraseña requerida'], score: 0 };
  }
  
  // Verificar longitud mínima
  if (password.length < VALIDATION_LENGTHS.PASSWORD.min) {
    errors.push(`Debe tener al menos ${VALIDATION_LENGTHS.PASSWORD.min} caracteres`);
  } else {
    score += 1;
  }
  
  // Verificar longitud máxima
  if (password.length > VALIDATION_LENGTHS.PASSWORD.max) {
    errors.push(`No puede tener más de ${VALIDATION_LENGTHS.PASSWORD.max} caracteres`);
  }
  
  // Verificar mayúsculas
  if (!/[A-Z]/.test(password)) {
    if (strength !== 'weak') {
      errors.push('Debe contener al menos una letra mayúscula');
    }
  } else {
    score += 1;
  }
  
  // Verificar minúsculas
  if (!/[a-z]/.test(password)) {
    if (strength !== 'weak') {
      errors.push('Debe contener al menos una letra minúscula');
    }
  } else {
    score += 1;
  }
  
  // Verificar números
  if (!/\d/.test(password)) {
    if (strength !== 'weak') {
      errors.push('Debe contener al menos un número');
    }
  } else {
    score += 1;
  }
  
  // Verificar caracteres especiales
  if (!/[@$!%*?&]/.test(password)) {
    if (strength === 'strong') {
      errors.push('Debe contener al menos un carácter especial (@$!%*?&)');
    }
  } else {
    score += 1;
  }
  
  // Verificar patrones comunes débiles
  const weakPatterns = [
    /123456/,
    /password/i,
    /qwerty/i,
    /(.)\1{2,}/, // Caracteres repetidos
  ];
  
  for (const pattern of weakPatterns) {
    if (pattern.test(password)) {
      errors.push('La contraseña contiene patrones comunes débiles');
      score -= 1;
      break;
    }
  }
  
  const isValid = errors.length === 0;
  
  return {
    isValid,
    errors,
    score: Math.max(0, Math.min(5, score)),
  };
}

/**
 * Valida si un UUID es válido
 */
export function validateUUID(uuid: string): boolean {
  if (!uuid || typeof uuid !== 'string') return false;
  return VALIDATION_PATTERNS.UUID.test(uuid);
}

/**
 * Valida si una URL es válida
 */
export function validateUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  
  try {
    new URL(url);
    return VALIDATION_PATTERNS.URL.test(url);
  } catch {
    return false;
  }
}

/**
 * Valida si un RUT chileno es válido
 */
export function validateRUT(rut: string): boolean {
  if (!rut || typeof rut !== 'string') return false;
  
  // Limpiar el RUT
  const cleanRUT = rut.replace(/[^0-9kK]/g, '');
  
  if (cleanRUT.length < 8 || cleanRUT.length > 9) return false;
  
  const body = cleanRUT.slice(0, -1);
  const dv = cleanRUT.slice(-1).toLowerCase();
  
  // Calcular dígito verificador
  let sum = 0;
  let multiplier = 2;
  
  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  
  const remainder = sum % 11;
  const calculatedDV = remainder < 2 ? remainder.toString() : 'k';
  
  return dv === calculatedDV;
}

/**
 * Valida si un nombre es válido
 */
export function validateName(name: string): boolean {
  if (!name || typeof name !== 'string') return false;
  
  const trimmedName = name.trim();
  
  // Verificar longitud
  if (trimmedName.length < VALIDATION_LENGTHS.FIRST_NAME.min || 
      trimmedName.length > VALIDATION_LENGTHS.FIRST_NAME.max) {
    return false;
  }
  
  // Verificar formato
  return VALIDATION_PATTERNS.NAME.test(trimmedName);
}

/**
 * Valida si un número está dentro de un rango
 */
export function validateNumberRange(value: number, min: number, max: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= min && value <= max;
}

/**
 * Valida si una fecha es válida
 */
export function validateDate(date: string | Date): boolean {
  if (!date) return false;
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  return dateObj instanceof Date && !isNaN(dateObj.getTime());
}

/**
 * Valida si una fecha está en el futuro
 */
export function validateFutureDate(date: string | Date): boolean {
  if (!validateDate(date)) return false;
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  
  return dateObj.getTime() > now.getTime();
}

/**
 * Valida si una fecha está en el pasado
 */
export function validatePastDate(date: string | Date): boolean {
  if (!validateDate(date)) return false;
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  
  return dateObj.getTime() < now.getTime();
}

/**
 * Valida si un color hexadecimal es válido
 */
export function validateHexColor(color: string): boolean {
  if (!color || typeof color !== 'string') return false;
  return VALIDATION_PATTERNS.COLOR_HEX.test(color);
}

/**
 * Valida si un archivo tiene un tipo permitido
 */
export function validateFileType(filename: string, allowedTypes: string[]): boolean {
  if (!filename || !allowedTypes || allowedTypes.length === 0) return false;
  
  const extension = filename.toLowerCase().split('.').pop();
  if (!extension) return false;
  
  return allowedTypes.some(type => type.toLowerCase().includes(extension));
}

/**
 * Valida si un archivo tiene un tamaño permitido
 */
export function validateFileSize(sizeInBytes: number, maxSizeInMB: number): boolean {
  if (typeof sizeInBytes !== 'number' || typeof maxSizeInMB !== 'number') return false;
  
  const maxSizeInBytes = maxSizeInMB * 1024 * 1024;
  return sizeInBytes <= maxSizeInBytes;
}

/**
 * Sanitiza una cadena de texto
 */
export function sanitizeInput(input: string, options: {
  allowHtml?: boolean;
  maxLength?: number;
  trimWhitespace?: boolean;
} = {}): string {
  if (!input || typeof input !== 'string') return '';
  
  let sanitized = input;
  
  // Remover espacios en blanco si está habilitado
  if (options.trimWhitespace !== false) {
    sanitized = sanitized.trim();
  }
  
  // Remover HTML si no está permitido
  if (!options.allowHtml) {
    sanitized = sanitized.replace(/<[^>]*>/g, '');
  }
  
  // Limitar longitud
  if (options.maxLength && sanitized.length > options.maxLength) {
    sanitized = sanitized.substring(0, options.maxLength);
  }
  
  // Remover caracteres de control
  sanitized = sanitized.replace(/[\x00-\x1F\x7F]/g, '');
  
  return sanitized;
}

/**
 * Valida múltiples campos usando un esquema
 */
export function validateFields(data: Record<string, unknown>, schema: Record<string, {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'email' | 'phone' | 'url' | 'uuid';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  custom?: (value: unknown) => boolean | string;
}>): {
  isValid: boolean;
  errors: Record<string, string[]>;
} {
  const errors: Record<string, string[]> = {};
  
  for (const [field, rules] of Object.entries(schema)) {
    const value = data[field];
    const fieldErrors: string[] = [];
    
    // Verificar si es requerido
    if (rules.required && (value === undefined || value === null || value === '')) {
      fieldErrors.push('Este campo es obligatorio');
      continue;
    }
    
    // Si no es requerido y está vacío, saltar validaciones
    if (!rules.required && (value === undefined || value === null || value === '')) {
      continue;
    }
    
    // Validar tipo
    if (rules.type) {
      switch (rules.type) {
        case 'string':
          if (typeof value !== 'string') {
            fieldErrors.push('Debe ser una cadena de texto');
          }
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            fieldErrors.push('Debe ser un número válido');
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean') {
            fieldErrors.push('Debe ser verdadero o falso');
          }
          break;
        case 'email':
          if (!validateEmail(value)) {
            fieldErrors.push('Debe ser un email válido');
          }
          break;
        case 'phone':
          if (!validatePhone(value)) {
            fieldErrors.push('Debe ser un teléfono válido');
          }
          break;
        case 'url':
          if (!validateUrl(value)) {
            fieldErrors.push('Debe ser una URL válida');
          }
          break;
        case 'uuid':
          if (!validateUUID(value)) {
            fieldErrors.push('Debe ser un UUID válido');
          }
          break;
      }
    }
    
    // Validar longitud para strings
    if (typeof value === 'string') {
      if (rules.minLength && value.length < rules.minLength) {
        fieldErrors.push(`Debe tener al menos ${rules.minLength} caracteres`);
      }
      if (rules.maxLength && value.length > rules.maxLength) {
        fieldErrors.push(`No puede tener más de ${rules.maxLength} caracteres`);
      }
    }
    
    // Validar rango para números
    if (typeof value === 'number') {
      if (rules.min !== undefined && value < rules.min) {
        fieldErrors.push(`Debe ser mayor o igual a ${rules.min}`);
      }
      if (rules.max !== undefined && value > rules.max) {
        fieldErrors.push(`Debe ser menor o igual a ${rules.max}`);
      }
    }
    
    // Validar patrón
    if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
      fieldErrors.push('El formato no es válido');
    }
    
    // Validación personalizada
    if (rules.custom) {
      const customResult = rules.custom(value);
      if (customResult !== true) {
        fieldErrors.push(typeof customResult === 'string' ? customResult : 'Valor inválido');
      }
    }
    
    if (fieldErrors.length > 0) {
      errors[field] = fieldErrors;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Valida si un objeto tiene todas las propiedades requeridas
 */
export function validateRequiredFields(obj: Record<string, unknown>, requiredFields: string[]): {
  isValid: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];
  
  for (const field of requiredFields) {
    if (obj[field] === undefined || obj[field] === null || obj[field] === '') {
      missingFields.push(field);
    }
  }
  
  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
}

/**
 * Valida si un valor está en una lista de valores permitidos
 */
export function validateEnum<T>(value: T, allowedValues: T[]): boolean {
  return allowedValues.includes(value);
}

/**
 * Valida si un array tiene elementos únicos
 */
export function validateUniqueArray<T>(array: T[], keyExtractor?: (item: T) => unknown): boolean {
  if (!Array.isArray(array)) return false;
  
  const seen = new Set();
  
  for (const item of array) {
    const key = keyExtractor ? keyExtractor(item) : item;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
  }
  
  return true;
}

/**
 * Valida si un array tiene una longitud específica
 */
export function validateArrayLength<T>(array: T[], min?: number, max?: number): boolean {
  if (!Array.isArray(array)) return false;
  
  if (min !== undefined && array.length < min) return false;
  if (max !== undefined && array.length > max) return false;
  
  return true;
}

/**
 * Valida coordenadas geográficas
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  return validateNumberRange(lat, VALIDATION_NUMBERS.LATITUDE.min, VALIDATION_NUMBERS.LATITUDE.max) &&
         validateNumberRange(lng, VALIDATION_NUMBERS.LONGITUDE.min, VALIDATION_NUMBERS.LONGITUDE.max);
}

/**
 * Valida un código postal chileno
 */
export function validatePostalCode(postalCode: string, country: string = 'CL'): boolean {
  if (!postalCode || typeof postalCode !== 'string') return false;
  
  if (country === 'CL') {
    return VALIDATION_PATTERNS.POSTAL_CODE_CHILE.test(postalCode);
  }
  
  // Para otros países, validación básica
  return /^[0-9A-Za-z\s\-]{3,10}$/.test(postalCode);
}

/**
 * Valida un timezone
 */
export function validateTimezone(timezone: string): boolean {
  if (!timezone || typeof timezone !== 'string') return false;
  
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch {
    return false;
  }
}

/**
 * Valida un código de idioma
 */
export function validateLanguageCode(languageCode: string): boolean {
  if (!languageCode || typeof languageCode !== 'string') return false;
  return VALIDATION_PATTERNS.LANGUAGE_CODE.test(languageCode);
}

/**
 * Valida un código de país
 */
export function validateCountryCode(countryCode: string): boolean {
  if (!countryCode || typeof countryCode !== 'string') return false;
  return VALIDATION_PATTERNS.COUNTRY_CODE.test(countryCode);
}
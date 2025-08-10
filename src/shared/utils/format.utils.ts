// src/shared/utils/format.utils.ts
// Utilidades de formato compartidas

import { BUSINESS_LOCALIZATION } from '../constants/business.constants';

/**
 * Formatea un número como moneda
 */
export function formatCurrency(
  amount: number,
  currency: string = 'CLP',
  locale: string = 'es-CL'
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'CLP' ? 0 : 2,
      maximumFractionDigits: currency === 'CLP' ? 0 : 2,
    }).format(amount);
  } catch (error) {
    // Fallback para monedas no soportadas
    const symbol = getCurrencySymbol(currency);
    return `${symbol}${amount.toLocaleString(locale)}`;
  }
}

/**
 * Obtiene el símbolo de una moneda
 */
function getCurrencySymbol(currency: string): string {
  const symbols: Record<string, string> = {
    CLP: '$',
    USD: '$',
    EUR: '€',
    BRL: 'R$',
    ARS: '$',
    PEN: 'S/',
    COP: '$',
    MXN: '$',
  };
  
  return symbols[currency] || currency;
}

/**
 * Formatea un número de teléfono
 */
export function formatPhone(phone: string, country: string = 'CL'): string {
  if (!phone) return '';
  
  // Limpiar el número
  const cleanPhone = phone.replace(/[^\d+]/g, '');
  
  if (country === 'CL') {
    // Formato chileno: +56 9 1234 5678
    const match = cleanPhone.match(/^(\+?56)?([2-9])(\d{4})(\d{4})$/);
    if (match) {
      const [, , area, first, second] = match;
      return `+56 ${area} ${first} ${second}`;
    }
  }
  
  // Formato internacional genérico
  if (cleanPhone.startsWith('+')) {
    return cleanPhone.replace(/(\+\d{1,3})(\d{3})(\d{3})(\d+)/, '$1 $2 $3 $4');
  }
  
  return cleanPhone;
}

/**
 * Formatea una fecha
 */
export function formatDate(
  date: string | Date,
  format: 'short' | 'long' | 'medium' | 'full' = 'short',
  locale: string = 'es-CL'
): string {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  const options: Intl.DateTimeFormatOptions = {
    short: { day: '2-digit', month: '2-digit', year: 'numeric' },
    medium: { day: '2-digit', month: 'short', year: 'numeric' },
    long: { day: '2-digit', month: 'long', year: 'numeric' },
    full: { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' },
  }[format];
  
  try {
    return new Intl.DateTimeFormat(locale, options).format(dateObj);
  } catch (error) {
    // Fallback
    return dateObj.toLocaleDateString(locale);
  }
}

/**
 * Formatea una hora
 */
export function formatTime(
  time: string | Date,
  format: '12h' | '24h' = '24h',
  locale: string = 'es-CL'
): string {
  if (!time) return '';
  
  const timeObj = typeof time === 'string' ? new Date(`1970-01-01T${time}`) : time;
  
  if (isNaN(timeObj.getTime())) return '';
  
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: format === '12h',
  };
  
  try {
    return new Intl.DateTimeFormat(locale, options).format(timeObj);
  } catch (error) {
    // Fallback
    return timeObj.toLocaleTimeString(locale, options);
  }
}

/**
 * Formatea fecha y hora juntas
 */
export function formatDateTime(
  dateTime: string | Date,
  dateFormat: 'short' | 'long' | 'medium' = 'short',
  timeFormat: '12h' | '24h' = '24h',
  locale: string = 'es-CL'
): string {
  if (!dateTime) return '';
  
  const dateTimeObj = typeof dateTime === 'string' ? new Date(dateTime) : dateTime;
  
  if (isNaN(dateTimeObj.getTime())) return '';
  
  const datePart = formatDate(dateTimeObj, dateFormat, locale);
  const timePart = formatTime(dateTimeObj, timeFormat, locale);
  
  return `${datePart} ${timePart}`;
}

/**
 * Formatea una duración en minutos a texto legible
 */
export function formatDuration(minutes: number, locale: string = 'es-CL'): string {
  if (typeof minutes !== 'number' || minutes < 0) return '';
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  const translations = {
    'es-CL': {
      hour: 'hora',
      hours: 'horas',
      minute: 'minuto',
      minutes: 'minutos',
      and: 'y',
    },
    'en-US': {
      hour: 'hour',
      hours: 'hours',
      minute: 'minute',
      minutes: 'minutes',
      and: 'and',
    },
  };
  
  const t = translations[locale as keyof typeof translations] || translations['es-CL'];
  
  if (hours === 0) {
    return `${remainingMinutes} ${remainingMinutes === 1 ? t.minute : t.minutes}`;
  }
  
  if (remainingMinutes === 0) {
    return `${hours} ${hours === 1 ? t.hour : t.hours}`;
  }
  
  return `${hours} ${hours === 1 ? t.hour : t.hours} ${t.and} ${remainingMinutes} ${remainingMinutes === 1 ? t.minute : t.minutes}`;
}

/**
 * Formatea un tiempo relativo (hace X tiempo)
 */
export function formatRelativeTime(
  date: string | Date,
  locale: string = 'es-CL'
): string {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);
  
  const intervals = {
    'es-CL': {
      year: { value: 31536000, singular: 'año', plural: 'años' },
      month: { value: 2592000, singular: 'mes', plural: 'meses' },
      week: { value: 604800, singular: 'semana', plural: 'semanas' },
      day: { value: 86400, singular: 'día', plural: 'días' },
      hour: { value: 3600, singular: 'hora', plural: 'horas' },
      minute: { value: 60, singular: 'minuto', plural: 'minutos' },
      second: { value: 1, singular: 'segundo', plural: 'segundos' },
    },
    'en-US': {
      year: { value: 31536000, singular: 'year', plural: 'years' },
      month: { value: 2592000, singular: 'month', plural: 'months' },
      week: { value: 604800, singular: 'week', plural: 'weeks' },
      day: { value: 86400, singular: 'day', plural: 'days' },
      hour: { value: 3600, singular: 'hour', plural: 'hours' },
      minute: { value: 60, singular: 'minute', plural: 'minutes' },
      second: { value: 1, singular: 'second', plural: 'seconds' },
    },
  };
  
  const localeIntervals = intervals[locale as keyof typeof intervals] || intervals['es-CL'];
  const prefixes = {
    'es-CL': { past: 'hace', future: 'en', now: 'ahora' },
    'en-US': { past: '', future: 'in', now: 'now' },
  };
  
  const localePrefix = prefixes[locale as keyof typeof prefixes] || prefixes['es-CL'];
  
  if (Math.abs(diffInSeconds) < 60) {
    return localePrefix.now;
  }
  
  const isInPast = diffInSeconds > 0;
  const absDiff = Math.abs(diffInSeconds);
  
  for (const [key, interval] of Object.entries(localeIntervals)) {
    const count = Math.floor(absDiff / interval.value);
    if (count >= 1) {
      const unit = count === 1 ? interval.singular : interval.plural;
      if (locale === 'es-CL') {
        return isInPast ? `${localePrefix.past} ${count} ${unit}` : `${localePrefix.future} ${count} ${unit}`;
      } else {
        return isInPast ? `${count} ${unit} ago` : `${localePrefix.future} ${count} ${unit}`;
      }
    }
  }
  
  return localePrefix.now;
}

/**
 * Formatea un tamaño de archivo
 */
export function formatFileSize(bytes: number, locale: string = 'es-CL'): string {
  if (typeof bytes !== 'number' || bytes < 0) return '';
  
  const units = {
    'es-CL': ['bytes', 'KB', 'MB', 'GB', 'TB'],
    'en-US': ['bytes', 'KB', 'MB', 'GB', 'TB'],
  };
  
  const localeUnits = units[locale as keyof typeof units] || units['es-CL'];
  
  if (bytes === 0) return `0 ${localeUnits[0]}`;
  
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = bytes / Math.pow(k, i);
  
  return `${size.toFixed(i === 0 ? 0 : 1)} ${localeUnits[i]}`;
}

/**
 * Formatea un porcentaje
 */
export function formatPercentage(
  value: number,
  decimals: number = 1,
  locale: string = 'es-CL'
): string {
  if (typeof value !== 'number') return '';
  
  try {
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value / 100);
  } catch (error) {
    return `${value.toFixed(decimals)}%`;
  }
}

/**
 * Formatea un número con separadores de miles
 */
export function formatNumber(
  value: number,
  decimals: number = 0,
  locale: string = 'es-CL'
): string {
  if (typeof value !== 'number') return '';
  
  try {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  } catch (error) {
    return value.toFixed(decimals);
  }
}

/**
 * Formatea un texto en formato título (Primera Letra Mayúscula)
 */
export function formatTitleCase(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Formatea un texto en formato camelCase
 */
export function formatCamelCase(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase());
}

/**
 * Formatea un texto en formato kebab-case
 */
export function formatKebabCase(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Formatea un texto en formato snake_case
 */
export function formatSnakeCase(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Trunca un texto a una longitud específica
 */
export function truncateText(
  text: string,
  maxLength: number,
  suffix: string = '...'
): string {
  if (!text || typeof text !== 'string') return '';
  
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength - suffix.length) + suffix;
}

/**
 * Formatea un RUT chileno
 */
export function formatRUT(rut: string): string {
  if (!rut || typeof rut !== 'string') return '';
  
  // Limpiar el RUT
  const cleanRUT = rut.replace(/[^0-9kK]/g, '');
  
  if (cleanRUT.length < 8) return rut;
  
  const body = cleanRUT.slice(0, -1);
  const dv = cleanRUT.slice(-1);
  
  // Formatear con puntos
  const formattedBody = body.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
  
  return `${formattedBody}-${dv}`;
}

/**
 * Formatea una dirección
 */
export function formatAddress(address: {
  street?: string;
  number?: string;
  apartment?: string;
  city?: string;
  region?: string;
  country?: string;
  postalCode?: string;
}): string {
  const parts: string[] = [];
  
  if (address.street) {
    let streetPart = address.street;
    if (address.number) {
      streetPart += ` ${address.number}`;
    }
    if (address.apartment) {
      streetPart += `, Depto. ${address.apartment}`;
    }
    parts.push(streetPart);
  }
  
  if (address.city) {
    parts.push(address.city);
  }
  
  if (address.region) {
    parts.push(address.region);
  }
  
  if (address.country) {
    parts.push(address.country);
  }
  
  if (address.postalCode) {
    parts.push(address.postalCode);
  }
  
  return parts.join(', ');
}

/**
 * Formatea coordenadas geográficas
 */
export function formatCoordinates(
  lat: number,
  lng: number,
  precision: number = 6
): string {
  if (typeof lat !== 'number' || typeof lng !== 'number') return '';
  
  const latFormatted = lat.toFixed(precision);
  const lngFormatted = lng.toFixed(precision);
  
  return `${latFormatted}, ${lngFormatted}`;
}

/**
 * Formatea un slug para URLs
 */
export function formatSlug(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remover acentos
    .replace(/[^a-z0-9\s-]/g, '') // Remover caracteres especiales
    .replace(/\s+/g, '-') // Reemplazar espacios con guiones
    .replace(/-+/g, '-') // Remover guiones múltiples
    .replace(/^-+|-+$/g, ''); // Remover guiones al inicio y final
}

/**
 * Formatea un nombre de usuario
 */
export function formatUsername(text: string): string {
  if (!text || typeof text !== 'string') return '';
  
  return text
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/^[._-]+|[._-]+$/g, '')
    .substring(0, 30);
}

/**
 * Formatea texto para mostrar en UI con límite de caracteres
 */
export function formatDisplayText(
  text: string,
  maxLength: number = 50,
  wordBoundary: boolean = true
): string {
  if (!text || typeof text !== 'string') return '';
  
  if (text.length <= maxLength) return text;
  
  if (wordBoundary) {
    const truncated = text.substring(0, maxLength);
    const lastSpace = truncated.lastIndexOf(' ');
    
    if (lastSpace > maxLength * 0.8) {
      return truncated.substring(0, lastSpace) + '...';
    }
  }
  
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Formatea un código de color hexadecimal
 */
export function formatHexColor(color: string): string {
  if (!color || typeof color !== 'string') return '';
  
  // Remover # si existe
  let cleanColor = color.replace('#', '');
  
  // Convertir formato corto a largo (ej: abc -> aabbcc)
  if (cleanColor.length === 3) {
    cleanColor = cleanColor.split('').map(char => char + char).join('');
  }
  
  // Validar que sea hexadecimal válido
  if (!/^[0-9A-Fa-f]{6}$/.test(cleanColor)) {
    return '';
  }
  
  return `#${cleanColor.toUpperCase()}`;
}
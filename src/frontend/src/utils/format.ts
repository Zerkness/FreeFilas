/**
 * Utilidades para formateo de datos y presentación
 */

/**
 * Formatear fecha a string legible
 */
export const formatDate = (
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleDateString('es-ES', options)
}

/**
 * Formatear fecha y hora
 */
export const formatDateTime = (
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleDateString('es-ES', options)
}

/**
 * Formatear hora
 */
export const formatTime = (
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit'
  }
): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date
  return dateObj.toLocaleTimeString('es-ES', options)
}

/**
 * Formatear duración en minutos a string legible
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} min`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (remainingMinutes === 0) {
    return `${hours}h`
  }
  
  return `${hours}h ${remainingMinutes}min`
}

/**
 * Formatear número de teléfono
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remover todos los caracteres no numéricos
  const cleaned = phone.replace(/\D/g, '')
  
  // Formatear según la longitud
  if (cleaned.length === 10) {
    // Formato: (XXX) XXX-XXXX
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    // Formato: +1 (XXX) XXX-XXXX
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`
  }
  
  return phone // Retornar original si no coincide con formatos conocidos
}

/**
 * Formatear moneda
 */
export const formatCurrency = (
  amount: number,
  currency: string = 'USD',
  locale: string = 'es-ES'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency
  }).format(amount)
}

/**
 * Formatear número con separadores de miles
 */
export const formatNumber = (
  number: number,
  locale: string = 'es-ES'
): string => {
  return new Intl.NumberFormat(locale).format(number)
}

/**
 * Formatear porcentaje
 */
export const formatPercentage = (
  value: number,
  decimals: number = 1,
  locale: string = 'es-ES'
): string => {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value / 100)
}

/**
 * Capitalizar primera letra
 */
export const capitalize = (str: string): string => {
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

/**
 * Capitalizar cada palabra
 */
export const capitalizeWords = (str: string): string => {
  if (!str) return str
  return str
    .split(' ')
    .map(word => capitalize(word))
    .join(' ')
}

/**
 * Truncar texto con elipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength - 3) + '...'
}

/**
 * Formatear tamaño de archivo
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * Formatear tiempo relativo (ej: "hace 2 horas")
 */
export const formatRelativeTime = (date: string | Date): string => {
  const now = new Date()
  const targetDate = typeof date === 'string' ? new Date(date) : date
  const diffInSeconds = Math.floor((now.getTime() - targetDate.getTime()) / 1000)
  
  if (diffInSeconds < 60) {
    return 'hace unos segundos'
  }
  
  const diffInMinutes = Math.floor(diffInSeconds / 60)
  if (diffInMinutes < 60) {
    return `hace ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`
  }
  
  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return `hace ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`
  }
  
  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays < 7) {
    return `hace ${diffInDays} día${diffInDays > 1 ? 's' : ''}`
  }
  
  const diffInWeeks = Math.floor(diffInDays / 7)
  if (diffInWeeks < 4) {
    return `hace ${diffInWeeks} semana${diffInWeeks > 1 ? 's' : ''}`
  }
  
  const diffInMonths = Math.floor(diffInDays / 30)
  if (diffInMonths < 12) {
    return `hace ${diffInMonths} mes${diffInMonths > 1 ? 'es' : ''}`
  }
  
  const diffInYears = Math.floor(diffInDays / 365)
  return `hace ${diffInYears} año${diffInYears > 1 ? 's' : ''}`
}

/**
 * Formatear estado de cola
 */
export const formatQueueStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    'waiting': 'En espera',
    'in_progress': 'En progreso',
    'completed': 'Completado',
    'cancelled': 'Cancelado',
    'no_show': 'No se presentó'
  }
  
  return statusMap[status] || status
}

/**
 * Formatear prioridad
 */
export const formatPriority = (priority: string): string => {
  const priorityMap: Record<string, string> = {
    'low': 'Baja',
    'normal': 'Normal',
    'high': 'Alta',
    'urgent': 'Urgente'
  }
  
  return priorityMap[priority] || priority
}

/**
 * Formatear rol de usuario
 */
export const formatUserRole = (role: string): string => {
  const roleMap: Record<string, string> = {
    'admin': 'Administrador',
    'manager': 'Gerente',
    'employee': 'Empleado',
    'customer': 'Cliente'
  }
  
  return roleMap[role] || role
}

/**
 * Generar iniciales de nombre
 */
export const getInitials = (name: string): string => {
  if (!name) return ''
  
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('')
}

/**
 * Formatear dirección
 */
export const formatAddress = (address: {
  street?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
}): string => {
  const parts = [
    address.street,
    address.city,
    address.state,
    address.zipCode,
    address.country
  ].filter(Boolean)
  
  return parts.join(', ')
}

/**
 * Formatear horario de negocio
 */
export const formatBusinessHours = (hours: {
  open: string
  close: string
  isOpen: boolean
}): string => {
  if (!hours.isOpen) {
    return 'Cerrado'
  }
  
  return `${formatTime(hours.open)} - ${formatTime(hours.close)}`
}

/**
 * Limpiar y formatear texto para URLs
 */
export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remover caracteres especiales
    .replace(/[\s_-]+/g, '-') // Reemplazar espacios y guiones con un solo guión
    .replace(/^-+|-+$/g, '') // Remover guiones al inicio y final
}

/**
 * Formatear tiempo de espera estimado
 */
export const formatEstimatedWaitTime = (minutes: number): string => {
  if (minutes <= 0) {
    return 'Sin espera'
  }
  
  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }
  
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = Math.round(minutes % 60)
  
  if (remainingMinutes === 0) {
    return `${hours}h`
  }
  
  return `${hours}h ${remainingMinutes}min`
}
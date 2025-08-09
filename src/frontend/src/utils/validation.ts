/**
 * Utilidades de validación para formularios y datos
 * Incluye validaciones comunes para autenticación y datos de negocio
 */

// Expresiones regulares comunes
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^\+?[1-9]\d{1,14}$/
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
const WHATSAPP_REGEX = /^\+[1-9]\d{1,14}$/

/**
 * Validar email
 */
export const validateEmail = (email: string): { isValid: boolean; message?: string } => {
  if (!email) {
    return { isValid: false, message: 'El email es requerido' }
  }
  
  if (!EMAIL_REGEX.test(email)) {
    return { isValid: false, message: 'El formato del email no es válido' }
  }
  
  return { isValid: true }
}

/**
 * Validar contraseña
 */
export const validatePassword = (password: string): { isValid: boolean; message?: string } => {
  if (!password) {
    return { isValid: false, message: 'La contraseña es requerida' }
  }
  
  if (password.length < 8) {
    return { isValid: false, message: 'La contraseña debe tener al menos 8 caracteres' }
  }
  
  if (!PASSWORD_REGEX.test(password)) {
    return {
      isValid: false,
      message: 'La contraseña debe contener al menos: 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial'
    }
  }
  
  return { isValid: true }
}

/**
 * Validar confirmación de contraseña
 */
export const validatePasswordConfirmation = (
  password: string,
  confirmPassword: string
): { isValid: boolean; message?: string } => {
  if (!confirmPassword) {
    return { isValid: false, message: 'La confirmación de contraseña es requerida' }
  }
  
  if (password !== confirmPassword) {
    return { isValid: false, message: 'Las contraseñas no coinciden' }
  }
  
  return { isValid: true }
}

/**
 * Validar número de teléfono
 */
export const validatePhone = (phone: string): { isValid: boolean; message?: string } => {
  if (!phone) {
    return { isValid: false, message: 'El número de teléfono es requerido' }
  }
  
  if (!PHONE_REGEX.test(phone)) {
    return { isValid: false, message: 'El formato del número de teléfono no es válido' }
  }
  
  return { isValid: true }
}

/**
 * Validar número de WhatsApp
 */
export const validateWhatsApp = (whatsapp: string): { isValid: boolean; message?: string } => {
  if (!whatsapp) {
    return { isValid: false, message: 'El número de WhatsApp es requerido' }
  }
  
  if (!WHATSAPP_REGEX.test(whatsapp)) {
    return { isValid: false, message: 'El formato del número de WhatsApp no es válido (debe incluir código de país)' }
  }
  
  return { isValid: true }
}

/**
 * Validar nombre de negocio
 */
export const validateBusinessName = (name: string): { isValid: boolean; message?: string } => {
  if (!name) {
    return { isValid: false, message: 'El nombre del negocio es requerido' }
  }
  
  if (name.length < 2) {
    return { isValid: false, message: 'El nombre del negocio debe tener al menos 2 caracteres' }
  }
  
  if (name.length > 100) {
    return { isValid: false, message: 'El nombre del negocio no puede exceder 100 caracteres' }
  }
  
  return { isValid: true }
}

/**
 * Validar nombre de persona
 */
export const validateName = (name: string): { isValid: boolean; message?: string } => {
  if (!name) {
    return { isValid: false, message: 'El nombre es requerido' }
  }
  
  if (name.length < 2) {
    return { isValid: false, message: 'El nombre debe tener al menos 2 caracteres' }
  }
  
  if (name.length > 50) {
    return { isValid: false, message: 'El nombre no puede exceder 50 caracteres' }
  }
  
  return { isValid: true }
}

/**
 * Validar términos y condiciones
 */
export const validateTerms = (accepted: boolean): { isValid: boolean; message?: string } => {
  if (!accepted) {
    return { isValid: false, message: 'Debes aceptar los términos y condiciones' }
  }
  
  return { isValid: true }
}

/**
 * Validar formulario de login completo
 */
export const validateLoginForm = (data: {
  email: string
  password: string
}): { isValid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}
  
  const emailValidation = validateEmail(data.email)
  if (!emailValidation.isValid) {
    errors.email = emailValidation.message!
  }
  
  const passwordValidation = validatePassword(data.password)
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.message!
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validar formulario de registro completo
 */
export const validateRegisterForm = (data: {
  name: string
  email: string
  password: string
  confirmPassword: string
  businessName: string
  phone: string
  whatsappNumber?: string
  acceptTerms: boolean
}): { isValid: boolean; errors: Record<string, string> } => {
  const errors: Record<string, string> = {}
  
  const nameValidation = validateName(data.name)
  if (!nameValidation.isValid) {
    errors.name = nameValidation.message!
  }
  
  const emailValidation = validateEmail(data.email)
  if (!emailValidation.isValid) {
    errors.email = emailValidation.message!
  }
  
  const passwordValidation = validatePassword(data.password)
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.message!
  }
  
  const confirmPasswordValidation = validatePasswordConfirmation(data.password, data.confirmPassword)
  if (!confirmPasswordValidation.isValid) {
    errors.confirmPassword = confirmPasswordValidation.message!
  }
  
  const businessNameValidation = validateBusinessName(data.businessName)
  if (!businessNameValidation.isValid) {
    errors.businessName = businessNameValidation.message!
  }
  
  const phoneValidation = validatePhone(data.phone)
  if (!phoneValidation.isValid) {
    errors.phone = phoneValidation.message!
  }
  
  if (data.whatsappNumber) {
    const whatsappValidation = validateWhatsApp(data.whatsappNumber)
    if (!whatsappValidation.isValid) {
      errors.whatsappNumber = whatsappValidation.message!
    }
  }
  
  const termsValidation = validateTerms(data.acceptTerms)
  if (!termsValidation.isValid) {
    errors.acceptTerms = termsValidation.message!
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Sanitizar entrada de texto
 */
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>"'&]/g, '')
}

/**
 * Formatear número de teléfono para mostrar
 */
export const formatPhoneNumber = (phone: string): string => {
  // Remover todos los caracteres no numéricos excepto el +
  const cleaned = phone.replace(/[^\d+]/g, '')
  
  // Si empieza con +56 (Chile), formatear como +56 9 XXXX XXXX
  if (cleaned.startsWith('+56')) {
    const number = cleaned.slice(3)
    if (number.length === 9) {
      return `+56 ${number.slice(0, 1)} ${number.slice(1, 5)} ${number.slice(5)}`
    }
  }
  
  return cleaned
}

/**
 * Validar URL
 */
export const validateUrl = (url: string): { isValid: boolean; message?: string } => {
  if (!url) {
    return { isValid: true } // URL es opcional
  }
  
  try {
    new URL(url)
    return { isValid: true }
  } catch {
    return { isValid: false, message: 'La URL no es válida' }
  }
}

export default {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhone,
  validateWhatsApp,
  validateBusinessName,
  validateName,
  validateTerms,
  validateLoginForm,
  validateRegisterForm,
  sanitizeInput,
  formatPhoneNumber,
  validateUrl,
}
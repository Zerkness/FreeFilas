import { useCallback } from 'react'
import { message, notification } from 'antd'
import type { ArgsProps as MessageArgsProps } from 'antd/es/message'
import type { ArgsProps as NotificationArgsProps } from 'antd/es/notification'
import { NOTIFICATION_TYPES, TIME_CONFIG } from '@/utils/constants'

/**
 * Hook para manejo centralizado de notificaciones y mensajes
 */

interface NotificationOptions {
  duration?: number
  placement?: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'
  showProgress?: boolean
}

interface MessageOptions {
  duration?: number
  key?: string | number
}

export const useNotification = () => {
  // Mensajes simples (toast)
  const showMessage = useCallback((
    type: keyof typeof NOTIFICATION_TYPES,
    content: string,
    options: MessageOptions = {}
  ) => {
    const { duration = TIME_CONFIG.NOTIFICATION_DURATION / 1000, ...restOptions } = options
    
    switch (type) {
      case 'success':
        return message.success(content, duration, undefined, restOptions.key)
      case 'error':
        return message.error(content, duration, undefined, restOptions.key)
      case 'warning':
        return message.warning(content, duration, undefined, restOptions.key)
      case 'info':
        return message.info(content, duration, undefined, restOptions.key)
      default:
        return message.info(content, duration, undefined, restOptions.key)
    }
  }, [])

  // Notificaciones con más detalles
  const showNotification = useCallback((
    type: keyof typeof NOTIFICATION_TYPES,
    title: string,
    description?: string,
    options: NotificationOptions = {}
  ) => {
    const {
      duration = TIME_CONFIG.NOTIFICATION_DURATION / 1000,
      placement = 'topRight',
      showProgress = false
    } = options

    const config: NotificationArgsProps = {
      message: title,
      description,
      duration,
      placement,
      showProgress
    }

    switch (type) {
      case 'success':
        return notification.success(config)
      case 'error':
        return notification.error(config)
      case 'warning':
        return notification.warning(config)
      case 'info':
        return notification.info(config)
      default:
        return notification.open(config)
    }
  }, [])

  // Métodos específicos para mensajes
  const success = useCallback((content: string, options?: MessageOptions) => {
    return showMessage('success', content, options)
  }, [showMessage])

  const error = useCallback((content: string, options?: MessageOptions) => {
    return showMessage('error', content, options)
  }, [showMessage])

  const warning = useCallback((content: string, options?: MessageOptions) => {
    return showMessage('warning', content, options)
  }, [showMessage])

  const info = useCallback((content: string, options?: MessageOptions) => {
    return showMessage('info', content, options)
  }, [showMessage])

  // Métodos específicos para notificaciones
  const notifySuccess = useCallback((
    title: string,
    description?: string,
    options?: NotificationOptions
  ) => {
    return showNotification('success', title, description, options)
  }, [showNotification])

  const notifyError = useCallback((
    title: string,
    description?: string,
    options?: NotificationOptions
  ) => {
    return showNotification('error', title, description, options)
  }, [showNotification])

  const notifyWarning = useCallback((
    title: string,
    description?: string,
    options?: NotificationOptions
  ) => {
    return showNotification('warning', title, description, options)
  }, [showNotification])

  const notifyInfo = useCallback((
    title: string,
    description?: string,
    options?: NotificationOptions
  ) => {
    return showNotification('info', title, description, options)
  }, [showNotification])

  // Mensaje de carga
  const loading = useCallback((content: string, duration?: number) => {
    return message.loading(content, duration || 0)
  }, [])

  // Limpiar todos los mensajes
  const clearMessages = useCallback(() => {
    message.destroy()
  }, [])

  // Limpiar todas las notificaciones
  const clearNotifications = useCallback(() => {
    notification.destroy()
  }, [])

  // Limpiar todo
  const clearAll = useCallback(() => {
    clearMessages()
    clearNotifications()
  }, [clearMessages, clearNotifications])

  // Configurar configuración global
  const configureMessages = useCallback((config: Partial<MessageArgsProps>) => {
    message.config(config)
  }, [])

  const configureNotifications = useCallback((config: Partial<NotificationArgsProps>) => {
    notification.config(config)
  }, [])

  return {
    // Mensajes simples
    showMessage,
    success,
    error,
    warning,
    info,
    loading,
    
    // Notificaciones detalladas
    showNotification,
    notifySuccess,
    notifyError,
    notifyWarning,
    notifyInfo,
    
    // Utilidades
    clearMessages,
    clearNotifications,
    clearAll,
    configureMessages,
    configureNotifications
  }
}

/**
 * Hook para notificaciones de API con manejo automático de errores
 */
export const useApiNotification = () => {
  const { success, error, loading, clearMessages } = useNotification()

  const notifyApiSuccess = useCallback((message: string = 'Operación exitosa') => {
    success(message)
  }, [success])

  const notifyApiError = useCallback((errorMessage: string = 'Error en la operación') => {
    error(errorMessage)
  }, [error])

  const notifyApiLoading = useCallback((message: string = 'Procesando...') => {
    return loading(message)
  }, [loading])

  const handleApiResponse = useCallback(async <T>(
    apiCall: () => Promise<T>,
    options: {
      loadingMessage?: string
      successMessage?: string
      errorMessage?: string
      showLoading?: boolean
      showSuccess?: boolean
      showError?: boolean
    } = {}
  ): Promise<T | null> => {
    const {
      loadingMessage = 'Procesando...',
      successMessage = 'Operación exitosa',
      errorMessage,
      showLoading = true,
      showSuccess = true,
      showError = true
    } = options

    let loadingKey: any = null

    try {
      if (showLoading) {
        loadingKey = notifyApiLoading(loadingMessage)
      }

      const result = await apiCall()

      if (loadingKey) {
        clearMessages()
      }

      if (showSuccess) {
        notifyApiSuccess(successMessage)
      }

      return result
    } catch (err: any) {
      if (loadingKey) {
        clearMessages()
      }

      if (showError) {
        const finalErrorMessage = errorMessage || err.message || 'Error en la operación'
        notifyApiError(finalErrorMessage)
      }

      return null
    }
  }, [notifyApiLoading, notifyApiSuccess, notifyApiError, clearMessages])

  return {
    notifyApiSuccess,
    notifyApiError,
    notifyApiLoading,
    handleApiResponse
  }
}

/**
 * Hook para notificaciones de formularios
 */
export const useFormNotification = () => {
  const { success, error, warning } = useNotification()

  const notifyFormSuccess = useCallback((action: string = 'guardado') => {
    success(`Formulario ${action} correctamente`)
  }, [success])

  const notifyFormError = useCallback((message: string = 'Error al procesar el formulario') => {
    error(message)
  }, [error])

  const notifyValidationError = useCallback((message: string = 'Por favor, corrige los errores en el formulario') => {
    warning(message)
  }, [warning])

  const notifyUnsavedChanges = useCallback(() => {
    warning('Tienes cambios sin guardar')
  }, [warning])

  return {
    notifyFormSuccess,
    notifyFormError,
    notifyValidationError,
    notifyUnsavedChanges
  }
}

export default useNotification
import axios from 'axios';
import type { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import type { AuthResponse as _AuthResponse } from '@/types/auth';

/**
 * Cliente API centralizado para todas las peticiones HTTP
 * Incluye interceptores para autenticación y manejo de errores
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'

// Crear instancia de axios
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Interceptor de request para agregar token de autenticación
apiClient.interceptors.request.use(
  (config) => {
    const token = getStoredToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor de response para manejar errores de autenticación
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Si el error es 401 y no hemos intentado refrescar el token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        // Intentar refrescar el token
        const refreshToken = getStoredRefreshToken()
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken
          })
          
          const { token } = response.data
          setStoredToken(token)
          
          // Reintentar la petición original
          originalRequest.headers.Authorization = `Bearer ${token}`
          return apiClient(originalRequest)
        }
      } catch (refreshError) {
        // Si falla el refresh, limpiar tokens y redirigir al login
        clearStoredTokens()
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    // Para otros errores, rechazar directamente
    return Promise.reject(error)
  }
)

/**
 * Funciones para manejo de tokens en localStorage
 */
export const getStoredToken = (): string | null => {
  return localStorage.getItem('freefilas-auth-token')
}

export const setStoredToken = (token: string): void => {
  localStorage.setItem('freefilas-auth-token', token)
}

export const getStoredRefreshToken = (): string | null => {
  return localStorage.getItem('freefilas-refresh-token')
}

export const setStoredRefreshToken = (token: string): void => {
  localStorage.setItem('freefilas-refresh-token', token)
}

export const clearStoredTokens = (): void => {
  localStorage.removeItem('freefilas-auth-token')
  localStorage.removeItem('freefilas-refresh-token')
  localStorage.removeItem('freefilas-auth-user')
}

/**
 * Funciones de utilidad para peticiones API
 */
export const get = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return apiClient.get<T>(url, config)
}

export const post = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return apiClient.post<T>(url, data, config)
}

export const put = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return apiClient.put<T>(url, data, config)
}

export const patch = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return apiClient.patch<T>(url, data, config)
}

export const del = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => {
  return apiClient.delete<T>(url, config)
}

/**
 * Función para subir archivos
 */
export const uploadFile = async (
  url: string,
  file: File,
  onUploadProgress?: (progressEvent: unknown) => void
): Promise<AxiosResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  return apiClient.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  })
}

/**
 * Función para descargar archivos
 */
export const downloadFile = async (
  url: string,
  filename?: string
): Promise<void> => {
  const response = await apiClient.get(url, {
    responseType: 'blob',
  })

  const blob = new Blob([response.data])
  const downloadUrl = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = downloadUrl
  link.download = filename || 'download'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(downloadUrl)
}

/**
 * Type guard para verificar si es un error de Axios
 */
function isAxiosError(error: unknown): error is { response?: { status: number; data?: { message?: string } }; request?: unknown; message?: string } {
  return typeof error === 'object' && error !== null && ('response' in error || 'request' in error || 'message' in error)
}

/**
 * Función para manejar errores de API de forma consistente
 */
export const handleApiError = (error: unknown): string => {
  if (isAxiosError(error)) {
    if (error.response) {
      // El servidor respondió con un código de error
      const { status, data } = error.response
      
      switch (status) {
        case 400:
          return data?.message || 'Datos inválidos'
        case 401:
          return 'No autorizado. Por favor, inicia sesión nuevamente'
        case 403:
          return 'No tienes permisos para realizar esta acción'
        case 404:
          return 'Recurso no encontrado'
        case 409:
          return data?.message || 'Conflicto con los datos existentes'
        case 422:
          return data?.message || 'Datos de entrada inválidos'
        case 429:
          return 'Demasiadas peticiones. Intenta nuevamente más tarde'
        case 500:
          return 'Error interno del servidor. Intenta nuevamente más tarde'
        default:
          return data?.message || `Error del servidor (${status})`
      }
    } else if (error.request) {
      // La petición fue hecha pero no se recibió respuesta
      return 'Error de conexión. Verifica tu conexión a internet'
    } else if (error.message) {
      // Algo más causó el error
      return error.message
    }
  }
  
  // Fallback para errores no reconocidos
  if (error instanceof Error) {
    return error.message
  }
  
  return 'Error inesperado'
}

/**
 * Función para verificar si hay conexión a internet
 */
export const checkConnection = async (): Promise<boolean> => {
  try {
    await apiClient.get('/health', { timeout: 5000 })
    return true
  } catch {
    return false
  }
}

/**
 * Configurar headers personalizados
 */
export const setCustomHeaders = (headers: Record<string, string>): void => {
  Object.keys(headers).forEach(key => {
    apiClient.defaults.headers.common[key] = headers[key]
  })
}

/**
 * Remover headers personalizados
 */
export const removeCustomHeaders = (headerKeys: string[]): void => {
  headerKeys.forEach(key => {
    delete apiClient.defaults.headers.common[key]
  })
}

export { apiClient }
export default apiClient
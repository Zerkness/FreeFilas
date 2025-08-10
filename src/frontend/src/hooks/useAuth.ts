import { useAuthStore } from '@/store/authStore'
import { useCallback } from 'react'
import type { LoginCredentials, RegisterData } from '@/types/auth'

/**
 * Hook personalizado para gestión de autenticación
 * Proporciona métodos y estado de autenticación de forma simplificada
 */
export const useAuth = () => {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const login = useAuthStore((state) => state.login)
  const register = useAuthStore((state) => state.register)
  const logout = useAuthStore((state) => state.logout)
  const refreshToken = useAuthStore((state) => state.refreshToken)
  const updateUser = useAuthStore((state) => state.updateUser)
  const initializeAuth = useAuthStore((state) => state.initializeAuth)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  // Método simplificado para login
  const signIn = useCallback(async (credentials: LoginCredentials) => {
    try {
      await login(credentials)
      return { success: true, error: null }
    } catch (error: unknown) {
      return { success: false, error: (error as Error).message || 'Error al iniciar sesión' }
    }
  }, [login])

  // Método simplificado para registro
  const signUp = useCallback(async (data: RegisterData) => {
    try {
      await register(data)
      return { success: true, error: null }
    } catch (error: unknown) {
      return { success: false, error: (error as Error).message || 'Error al registrarse' }
    }
  }, [register])

  // Método simplificado para logout
  const signOut = useCallback(async () => {
    try {
      await logout()
      return { success: true, error: null }
    } catch (error: unknown) {
      return { success: false, error: (error as Error).message || 'Error al cerrar sesión' }
    }
  }, [logout])

  // Verificar si el usuario tiene un rol específico
  const hasRole = useCallback((role: string) => {
    return user?.role === role
  }, [user])

  // Verificar si el usuario tiene permisos específicos
  const hasPermission = useCallback((permission: string) => {
    // Lógica de permisos basada en roles
    if (!user) return false
    
    switch (user.role) {
      case 'owner':
        return true // Owner tiene todos los permisos
      case 'admin':
        return !['delete_business', 'transfer_ownership'].includes(permission)
      case 'manager':
        return ['view_dashboard', 'manage_queues', 'view_analytics'].includes(permission)
      case 'staff':
        return ['view_dashboard', 'manage_queues'].includes(permission)
      default:
        return false
    }
  }, [user])

  return {
    // Estado
    user,
    isAuthenticated,
    isLoading,
    
    // Métodos simplificados
    signIn,
    signUp,
    signOut,
    
    // Métodos avanzados
    login,
    register,
    logout,
    refreshToken,
    updateUser,
    initializeAuth,
    clearAuth,
    
    // Utilidades
    hasRole,
    hasPermission,
  }
}

export default useAuth
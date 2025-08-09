import { useMemo } from 'react'
import { useAuthStore } from '@/store/authStore'
import { USER_ROLES, PERMISSIONS } from '@/utils/constants'
import type { UserRole, Permission } from '@/utils/constants'

/**
 * Hook para manejo de permisos y roles de usuario
 */

// Mapeo de roles a permisos
const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [USER_ROLES.ADMIN]: [
    PERMISSIONS.MANAGE_BUSINESS,
    PERMISSIONS.VIEW_BUSINESS,
    PERMISSIONS.MANAGE_QUEUES,
    PERMISSIONS.VIEW_QUEUES,
    PERMISSIONS.JOIN_QUEUE,
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_REPORTS,
    PERMISSIONS.MANAGE_SETTINGS
  ],
  [USER_ROLES.MANAGER]: [
    PERMISSIONS.VIEW_BUSINESS,
    PERMISSIONS.MANAGE_QUEUES,
    PERMISSIONS.VIEW_QUEUES,
    PERMISSIONS.JOIN_QUEUE,
    PERMISSIONS.VIEW_USERS,
    PERMISSIONS.VIEW_ANALYTICS,
    PERMISSIONS.EXPORT_REPORTS
  ],
  [USER_ROLES.EMPLOYEE]: [
    PERMISSIONS.VIEW_BUSINESS,
    PERMISSIONS.VIEW_QUEUES,
    PERMISSIONS.JOIN_QUEUE,
    PERMISSIONS.VIEW_USERS
  ],
  [USER_ROLES.CUSTOMER]: [
    PERMISSIONS.VIEW_QUEUES,
    PERMISSIONS.JOIN_QUEUE
  ]
}

export const usePermissions = () => {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  // Obtener permisos del usuario actual
  const userPermissions = useMemo(() => {
    if (!user || !isAuthenticated) return []
    
    // Combinar permisos del rol con permisos específicos del usuario
    const rolePermissions = ROLE_PERMISSIONS[user.role as UserRole] || []
    const specificPermissions = user.permissions || []
    
    return [...new Set([...rolePermissions, ...specificPermissions])]
  }, [user, isAuthenticated])

  // Verificar si el usuario tiene un permiso específico
  const hasPermission = (permission: Permission): boolean => {
    if (!isAuthenticated || !user) return false
    return userPermissions.includes(permission)
  }

  // Verificar si el usuario tiene alguno de los permisos especificados
  const hasAnyPermission = (permissions: Permission[]): boolean => {
    if (!isAuthenticated || !user) return false
    return permissions.some(permission => userPermissions.includes(permission))
  }

  // Verificar si el usuario tiene todos los permisos especificados
  const hasAllPermissions = (permissions: Permission[]): boolean => {
    if (!isAuthenticated || !user) return false
    return permissions.every(permission => userPermissions.includes(permission))
  }

  // Verificar si el usuario tiene un rol específico
  const hasRole = (role: UserRole): boolean => {
    if (!isAuthenticated || !user) return false
    return user.role === role
  }

  // Verificar si el usuario tiene alguno de los roles especificados
  const hasAnyRole = (roles: UserRole[]): boolean => {
    if (!isAuthenticated || !user) return false
    return roles.includes(user.role as UserRole)
  }

  // Verificar si el usuario es administrador
  const isAdmin = (): boolean => {
    return hasRole(USER_ROLES.ADMIN)
  }

  // Verificar si el usuario es manager o superior
  const isManagerOrAbove = (): boolean => {
    return hasAnyRole([USER_ROLES.ADMIN, USER_ROLES.MANAGER])
  }

  // Verificar si el usuario es empleado o superior
  const isEmployeeOrAbove = (): boolean => {
    return hasAnyRole([USER_ROLES.ADMIN, USER_ROLES.MANAGER, USER_ROLES.EMPLOYEE])
  }

  // Verificar si el usuario puede gestionar negocios
  const canManageBusiness = (): boolean => {
    return hasPermission(PERMISSIONS.MANAGE_BUSINESS)
  }

  // Verificar si el usuario puede gestionar colas
  const canManageQueues = (): boolean => {
    return hasPermission(PERMISSIONS.MANAGE_QUEUES)
  }

  // Verificar si el usuario puede gestionar usuarios
  const canManageUsers = (): boolean => {
    return hasPermission(PERMISSIONS.MANAGE_USERS)
  }

  // Verificar si el usuario puede ver analytics
  const canViewAnalytics = (): boolean => {
    return hasPermission(PERMISSIONS.VIEW_ANALYTICS)
  }

  // Verificar si el usuario puede exportar reportes
  const canExportReports = (): boolean => {
    return hasPermission(PERMISSIONS.EXPORT_REPORTS)
  }

  // Verificar si el usuario puede gestionar configuraciones
  const canManageSettings = (): boolean => {
    return hasPermission(PERMISSIONS.MANAGE_SETTINGS)
  }

  // Verificar si el usuario puede unirse a colas
  const canJoinQueue = (): boolean => {
    return hasPermission(PERMISSIONS.JOIN_QUEUE)
  }

  // Obtener nivel de acceso numérico (útil para comparaciones)
  const getAccessLevel = (): number => {
    if (!user) return 0
    
    switch (user.role) {
      case USER_ROLES.ADMIN:
        return 4
      case USER_ROLES.MANAGER:
        return 3
      case USER_ROLES.EMPLOYEE:
        return 2
      case USER_ROLES.CUSTOMER:
        return 1
      default:
        return 0
    }
  }

  // Verificar si el usuario tiene un nivel de acceso mínimo
  const hasMinimumAccessLevel = (requiredLevel: number): boolean => {
    return getAccessLevel() >= requiredLevel
  }

  // Filtrar elementos basado en permisos
  const filterByPermissions = <T extends { requiredPermissions?: Permission[] }>(
    items: T[]
  ): T[] => {
    return items.filter(item => {
      if (!item.requiredPermissions || item.requiredPermissions.length === 0) {
        return true
      }
      return hasAnyPermission(item.requiredPermissions)
    })
  }

  // Filtrar elementos basado en roles
  const filterByRoles = <T extends { requiredRoles?: UserRole[] }>(
    items: T[]
  ): T[] => {
    return items.filter(item => {
      if (!item.requiredRoles || item.requiredRoles.length === 0) {
        return true
      }
      return hasAnyRole(item.requiredRoles)
    })
  }

  return {
    // Estado del usuario
    user,
    isAuthenticated,
    userPermissions,
    
    // Verificación de permisos
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    
    // Verificación de roles
    hasRole,
    hasAnyRole,
    isAdmin,
    isManagerOrAbove,
    isEmployeeOrAbove,
    
    // Permisos específicos
    canManageBusiness,
    canManageQueues,
    canManageUsers,
    canViewAnalytics,
    canExportReports,
    canManageSettings,
    canJoinQueue,
    
    // Nivel de acceso
    getAccessLevel,
    hasMinimumAccessLevel,
    
    // Utilidades de filtrado
    filterByPermissions,
    filterByRoles
  }
}

/**
 * Hook para verificar permisos específicos de una página o componente
 */
export const usePagePermissions = (requiredPermissions: Permission[] = []) => {
  const { hasAnyPermission, isAuthenticated } = usePermissions()
  
  const hasAccess = useMemo(() => {
    if (requiredPermissions.length === 0) return true
    if (!isAuthenticated) return false
    return hasAnyPermission(requiredPermissions)
  }, [requiredPermissions, isAuthenticated, hasAnyPermission])
  
  return {
    hasAccess,
    isAuthenticated,
    requiredPermissions
  }
}

/**
 * Hook para verificar roles específicos de una página o componente
 */
export const useRoleAccess = (requiredRoles: UserRole[] = []) => {
  const { hasAnyRole, isAuthenticated } = usePermissions()
  
  const hasAccess = useMemo(() => {
    if (requiredRoles.length === 0) return true
    if (!isAuthenticated) return false
    return hasAnyRole(requiredRoles)
  }, [requiredRoles, isAuthenticated, hasAnyRole])
  
  return {
    hasAccess,
    isAuthenticated,
    requiredRoles
  }
}

export default usePermissions
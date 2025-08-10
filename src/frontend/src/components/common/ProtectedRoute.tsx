import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { usePermissions } from '@/hooks/usePermissions'
import { Spin, Result, Button } from 'antd'
import type { Permission, UserRole } from '@/utils/constants'

interface ProtectedRouteProps {
  children: React.ReactNode
  requireAuth?: boolean
  requiredPermissions?: Permission[]
  requiredRoles?: UserRole[]
  fallback?: React.ReactNode
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  requireAuth = true,
  requiredPermissions = [],
  requiredRoles = [],
  fallback
}) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isLoading = useAuthStore((state) => state.isLoading)
  const location = useLocation()
  const { hasAnyPermission, hasAnyRole } = usePermissions()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spin size="large" />
      </div>
    )
  }

  // DESARROLLO: Desactivar autenticación temporalmente para trabajar en el dashboard
  // if (requireAuth && !isAuthenticated) {
  //   return <Navigate to="/login" state={{ from: location }} replace />
  // }

  // if (!requireAuth && isAuthenticated) {
  //   return <Navigate to="/dashboard" replace />
  // }

  // DESARROLLO: Desactivar verificaciones de permisos y roles temporalmente
  // Verificar permisos si están especificados
  // if (isAuthenticated && requiredPermissions.length > 0) {
  //   if (!hasAnyPermission(requiredPermissions)) {
  //     return fallback || (
  //       <Result
  //         status="403"
  //         title="403"
  //         subTitle="No tienes permisos para acceder a esta página."
  //         extra={
  //           <Button type="primary" onClick={() => window.history.back()}>
  //             Volver
  //           </Button>
  //         }
  //       />
  //     )
  //   }
  // }

  // Verificar roles si están especificados
  // if (isAuthenticated && requiredRoles.length > 0) {
  //   if (!hasAnyRole(requiredRoles)) {
  //     return fallback || (
  //       <Result
  //         status="403"
  //         title="403"
  //         subTitle="Tu rol no tiene acceso a esta página."
  //         extra={
  //           <Button type="primary" onClick={() => window.history.back()}>
  //             Volver
  //           </Button>
  //         }
  //       />
  //     )
  //   }
  // }

  return <>{children}</>
}

export default ProtectedRoute
import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, App as AntApp } from 'antd'
import esES from 'antd/locale/es_ES'
import { useAuthStore } from '@/store/authStore'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import DashboardPage from '@/pages/DashboardPage'
import ProfilePage from '@/pages/ProfilePage'
import QRPage from '@/pages/QRPage'
import WhatsAppConfigPage from '@/pages/WhatsAppConfigPage'
import SettingsPage from '@/pages/SettingsPage'
import ProtectedRoute from '@/components/common/ProtectedRoute'
import LoadingSpinner from '@/components/common/LoadingSpinner'

function App() {
  const initializeAuth = useAuthStore((state) => state.initializeAuth)
  const isLoading = useAuthStore((state) => state.isLoading)
  const token = useAuthStore((state) => state.token)

  useEffect(() => {
    const wasTemporarySession = sessionStorage.getItem('freefilas-auth-session')
    const { rememberMe } = useAuthStore.getState()
    
    if (token) {
      // If we have a token but it was a temporary session and browser was restarted
      // (no session marker means browser was closed and reopened)
      if (!rememberMe && !wasTemporarySession) {
        // Clear auth for temporary sessions after browser restart
        useAuthStore.getState().clearAuth()
        return
      }
      // Token exists and either rememberMe is true or session is still active
      // Let onRehydrateStorage handle the initialization
    } else {
      // No token, initialize auth (will redirect to login if needed)
      initializeAuth()
    }
  }, [initializeAuth, token])

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <ConfigProvider
      locale={esES}
      theme={{
        token: {
          colorPrimary: '#3B82F6',
          colorSuccess: '#10B981',
          colorWarning: '#F59E0B',
          colorError: '#EF4444',
          borderRadius: 8,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        components: {
          Button: {
            borderRadius: 8,
            controlHeight: 40,
          },
          Input: {
            borderRadius: 8,
            controlHeight: 40,
          },
          Card: {
            borderRadius: 12,
          },
        },
      }}
    >
      <AntApp>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />
              
              {/* QR Management Routes */}
              <Route
                path="/qr"
                element={
                  <ProtectedRoute>
                    <QRPage />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/queues/:queueId/qr"
                element={
                  <ProtectedRoute>
                    <QRPage />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/whatsapp-config"
                element={
                  <ProtectedRoute>
                    <WhatsAppConfigPage />
                  </ProtectedRoute>
                }
              />
              
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </Router>
      </AntApp>
    </ConfigProvider>
  )
}

export default App

import type { AxiosResponse } from 'axios'
import type { User, LoginCredentials, RegisterData, AuthResponse } from '@/types/auth'
import { apiClient } from './index'

export const authApi = {
  // Login user
  login: async (credentials: LoginCredentials): Promise<AxiosResponse<AuthResponse>> => {
    return apiClient.post('/auth/login', credentials)
  },

  // Register user
  register: async (data: RegisterData): Promise<AxiosResponse<AuthResponse>> => {
    return apiClient.post('/auth/register', data)
  },

  // Logout user
  logout: async (): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.post('/auth/logout')
  },

  // Refresh token
  refreshToken: async (): Promise<AxiosResponse<{ token: string }>> => {
    const refreshToken = localStorage.getItem('refresh-token')
    return apiClient.post('/auth/refresh', { refreshToken })
  },

  // Get current user profile
  getProfile: async (): Promise<AxiosResponse<{ user: User }>> => {
    return apiClient.get('/auth/profile')
  },

  // Update user profile
  updateProfile: async (userData: Partial<User>): Promise<AxiosResponse<{ user: User }>> => {
    return apiClient.put('/auth/profile', userData)
  },

  // Change password
  changePassword: async (data: {
    currentPassword: string
    newPassword: string
  }): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.put('/auth/change-password', data)
  },

  // Forgot password
  forgotPassword: async (email: string): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.post('/auth/forgot-password', { email })
  },

  // Reset password
  resetPassword: async (data: {
    token: string
    password: string
  }): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.post('/auth/reset-password', data)
  },

  // Verify email
  verifyEmail: async (token: string): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.post('/auth/verify-email', { token })
  },

  // Resend verification email
  resendVerification: async (email: string): Promise<AxiosResponse<{ message: string }>> => {
    return apiClient.post('/auth/resend-verification', { email })
  },

  // Set auth token for requests
  setAuthToken: (token: string | null) => {
    if (token) {
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`
      localStorage.setItem('auth-token', token)
    } else {
      delete apiClient.defaults.headers.common['Authorization']
      localStorage.removeItem('auth-token')
    }
  },

  // Get auth token
  getAuthToken: (): string | null => {
    return localStorage.getItem('auth-token')
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('auth-token')
    return !!token
  },
}

export default authApi
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { authApi } from '@/services/api/authApi'
import type { User } from '@/types/auth'

interface LoginData {
  email: string
  password: string
}

interface RegisterData {
  firstName: string
  lastName: string
  email: string
  password: string
  phone: string
  businessName: string
  businessCategory: string
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  
  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => void
  refreshToken: () => Promise<void>
  updateUser: (userData: Partial<User>) => void
  initializeAuth: () => Promise<void>
  clearAuth: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true })
          
          const response = await authApi.login({ email, password })
          const { user, token } = response.data
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
          
          // Set token in axios defaults for future requests
          authApi.setAuthToken(token)
          
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (data: RegisterData) => {
        try {
          set({ isLoading: true })
          
          // Transform data to match API expectations
          const registerPayload = {
            name: `${data.firstName} ${data.lastName}`,
            email: data.email,
            password: data.password,
            phone: data.phone,
            businessName: data.businessName,
            businessCategory: data.businessCategory,
            acceptTerms: true
          }
          
          const response = await authApi.register(registerPayload)
          const { user, token } = response.data
          
          set({
            user,
            token,
            isAuthenticated: true,
            isLoading: false,
          })
          
          // Set token in axios defaults for future requests
          authApi.setAuthToken(token)
          
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        // Clear token from axios defaults
        authApi.clearAuthToken()
        
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },

      refreshToken: async () => {
        try {
          const { token } = get()
          if (!token) {
            throw new Error('No token available')
          }
          
          const response = await authApi.refreshToken()
          const { token: newToken, user } = response.data
          
          set({
            token: newToken,
            user,
            isAuthenticated: true,
          })
          
          // Update token in axios defaults
          authApi.setAuthToken(newToken)
          
        } catch (error) {
          // If refresh fails, logout user
          get().logout()
          throw error
        }
      },

      updateUser: (userData: Partial<User>) => {
        const { user } = get()
        if (user) {
          set({
            user: { ...user, ...userData },
          })
        }
      },

      initializeAuth: async () => {
        try {
          const { token } = get()
          
          if (!token) {
            set({ isLoading: false })
            return
          }
          
          set({ isLoading: true })
          
          // Set token in axios defaults
          authApi.setAuthToken(token)
          
          // Verify token and get user data
          const response = await authApi.getProfile()
          const user = response.data
          
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          })
          
        } catch (error) {
          // If token is invalid, clear auth
          get().clearAuth()
        }
      },

      clearAuth: () => {
        authApi.clearAuthToken()
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },
    }),
    {
      name: 'freefilas-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        token: state.token,
        user: state.user,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          // Set token in axios defaults when rehydrating
          authApi.setAuthToken(state.token)
          state.isAuthenticated = true
        }
      },
    }
  ))

// Export individual selectors for convenience
// Use these within React components only
// export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated)
// export const useAuthLoading = () => useAuthStore((state) => state.isLoading)
// export const useAuthUser = () => useAuthStore((state) => state.user)
// export const useAuthToken = () => useAuthStore((state) => state.token)
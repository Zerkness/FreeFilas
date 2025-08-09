import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import type { QueueCustomer, Queue } from '@/types/queue'
import type { WhatsAppMessage } from '@/types/whatsapp'

interface SocketState {
  socket: Socket | null
  isConnected: boolean
  isConnecting: boolean
  error: string | null
  
  // Real-time data
  activeQueues: Queue[]
  queueUpdates: Record<string, QueueCustomer[]>
  notifications: Notification[]
  
  // Actions
  connect: () => void
  disconnect: () => void
  joinQueue: (queueId: string) => void
  leaveQueue: (queueId: string) => void
  sendMessage: (event: string, data: any) => void
  
  // Event handlers
  onQueueUpdate: (callback: (data: any) => void) => void
  onCustomerUpdate: (callback: (data: any) => void) => void
  onNotification: (callback: (data: any) => void) => void
  onWhatsAppMessage: (callback: (data: WhatsAppMessage) => void) => void
  
  // Cleanup
  clearNotifications: () => void
  removeNotification: (id: string) => void
}

interface Notification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  timestamp: Date
  read: boolean
  queueId?: string
  customerId?: string
}

export const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  isConnected: false,
  isConnecting: false,
  error: null,
  activeQueues: [],
  queueUpdates: {},
  notifications: [],

  connect: () => {
    const { socket, isConnected, isConnecting } = get()
    const { token, user } = useAuthStore.getState()
    
    if (isConnected || isConnecting || !token || !user) {
      return
    }
    
    set({ isConnecting: true, error: null })
    
    const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', {
      auth: {
        token,
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      retries: 3,
    })
    
    // Connection events
    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id)
      set({
        socket: newSocket,
        isConnected: true,
        isConnecting: false,
        error: null,
      })
      
      // Join user's business room
      if (user.businessId) {
        newSocket.emit('join:business', user.businessId)
      }
    })
    
    newSocket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason)
      set({
        isConnected: false,
        isConnecting: false,
        error: reason === 'io server disconnect' ? 'Server disconnected' : null,
      })
    })
    
    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error)
      set({
        isConnecting: false,
        error: error.message || 'Connection failed',
      })
    })
    
    // Queue events
    newSocket.on('queue:created', (queue: Queue) => {
      set((state) => ({
        activeQueues: [...state.activeQueues, queue],
      }))
    })
    
    newSocket.on('queue:updated', (queue: Queue) => {
      set((state) => ({
        activeQueues: state.activeQueues.map((q) => 
          q.id === queue.id ? queue : q
        ),
      }))
    })
    
    newSocket.on('queue:deleted', (queueId: string) => {
      set((state) => ({
        activeQueues: state.activeQueues.filter((q) => q.id !== queueId),
        queueUpdates: {
          ...state.queueUpdates,
          [queueId]: undefined,
        },
      }))
    })
    
    // Customer events
    newSocket.on('customer:joined', (data: { queueId: string; customer: QueueCustomer }) => {
      set((state) => ({
        queueUpdates: {
          ...state.queueUpdates,
          [data.queueId]: [
            ...(state.queueUpdates[data.queueId] || []),
            data.customer,
          ],
        },
      }))
      
      // Add notification
      get().addNotification({
        type: 'info',
        title: 'Nuevo cliente en fila',
        message: `${data.customer.name} se unió a la fila`,
        queueId: data.queueId,
        customerId: data.customer.id,
      })
    })
    
    newSocket.on('customer:updated', (data: { queueId: string; customer: QueueCustomer }) => {
      set((state) => ({
        queueUpdates: {
          ...state.queueUpdates,
          [data.queueId]: (state.queueUpdates[data.queueId] || []).map((c) =>
            c.id === data.customer.id ? data.customer : c
          ),
        },
      }))
    })
    
    newSocket.on('customer:removed', (data: { queueId: string; customerId: string }) => {
      set((state) => ({
        queueUpdates: {
          ...state.queueUpdates,
          [data.queueId]: (state.queueUpdates[data.queueId] || []).filter(
            (c) => c.id !== data.customerId
          ),
        },
      }))
    })
    
    // WhatsApp events
    newSocket.on('whatsapp:message', (message: WhatsAppMessage) => {
      // Handle incoming WhatsApp messages
      console.log('WhatsApp message received:', message)
    })
    
    newSocket.on('whatsapp:status', (data: { status: string; message?: string }) => {
      if (data.status === 'error') {
        get().addNotification({
          type: 'error',
          title: 'Error de WhatsApp',
          message: data.message || 'Error en la conexión de WhatsApp',
        })
      }
    })
    
    // Notification events
    newSocket.on('notification', (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
      get().addNotification(notification)
    })
    
    set({ socket: newSocket })
  },

  disconnect: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
      set({
        socket: null,
        isConnected: false,
        isConnecting: false,
        error: null,
        activeQueues: [],
        queueUpdates: {},
      })
    }
  },

  joinQueue: (queueId: string) => {
    const { socket } = get()
    if (socket && socket.connected) {
      socket.emit('join:queue', queueId)
    }
  },

  leaveQueue: (queueId: string) => {
    const { socket } = get()
    if (socket && socket.connected) {
      socket.emit('leave:queue', queueId)
    }
  },

  sendMessage: (event: string, data: any) => {
    const { socket } = get()
    if (socket && socket.connected) {
      socket.emit(event, data)
    }
  },

  onQueueUpdate: (callback: (data: any) => void) => {
    const { socket } = get()
    if (socket) {
      socket.on('queue:updated', callback)
    }
  },

  onCustomerUpdate: (callback: (data: any) => void) => {
    const { socket } = get()
    if (socket) {
      socket.on('customer:updated', callback)
    }
  },

  onNotification: (callback: (data: any) => void) => {
    const { socket } = get()
    if (socket) {
      socket.on('notification', callback)
    }
  },

  onWhatsAppMessage: (callback: (data: WhatsAppMessage) => void) => {
    const { socket } = get()
    if (socket) {
      socket.on('whatsapp:message', callback)
    }
  },

  clearNotifications: () => {
    set({ notifications: [] })
  },

  removeNotification: (id: string) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }))
  },

  // Helper method to add notifications
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: crypto.randomUUID(),
      timestamp: new Date(),
      read: false,
    }
    
    set((state) => ({
      notifications: [newNotification, ...state.notifications].slice(0, 50), // Keep only last 50
    }))
  },
}))
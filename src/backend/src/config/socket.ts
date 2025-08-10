import { Server } from 'socket.io';
import { authenticateSocket } from '../middleware/auth';
import { logger } from '../utils/logger';

// Import types for events
import { Queue, Customer } from '@/shared/types/queue';

// Notification interface
interface NotificationData {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  userId?: string;
  businessId?: string;
}

// Interfaces para eventos tipados
export interface ServerToClientEvents {
  'queue:updated': (queue: Queue) => void;
  'customer:added': (customer: Customer) => void;
  'customer:status_changed': (customer: Customer) => void;
  'customer:removed': (customerId: string) => void;
  'queue:status_changed': (queueId: string, status: string) => void;
  'queue:deleted': (data: { queueId: string }) => void;
  notification: (notification: NotificationData) => void;
}

export interface ClientToServerEvents {
  'queue:subscribe': (queueId: string) => void;
  'queue:unsubscribe': (queueId: string) => void;
  'customer:call_next': (queueId: string) => void;
  'join:business': (businessId: string) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  user: {
    id: string;
    businessId: string;
    role: string;
  };
}

import { Server as HTTPServer } from 'http';

export const setupWebSocket = (server: HTTPServer) => {
  const io = new Server<
    ClientToServerEvents,
    ServerToClientEvents,
    InterServerEvents,
    SocketData
  >(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Middleware de autenticación
  io.use(authenticateSocket);

  io.on('connection', socket => {
    logger.info(`Cliente conectado: ${socket.id}`, {
      userId: socket.data.user?.id,
      businessId: socket.data.user?.businessId,
    });

    // Unirse a sala del negocio
    if (socket.data.user?.businessId) {
      socket.join(`business_${socket.data.user.businessId}`);
      logger.info(
        `Usuario ${socket.data.user.id} se unió a business_${socket.data.user.businessId}`
      );
    }

    // Eventos de suscripción a filas
    socket.on('queue:subscribe', (queueId: string) => {
      socket.join(`queue_${queueId}`);
      logger.info(`Socket ${socket.id} suscrito a queue_${queueId}`);
    });

    socket.on('queue:unsubscribe', (queueId: string) => {
      socket.leave(`queue_${queueId}`);
      logger.info(`Socket ${socket.id} desuscrito de queue_${queueId}`);
    });

    // Unirse a sala del negocio
    socket.on('join:business', (businessId: string) => {
      if (socket.data.user?.businessId === businessId) {
        socket.join(`business_${businessId}`);
        logger.info(`Socket ${socket.id} se unió a business_${businessId}`);
      }
    });

    // Evento para llamar al siguiente cliente
    socket.on('customer:call_next', (queueId: string) => {
      // Este evento será manejado por el servicio correspondiente
      logger.info(
        `Solicitud para llamar siguiente cliente en queue_${queueId}`
      );
    });

    // Eventos básicos
    socket.on('disconnect', reason => {
      logger.info(`Cliente desconectado: ${socket.id}, razón: ${reason}`);
    });

    socket.on('error', error => {
      logger.error(`Error en socket ${socket.id}:`, error);
    });
  });

  return io;
};

export type SocketIOServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

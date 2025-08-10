import QueueService from './queueService';
import { SocketIOServer } from '../config/socket';

// Create singleton instances
const queueService = new QueueService();

// Function to initialize services with Socket.IO
export const initializeServices = (io: SocketIOServer) => {
  queueService.setSocketServer(io);
};

// Export service instances
export { queueService };
export { default as QueueService } from './queueService';
export { default as AuthService } from './authService';
export { default as WhatsAppService } from './whatsappService';

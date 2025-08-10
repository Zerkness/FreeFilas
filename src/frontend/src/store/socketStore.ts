import { create } from 'zustand';
import type { Customer as QueueCustomer, Queue } from '../../../../shared/types/queue';

interface SocketState {
  isConnected: boolean;
  activeQueues: Queue[];
  queueUpdates: any;
  connect: () => void;
  disconnect: () => void;
  setActiveQueues: (queues: Queue[]) => void;
  setQueueUpdates: (updates: any) => void;
}

export const useSocketStore = create<SocketState>((set, get) => ({
  isConnected: false,
  activeQueues: [],
  queueUpdates: null,
  
  connect: () => {
    set({ isConnected: true });
  },
  
  disconnect: () => {
    set({ isConnected: false });
  },
  
  setActiveQueues: (queues: Queue[]) => {
    set({ activeQueues: queues });
  },
  
  setQueueUpdates: (updates: any) => {
    set({ queueUpdates: updates });
  },
}));
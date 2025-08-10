import { create } from 'zustand';
import type { Customer as _QueueCustomer, Queue } from '@/shared/types/queue';

interface QueueUpdate {
  queueId: string;
  type: 'customer_added' | 'customer_removed' | 'status_changed' | 'queue_updated';
  data: Record<string, unknown>;
  timestamp: string;
}

interface SocketState {
  isConnected: boolean;
  activeQueues: Queue[];
  queueUpdates: QueueUpdate | null;
  connect: () => void;
  disconnect: () => void;
  setActiveQueues: (queues: Queue[]) => void;
  setQueueUpdates: (updates: QueueUpdate | null) => void;
}

export const useSocketStore = create<SocketState>((set, _get) => ({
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
  
  setQueueUpdates: (updates: QueueUpdate | null) => {
    set({ queueUpdates: updates });
  },
}));
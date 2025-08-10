import { useEffect, useState, useCallback } from 'react';
import { useSocketStore } from '../store/socketStore';
import type { Queue, Customer as QueueCustomer, CustomerStatus, QueueStatus } from '../../../shared/types/queue';
import { message } from 'antd';

interface UseQueueSocketProps {
  queueId?: string;
  onQueueUpdate?: (queue: Queue) => void;
  onCustomerAdded?: (customer: QueueCustomer) => void;
  onCustomerStatusChanged?: (customer: QueueCustomer) => void;
  onCustomerRemoved?: (customerId: string) => void;
  onQueueStatusChanged?: (queueId: string, status: QueueStatus) => void;
}

export const useQueueSocket = ({
  queueId,
  onQueueUpdate,
  onCustomerAdded,
  onCustomerStatusChanged,
  onCustomerRemoved,
  onQueueStatusChanged
}: UseQueueSocketProps = {}) => {
  const { 
    socket, 
    isConnected, 
    connect, 
    disconnect,
    addNotification 
  } = useSocketStore();
  
  const [subscribedQueues, setSubscribedQueues] = useState<Set<string>>(new Set());

  // Connect to socket when hook is used
  useEffect(() => {
    if (!isConnected) {
      connect();
    }
  }, [isConnected, connect]);

  // Subscribe to specific queue
  const subscribeToQueue = useCallback((targetQueueId: string) => {
    if (socket && isConnected && !subscribedQueues.has(targetQueueId)) {
      socket.emit('queue:subscribe', targetQueueId);
      setSubscribedQueues(prev => new Set([...prev, targetQueueId]));
    }
  }, [socket, isConnected, subscribedQueues]);

  // Unsubscribe from specific queue
  const unsubscribeFromQueue = useCallback((targetQueueId: string) => {
    if (socket && subscribedQueues.has(targetQueueId)) {
      socket.emit('queue:unsubscribe', targetQueueId);
      setSubscribedQueues(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetQueueId);
        return newSet;
      });
    }
  }, [socket, subscribedQueues]);

  // Auto-subscribe to queueId if provided
  useEffect(() => {
    if (queueId && isConnected) {
      subscribeToQueue(queueId);
    }

    return () => {
      if (queueId) {
        unsubscribeFromQueue(queueId);
      }
    };
  }, [queueId, isConnected, subscribeToQueue, unsubscribeFromQueue]);

  // Set up event listeners
  useEffect(() => {
    if (!socket || !isConnected) return;

    // Queue events
    const handleQueueUpdated = (queue: Queue) => {
      onQueueUpdate?.(queue);
    };

    const handleQueueStatusChanged = (targetQueueId: string, status: QueueStatus) => {
      onQueueStatusChanged?.(targetQueueId, status);
      
      // Show notification
      const statusText = {
        'ACTIVE': 'activada',
        'PAUSED': 'pausada',
        'CLOSED': 'cerrada'
      }[status] || status;
      
      addNotification({
        type: 'info',
        title: 'Estado de fila actualizado',
        message: `La fila ha sido ${statusText}`,
        queueId: targetQueueId
      });
    };

    // Customer events
    const handleCustomerAdded = (customer: QueueCustomer) => {
      onCustomerAdded?.(customer);
      
      addNotification({
        type: 'success',
        title: 'Nuevo cliente',
        message: `${customer.name} se unió a la fila`,
        queueId: customer.queueId,
        customerId: customer.id
      });
    };

    const handleCustomerStatusChanged = (customer: QueueCustomer) => {
      onCustomerStatusChanged?.(customer);
      
      const statusMessages = {
        'WAITING': 'está esperando',
        'CALLED': 'ha sido llamado',
        'SERVED': 'ha sido atendido',
        'LEFT': 'se fue de la fila',
        'NO_SHOW': 'no se presentó'
      };
      
      const statusMessage = statusMessages[customer.status] || 'cambió de estado';
      
      addNotification({
        type: customer.status === 'SERVED' ? 'success' : 'info',
        title: 'Estado de cliente actualizado',
        message: `${customer.name} ${statusMessage}`,
        queueId: customer.queueId,
        customerId: customer.id
      });
    };

    const handleCustomerRemoved = (data: { customerId: string; queueId: string; customerName?: string }) => {
      onCustomerRemoved?.(data.customerId);
      
      addNotification({
        type: 'warning',
        title: 'Cliente removido',
        message: `${data.customerName || 'Un cliente'} fue removido de la fila`,
        queueId: data.queueId,
        customerId: data.customerId
      });
    };

    // Register event listeners
    socket.on('queue:updated', handleQueueUpdated);
    socket.on('queue:status_changed', handleQueueStatusChanged);
    socket.on('customer:added', handleCustomerAdded);
    socket.on('customer:status_changed', handleCustomerStatusChanged);
    socket.on('customer:removed', handleCustomerRemoved);

    // Cleanup event listeners
    return () => {
      socket.off('queue:updated', handleQueueUpdated);
      socket.off('queue:status_changed', handleQueueStatusChanged);
      socket.off('customer:added', handleCustomerAdded);
      socket.off('customer:status_changed', handleCustomerStatusChanged);
      socket.off('customer:removed', handleCustomerRemoved);
    };
  }, [socket, isConnected, onQueueUpdate, onCustomerAdded, onCustomerStatusChanged, onCustomerRemoved, onQueueStatusChanged, addNotification]);

  // Emit queue actions
  const callNextCustomer = useCallback((targetQueueId: string) => {
    if (socket && isConnected) {
      socket.emit('customer:call_next', targetQueueId);
    }
  }, [socket, isConnected]);

  return {
    isConnected,
    subscribedQueues: Array.from(subscribedQueues),
    subscribeToQueue,
    unsubscribeFromQueue,
    callNextCustomer,
    connect,
    disconnect
  };
};

export default useQueueSocket;
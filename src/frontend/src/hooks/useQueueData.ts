import { useState, useEffect, useCallback } from 'react';
import type { Queue, Customer as QueueCustomer, CustomerStatus, QueueStatus } from '../../../shared/types/queue';
import { queueApi } from '../services/queueApi';
import { useQueueSocket } from './useQueueSocket';
import { App } from 'antd';

interface UseQueueDataProps {
  queueId?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface QueueDataState {
  queue: Queue | null;
  customers: QueueCustomer[];
  loading: boolean;
  error: string | null;
}

export const useQueueData = ({
  queueId,
  autoRefresh = true,
  refreshInterval = 30000 // 30 seconds
}: UseQueueDataProps = {}) => {
  const { message } = App.useApp();
  const [state, setState] = useState<QueueDataState>({
    queue: null,
    customers: [],
    loading: false,
    error: null
  });

  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  // Load queue data
  const loadQueue = useCallback(async (targetQueueId: string) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await queueApi.getQueue(targetQueueId);
      
      setState(prev => ({
        ...prev,
        queue: response.data,
        loading: false
      }));
      
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error loading queue:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Error al cargar la fila'
      }));
    }
  }, []);

  // Load customers data
  const loadCustomers = useCallback(async (targetQueueId: string, filters?: {
    status?: CustomerStatus;
    page?: number;
    limit?: number;
  }) => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await queueApi.getQueueCustomers(targetQueueId, filters);
      
      setState(prev => ({
        ...prev,
        customers: response.data,
        loading: false
      }));
      
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Error loading customers:', error);
      setState(prev => ({
        ...prev,
        loading: false,
        error: 'Error al cargar los clientes'
      }));
    }
  }, []);

  // Load all data
  const loadData = useCallback(async (targetQueueId: string) => {
    await Promise.all([
      loadQueue(targetQueueId),
      loadCustomers(targetQueueId)
    ]);
  }, [loadQueue, loadCustomers]);

  // Refresh data
  const refresh = useCallback(() => {
    if (queueId) {
      loadData(queueId);
    }
  }, [queueId, loadData]);

  // Queue actions
  const updateQueueStatus = useCallback(async (status: QueueStatus) => {
    if (!queueId) return;
    
    try {
      await queueApi.updateQueueStatus(queueId, status);
      message.success('Estado de la fila actualizado');
      await loadQueue(queueId);
    } catch (error) {
      console.error('Error updating queue status:', error);
      message.error('Error al actualizar el estado de la fila');
    }
  }, [queueId, loadQueue]);

  const callNextCustomer = useCallback(async () => {
    if (!queueId) return;
    
    try {
      await queueApi.callNextCustomer(queueId);
      message.success('Cliente llamado exitosamente');
      await loadCustomers(queueId);
    } catch (error) {
      console.error('Error calling next customer:', error);
      message.error('Error al llamar al siguiente cliente');
    }
  }, [queueId, loadCustomers]);

  const serveCustomer = useCallback(async (customerId: string) => {
    try {
      await queueApi.serveCustomer(customerId);
      message.success('Cliente atendido exitosamente');
      if (queueId) {
        await loadCustomers(queueId);
      }
    } catch (error) {
      console.error('Error serving customer:', error);
      message.error('Error al marcar cliente como atendido');
    }
  }, [queueId, loadCustomers]);

  const updateCustomerStatus = useCallback(async (customerId: string, status: CustomerStatus) => {
    try {
      await queueApi.updateCustomerStatus(customerId, status);
      message.success('Estado del cliente actualizado');
      if (queueId) {
        await loadCustomers(queueId);
      }
    } catch (error) {
      console.error('Error updating customer status:', error);
      message.error('Error al actualizar el estado del cliente');
    }
  }, [queueId, loadCustomers]);

  const addCustomer = useCallback(async (customerData: {
    name: string;
    phoneNumber: string;
    notes?: string;
  }) => {
    if (!queueId) return;
    
    try {
      await queueApi.addCustomer(queueId, customerData);
      message.success('Cliente agregado a la fila');
      await loadData(queueId);
    } catch (error) {
      console.error('Error adding customer:', error);
      message.error('Error al agregar cliente a la fila');
    }
  }, [queueId, loadData]);

  // WebSocket integration
  const { isConnected } = useQueueSocket({
    queueId,
    onQueueUpdate: (updatedQueue) => {
      setState(prev => ({ ...prev, queue: updatedQueue }));
    },
    onCustomerAdded: (customer) => {
      setState(prev => ({
        ...prev,
        customers: [...prev.customers, customer].sort((a, b) => a.position - b.position)
      }));
    },
    onCustomerStatusChanged: (updatedCustomer) => {
      setState(prev => ({
        ...prev,
        customers: prev.customers.map(c => 
          c.id === updatedCustomer.id ? updatedCustomer : c
        )
      }));
    },
    onCustomerRemoved: (customerId) => {
      setState(prev => ({
        ...prev,
        customers: prev.customers.filter(c => c.id !== customerId)
      }));
    },
    onQueueStatusChanged: (targetQueueId, status) => {
      if (targetQueueId === queueId) {
        setState(prev => ({
          ...prev,
          queue: prev.queue ? { ...prev.queue, status } : null
        }));
      }
    }
  });

  // Initial load
  useEffect(() => {
    if (queueId) {
      loadData(queueId);
    }
  }, [queueId, loadData]);

  // Auto refresh
  useEffect(() => {
    if (!autoRefresh || !queueId) return;

    const interval = setInterval(() => {
      if (!isConnected) {
        // Only refresh if WebSocket is not connected
        refresh();
      }
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, queueId, refreshInterval, isConnected, refresh]);

  // Computed values
  const nextCustomer = state.customers.find(c => c.status === 'WAITING');
  const waitingCustomers = state.customers.filter(c => c.status === 'WAITING');
  const calledCustomers = state.customers.filter(c => c.status === 'CALLED');
  const servedCustomers = state.customers.filter(c => c.status === 'SERVED');

  return {
    // State
    queue: state.queue,
    customers: state.customers,
    loading: state.loading,
    error: state.error,
    lastRefresh,
    isConnected,
    
    // Computed values
    nextCustomer,
    waitingCustomers,
    calledCustomers,
    servedCustomers,
    
    // Actions
    refresh,
    loadData,
    loadQueue,
    loadCustomers,
    updateQueueStatus,
    callNextCustomer,
    serveCustomer,
    updateCustomerStatus,
    addCustomer
  };
};

export default useQueueData;
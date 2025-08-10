import { useCallback } from 'react';
import type { Customer as QueueCustomer, CustomerStatus } from '@/shared/types/queue';
import { queueApi } from '../services/queueApi';
import { App, Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';

interface UseCustomerActionsProps {
  onSuccess?: () => void;
  onError?: (error: unknown) => void;
}

export const useCustomerActions = ({
  onSuccess,
  onError
}: UseCustomerActionsProps = {}) => {
  const { message } = App.useApp();
  
  const handleSuccess = useCallback((successMessage: string) => {
    onSuccess?.();
  }, [onSuccess]);

  const handleError = useCallback((error: unknown, defaultMessage: string) => {
    console.error(error);
    message.error(defaultMessage);
    onError?.(error);
  }, [onError, message]);

  // Call next customer in queue
  const callNextCustomer = useCallback(async (queueId: string) => {
    try {
      const response = await queueApi.callNextCustomer(queueId);
      message.success(`${response.data.name} ha sido llamado`);
      handleSuccess('Cliente llamado exitosamente');
      return response.data;
    } catch (error) {
      handleError(error, 'Error al llamar al siguiente cliente');
      throw error;
    }
  }, [handleSuccess, handleError]);

  // Serve a customer
  const serveCustomer = useCallback(async (customerId: string, customerName?: string) => {
    try {
      const response = await queueApi.serveCustomer(customerId);
      message.success(`${customerName || 'Cliente'} ha sido atendido`);
      handleSuccess('Cliente atendido exitosamente');
      return response.data;
    } catch (error) {
      handleError(error, 'Error al marcar cliente como atendido');
      throw error;
    }
  }, [handleSuccess, handleError]);

  // Update customer status with confirmation
  const updateCustomerStatus = useCallback(async (
    customerId: string, 
    status: CustomerStatus,
    customerName?: string,
    confirmationMessage?: string
  ) => {
    const executeUpdate = async () => {
      try {
        const response = await queueApi.updateCustomerStatus(customerId, status);
        
        const statusMessages = {
          'WAITING': 'está esperando',
          'CALLED': 'ha sido llamado',
          'SERVED': 'ha sido atendido',
          'LEFT': 'se fue de la fila',
          'NO_SHOW': 'no se presentó'
        };
        
        const statusMessage = statusMessages[status] || 'cambió de estado';
        message.success(`${customerName || 'Cliente'} ${statusMessage}`);
        handleSuccess('Estado actualizado exitosamente');
        return response.data;
      } catch (error) {
        handleError(error, 'Error al actualizar el estado del cliente');
        throw error;
      }
    };

    // Show confirmation for destructive actions
    if (status === 'LEFT' || status === 'NO_SHOW') {
      Modal.confirm({
        title: '¿Confirmar acción?',
        icon: <ExclamationCircleOutlined />,
        content: confirmationMessage || `¿Estás seguro de que quieres marcar a ${customerName || 'este cliente'} como ${status === 'LEFT' ? 'que se fue' : 'que no se presentó'}?`,
        okText: 'Sí, confirmar',
        cancelText: 'Cancelar',
        onOk: executeUpdate
      });
    } else {
      return executeUpdate();
    }
  }, [handleSuccess, handleError]);

  // Remove customer from queue
  const removeCustomer = useCallback(async (customerId: string, customerName?: string) => {
    return updateCustomerStatus(
      customerId, 
      'LEFT', 
      customerName,
      `¿Estás seguro de que quieres remover a ${customerName || 'este cliente'} de la fila?`
    );
  }, [updateCustomerStatus]);

  // Mark customer as no-show
  const markAsNoShow = useCallback(async (customerId: string, customerName?: string) => {
    return updateCustomerStatus(
      customerId, 
      'NO_SHOW', 
      customerName,
      `¿Confirmar que ${customerName || 'este cliente'} no se presentó?`
    );
  }, [updateCustomerStatus]);

  // Add new customer to queue
  const addCustomer = useCallback(async (queueId: string, customerData: {
    name: string;
    phoneNumber: string;
    notes?: string;
  }) => {
    try {
      const response = await queueApi.addCustomer(queueId, customerData);
      message.success(`${customerData.name} ha sido agregado a la fila`);
      handleSuccess('Cliente agregado exitosamente');
      return response.data;
    } catch (error) {
      handleError(error, 'Error al agregar cliente a la fila');
      throw error;
    }
  }, [handleSuccess, handleError]);

  // Get customer position
  const getCustomerPosition = useCallback(async (customerId: string) => {
    try {
      const response = await queueApi.getCustomerPosition(customerId);
      return response.data;
    } catch (error) {
      handleError(error, 'Error al obtener la posición del cliente');
      throw error;
    }
  }, [handleError]);

  // Bulk actions
  const callMultipleCustomers = useCallback(async (queueId: string, count: number = 1) => {
    try {
      const results = [];
      for (let i = 0; i < count; i++) {
        const result = await callNextCustomer(queueId);
        results.push(result);
      }
      
      if (count > 1) {
        message.success(`${count} clientes han sido llamados`);
      }
      
      return results;
    } catch (error) {
      handleError(error, `Error al llamar ${count > 1 ? 'múltiples clientes' : 'cliente'}`);
      throw error;
    }
  }, [callNextCustomer, handleError]);

  const serveMultipleCustomers = useCallback(async (customerIds: string[]) => {
    try {
      const results = await Promise.all(
        customerIds.map(id => queueApi.serveCustomer(id))
      );
      
      message.success(`${customerIds.length} clientes han sido atendidos`);
      handleSuccess('Clientes atendidos exitosamente');
      return results.map(r => r.data);
    } catch (error) {
      handleError(error, 'Error al atender múltiples clientes');
      throw error;
    }
  }, [handleSuccess, handleError]);

  // Utility functions
  const canCallCustomer = useCallback((customer: QueueCustomer, nextCustomer?: QueueCustomer) => {
    return customer.status === 'WAITING' && (!nextCustomer || customer.id === nextCustomer.id);
  }, []);

  const canServeCustomer = useCallback((customer: QueueCustomer) => {
    return customer.status === 'CALLED';
  }, []);

  const canRemoveCustomer = useCallback((customer: QueueCustomer) => {
    return ['WAITING', 'CALLED'].includes(customer.status);
  }, []);

  const getAvailableActions = useCallback((customer: QueueCustomer, nextCustomer?: QueueCustomer) => {
    return {
      canCall: canCallCustomer(customer, nextCustomer),
      canServe: canServeCustomer(customer),
      canRemove: canRemoveCustomer(customer),
      canMarkNoShow: customer.status === 'CALLED'
    };
  }, [canCallCustomer, canServeCustomer, canRemoveCustomer]);

  return {
    // Single customer actions
    callNextCustomer,
    serveCustomer,
    updateCustomerStatus,
    removeCustomer,
    markAsNoShow,
    addCustomer,
    getCustomerPosition,
    
    // Bulk actions
    callMultipleCustomers,
    serveMultipleCustomers,
    
    // Utility functions
    canCallCustomer,
    canServeCustomer,
    canRemoveCustomer,
    getAvailableActions
  };
};

export default useCustomerActions;
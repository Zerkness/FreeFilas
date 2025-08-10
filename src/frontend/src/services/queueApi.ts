import axios from "axios";
import { apiClient } from './api/index';
import type { Queue, Customer as QueueCustomer, CustomerStatus, QueueStatus } from "@/shared/types/queue";

interface CreateQueueData {
  name: string;
  description?: string;
  maxSize: number;
  estimatedServiceTime: number;
  autoStart?: boolean;
}

interface AddCustomerData {
  name: string;
  phoneNumber: string;
  notes?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const queueApi = {
  // Queue management
  async getQueues(): Promise<ApiResponse<Queue[]>> {
    const response = await apiClient.get('/queues');
    return response.data;
  },

  async getQueue(queueId: string): Promise<ApiResponse<Queue>> {
    const response = await apiClient.get(`/queues/${queueId}`);
    return response.data;
  },

  async createQueue(data: CreateQueueData): Promise<ApiResponse<Queue>> {
    const response = await apiClient.post('/queues', data);
    return response.data;
  },

  async updateQueue(queueId: string, data: Partial<Queue>): Promise<ApiResponse<Queue>> {
    const response = await apiClient.put(`/queues/${queueId}`, data);
    return response.data;
  },

  async deleteQueue(queueId: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/queues/${queueId}`);
    return response.data;
  },

  async updateQueueStatus(queueId: string, status: QueueStatus): Promise<ApiResponse<Queue>> {
    const response = await apiClient.put(`/queues/${queueId}/status`, { status });
    return response.data;
  },

  // Customer management
  async getQueueCustomers(queueId: string, params?: {
    status?: CustomerStatus;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<QueueCustomer[]>> {
    const response = await apiClient.get(`/queues/${queueId}/customers`, { params });
    return response.data;
  },

  async addCustomer(queueId: string, data: AddCustomerData): Promise<ApiResponse<QueueCustomer>> {
    const response = await apiClient.post(`/queues/${queueId}/customers`, data);
    return response.data;
  },

  async updateCustomerStatus(customerId: string, status: CustomerStatus): Promise<ApiResponse<QueueCustomer>> {
    const response = await apiClient.put(`/customers/${customerId}/status`, { status });
    return response.data;
  },

  async removeCustomer(customerId: string): Promise<ApiResponse<void>> {
    const response = await apiClient.delete(`/customers/${customerId}`);
    return response.data;
  },

  async getCustomerPosition(customerId: string): Promise<ApiResponse<{
    position: number;
    estimatedWaitTime: number;
  }>> {
    const response = await apiClient.get(`/customers/${customerId}/position`);
    return response.data;
  },

  // Queue actions
  async callNextCustomer(queueId: string): Promise<ApiResponse<QueueCustomer>> {
    const response = await apiClient.post(`/queues/${queueId}/call-next`);
    return response.data;
  },

  async serveCustomer(customerId: string): Promise<ApiResponse<QueueCustomer>> {
    const response = await apiClient.post(`/queues/customers/${customerId}/serve`);
    return response.data;
  },

  // Queue statistics
  async getQueueStats(queueId: string, params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{
    totalCustomers: number;
    averageWaitTime: number;
    customersServed: number;
    customersLeft: number;
    peakHours: Array<{ hour: number; count: number }>;
  }>> {
    const response = await apiClient.get(`/queues/${queueId}/stats`, { params });
    return response.data;
  },

  async getBusinessStats(params?: {
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{
    totalQueues: number;
    totalCustomers: number;
    averageWaitTime: number;
    customersServed: number;
    dailyStats: Array<{
      date: string;
      customers: number;
      avgWaitTime: number;
    }>;
  }>> {
    const response = await apiClient.get('/queues/stats', { params });
    return response.data;
  }
};

export default queueApi;
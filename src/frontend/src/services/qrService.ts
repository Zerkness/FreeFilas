import axios from 'axios';
import type { QRResponse, QRCustomizationRequest } from '../types/qr.types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const qrApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
qrApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const qrService = {
  /**
   * Get QR code data for a queue
   */
  async getQRCode(queueId: string): Promise<QRResponse> {
    try {
      const response = await qrApi.get<QRResponse>(`/queues/${queueId}/qr`);
      return response.data;
    } catch (error) {
      console.error('Error fetching QR code:', error);
      throw new Error('Failed to fetch QR code');
    }
  },

  /**
   * Update QR customization for a queue
   */
  async updateQRCustomization(
    queueId: string,
    customization: QRCustomizationRequest
  ): Promise<QRResponse> {
    try {
      const response = await qrApi.put<QRResponse>(
        `/queues/${queueId}/qr/customize`,
        customization
      );
      return response.data;
    } catch (error) {
      console.error('Error updating QR customization:', error);
      throw new Error('Failed to update QR customization');
    }
  },

  /**
   * Generate new QR token for a queue
   */
  async regenerateQRToken(queueId: string): Promise<QRResponse> {
    try {
      const response = await qrApi.post<QRResponse>(`/queues/${queueId}/qr/regenerate`);
      return response.data;
    } catch (error) {
      console.error('Error regenerating QR token:', error);
      throw new Error('Failed to regenerate QR token');
    }
  },

  /**
   * Get QR code statistics
   */
  async getQRStats(queueId: string, period: 'day' | 'week' | 'month' = 'day') {
    try {
      const response = await qrApi.get(`/queues/${queueId}/qr/stats`, {
        params: { period }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching QR stats:', error);
      throw new Error('Failed to fetch QR statistics');
    }
  },

  /**
   * Track QR code scan
   */
  async trackQRScan(queueId: string, metadata?: Record<string, any>) {
    try {
      const response = await qrApi.post(`/queues/${queueId}/qr/track-scan`, {
        timestamp: new Date().toISOString(),
        metadata
      });
      return response.data;
    } catch (error) {
      console.error('Error tracking QR scan:', error);
      // Don't throw error for tracking, just log it
    }
  },

  /**
   * Get queue info by token (public endpoint)
   */
  async getQueueByToken(token: string) {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/queue/token/${token}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching queue by token:', error);
      throw new Error('Failed to fetch queue information');
    }
  },

  /**
   * Join queue by token (public endpoint)
   */
  async joinQueueByToken(
    token: string,
    customerData: {
      name: string;
      phoneNumber: string;
      email?: string;
    }
  ) {
    try {
      const response = await axios.post(`${API_BASE_URL}/public/queue/join`, {
        token,
        ...customerData
      });
      return response.data;
    } catch (error) {
      console.error('Error joining queue by token:', error);
      throw new Error('Failed to join queue');
    }
  },

  /**
   * Validate QR token
   */
  async validateToken(token: string): Promise<{ valid: boolean; queueId?: string; expired?: boolean }> {
    try {
      const response = await axios.get(`${API_BASE_URL}/public/queue/validate/${token}`);
      return response.data;
    } catch (error) {
      console.error('Error validating token:', error);
      return { valid: false };
    }
  },

  /**
   * Get QR code image as blob
   */
  async getQRImage(
    queueId: string,
    options: {
      size?: number;
      format?: 'png' | 'svg';
      color?: string;
      backgroundColor?: string;
    } = {}
  ): Promise<Blob> {
    try {
      const response = await qrApi.get(`/queues/${queueId}/qr/image`, {
        params: options,
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching QR image:', error);
      throw new Error('Failed to fetch QR image');
    }
  },

  /**
   * Upload logo for QR customization
   */
  async uploadLogo(file: File): Promise<{ url: string }> {
    try {
      const formData = new FormData();
      formData.append('logo', file);
      
      const response = await qrApi.post('/upload/logo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      console.error('Error uploading logo:', error);
      throw new Error('Failed to upload logo');
    }
  },

  /**
   * Delete uploaded logo
   */
  async deleteLogo(logoUrl: string): Promise<void> {
    try {
      await qrApi.delete('/upload/logo', {
        data: { logoUrl }
      });
    } catch (error) {
      console.error('Error deleting logo:', error);
      throw new Error('Failed to delete logo');
    }
  },
};

export default qrService;
import axios from 'axios';
import type { AnalyticsResponse, RealtimeResponse, QRAnalytics, ExportOptions } from '../types/analytics.types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const analyticsApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
analyticsApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const analyticsService = {
  /**
   * Get analytics data for a queue
   */
  async getQueueAnalytics(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'day'
  ): Promise<AnalyticsResponse> {
    try {
      const response = await analyticsApi.get<AnalyticsResponse>(
        `/queues/${queueId}/analytics`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching queue analytics:', error);
      throw new Error('Failed to fetch analytics data');
    }
  },

  /**
   * Get real-time activity for a queue
   */
  async getRealtimeActivity(queueId: string): Promise<RealtimeResponse> {
    try {
      const response = await analyticsApi.get<RealtimeResponse>(
        `/queues/${queueId}/analytics/realtime`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching realtime activity:', error);
      throw new Error('Failed to fetch real-time activity');
    }
  },

  /**
   * Get business-wide analytics
   */
  async getBusinessAnalytics(
    businessId: string,
    period: 'day' | 'week' | 'month' = 'week'
  ) {
    try {
      const response = await analyticsApi.get(
        `/business/${businessId}/analytics`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching business analytics:', error);
      throw new Error('Failed to fetch business analytics');
    }
  },

  /**
   * Get conversion funnel data
   */
  async getConversionFunnel(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'day'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/conversion`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching conversion funnel:', error);
      throw new Error('Failed to fetch conversion data');
    }
  },

  /**
   * Get performance metrics
   */
  async getPerformanceMetrics(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'day'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/performance`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      throw new Error('Failed to fetch performance metrics');
    }
  },

  /**
   * Get peak hours analysis
   */
  async getPeakHours(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'week'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/peak-hours`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching peak hours:', error);
      throw new Error('Failed to fetch peak hours data');
    }
  },

  /**
   * Export analytics report
   */
  async exportReport(
    queueId: string,
    options: ExportOptions
  ): Promise<Blob> {
    try {
      const response = await analyticsApi.post(
        `/queues/${queueId}/analytics/export`,
        options,
        { responseType: 'blob' }
      );
      return response.data;
    } catch (error) {
      console.error('Error exporting report:', error);
      throw new Error('Failed to export analytics report');
    }
  },

  /**
   * Track custom event
   */
  async trackEvent(
    queueId: string,
    eventType: string,
    metadata?: Record<string, any>
  ) {
    try {
      const response = await analyticsApi.post(
        `/queues/${queueId}/analytics/track`,
        {
          eventType,
          timestamp: new Date().toISOString(),
          metadata
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error tracking event:', error);
      // Don't throw error for tracking, just log it
    }
  },

  /**
   * Get customer journey analytics
   */
  async getCustomerJourney(
    queueId: string,
    customerId?: string,
    period: 'day' | 'week' | 'month' = 'day'
  ) {
    try {
      const params: any = { period };
      if (customerId) {
        params.customerId = customerId;
      }
      
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/customer-journey`,
        { params }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching customer journey:', error);
      throw new Error('Failed to fetch customer journey data');
    }
  },

  /**
   * Get WhatsApp specific analytics
   */
  async getWhatsAppAnalytics(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'day'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/whatsapp`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching WhatsApp analytics:', error);
      throw new Error('Failed to fetch WhatsApp analytics');
    }
  },

  /**
   * Get QR code specific analytics
   */
  async getQRAnalytics(
    queueId: string,
    period: 'day' | 'week' | 'month' = 'day'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/qr`,
        { params: { period } }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching QR analytics:', error);
      throw new Error('Failed to fetch QR analytics');
    }
  },

  /**
   * Get comparative analytics (compare periods)
   */
  async getComparativeAnalytics(
    queueId: string,
    currentPeriod: 'day' | 'week' | 'month',
    previousPeriod: 'day' | 'week' | 'month'
  ) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/compare`,
        {
          params: {
            current: currentPeriod,
            previous: previousPeriod
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching comparative analytics:', error);
      throw new Error('Failed to fetch comparative analytics');
    }
  },

  /**
   * Get analytics summary for dashboard
   */
  async getAnalyticsSummary(queueId: string) {
    try {
      const response = await analyticsApi.get(
        `/queues/${queueId}/analytics/summary`
      );
      return response.data;
    } catch (error) {
      console.error('Error fetching analytics summary:', error);
      throw new Error('Failed to fetch analytics summary');
    }
  },
};

export default analyticsService;
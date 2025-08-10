import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { message } from 'antd';
import { analyticsService } from '../services/analyticsService';
import type { AnalyticsResponse, RealtimeResponse, ExportOptions } from '../types/analytics.types';
import { ANALYTICS_PERIODS } from '../types/analytics.types';

export const useQueueAnalytics = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: analytics,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['queue-analytics', queueId, period],
    queryFn: () => analyticsService.getQueueAnalytics(queueId, period),
    enabled: !!queueId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    cacheTime: 5 * 60 * 1000, // 5 minutes
  });

  // Calculate growth percentages
  const growthMetrics = useMemo(() => {
    if (!analytics?.current || !analytics?.previous) return null;

    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    return {
      totalScans: calculateGrowth(
        analytics.current.totalScans,
        analytics.previous.totalScans
      ),
      totalJoins: calculateGrowth(
        analytics.current.totalJoins,
        analytics.previous.totalJoins
      ),
      conversionRate: calculateGrowth(
        analytics.current.conversionRate,
        analytics.previous.conversionRate
      ),
      avgWaitTime: calculateGrowth(
        analytics.current.avgWaitTime,
        analytics.previous.avgWaitTime
      ),
    };
  }, [analytics]);

  return {
    analytics,
    growthMetrics,
    isLoading,
    error,
    refetch,
  };
};

export const useRealtimeAnalytics = (queueId: string, enabled: boolean = true) => {
  const {
    data: realtimeData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['realtime-analytics', queueId],
    queryFn: () => analyticsService.getRealtimeActivity(queueId),
    enabled: !!queueId && enabled,
    refetchInterval: 10000, // Refetch every 10 seconds
    staleTime: 5000, // 5 seconds
  });

  return {
    realtimeData,
    isLoading,
    error,
    refetch,
  };
};

export const useBusinessAnalytics = (
  businessId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'week'
) => {
  const {
    data: businessAnalytics,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['business-analytics', businessId, period],
    queryFn: () => analyticsService.getBusinessAnalytics(businessId, period),
    enabled: !!businessId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    businessAnalytics,
    isLoading,
    error,
    refetch,
  };
};

export const useConversionFunnel = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: conversionData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['conversion-funnel', queueId, period],
    queryFn: () => analyticsService.getConversionFunnel(queueId, period),
    enabled: !!queueId,
    staleTime: 3 * 60 * 1000, // 3 minutes
  });

  // Calculate conversion rates for each step
  const conversionRates = useMemo(() => {
    if (!conversionData?.steps) return [];

    return conversionData.steps.map((step: any, index: number) => {
      if (index === 0) {
        return { ...step, rate: 100 };
      }
      const previousStep = conversionData.steps[index - 1];
      const rate = previousStep.count > 0 ? (step.count / previousStep.count) * 100 : 0;
      return { ...step, rate };
    });
  }, [conversionData]);

  return {
    conversionData,
    conversionRates,
    isLoading,
    error,
    refetch,
  };
};

export const usePerformanceMetrics = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: performanceData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['performance-metrics', queueId, period],
    queryFn: () => analyticsService.getPerformanceMetrics(queueId, period),
    enabled: !!queueId,
    staleTime: 3 * 60 * 1000, // 3 minutes
  });

  return {
    performanceData,
    isLoading,
    error,
    refetch,
  };
};

export const usePeakHours = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'week'
) => {
  const {
    data: peakHoursData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['peak-hours', queueId, period],
    queryFn: () => analyticsService.getPeakHours(queueId, period),
    enabled: !!queueId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    peakHoursData,
    isLoading,
    error,
    refetch,
  };
};

export const useAnalyticsExport = () => {
  const [isExporting, setIsExporting] = useState(false);

  const exportReport = useCallback(async (
    queueId: string,
    options: ExportOptions
  ) => {
    setIsExporting(true);
    try {
      const blob = await analyticsService.exportReport(queueId, options);
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `analytics-report-${new Date().toISOString().split('T')[0]}.${options.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      message.success('Reporte exportado correctamente');
    } catch (error) {
      console.error('Error exporting report:', error);
      message.error('Error al exportar el reporte');
    } finally {
      setIsExporting(false);
    }
  }, []);

  return {
    exportReport,
    isExporting,
  };
};

export const useEventTracking = () => {
  const trackEventMutation = useMutation({
    mutationFn: ({ queueId, eventType, metadata }: {
      queueId: string;
      eventType: string;
      metadata?: Record<string, any>;
    }) => analyticsService.trackEvent(queueId, eventType, metadata),
    onError: (error) => {
      console.error('Error tracking event:', error);
    },
  });

  const trackEvent = useCallback((
    queueId: string,
    eventType: string,
    metadata?: Record<string, any>
  ) => {
    trackEventMutation.mutate({ queueId, eventType, metadata });
  }, [trackEventMutation]);

  return {
    trackEvent,
    isTracking: trackEventMutation.isPending,
  };
};

export const useCustomerJourney = (
  queueId: string,
  customerId?: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: journeyData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['customer-journey', queueId, customerId, period],
    queryFn: () => analyticsService.getCustomerJourney(queueId, customerId, period),
    enabled: !!queueId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    journeyData,
    isLoading,
    error,
    refetch,
  };
};

export const useWhatsAppAnalytics = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: whatsappData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['whatsapp-analytics', queueId, period],
    queryFn: () => analyticsService.getWhatsAppAnalytics(queueId, period),
    enabled: !!queueId,
    staleTime: 3 * 60 * 1000, // 3 minutes
  });

  return {
    whatsappData,
    isLoading,
    error,
    refetch,
  };
};

export const useQRAnalytics = (
  queueId: string,
  period: 'day' | 'week' | 'month' | 'year' = 'day'
) => {
  const {
    data: qrData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['qr-analytics', queueId, period],
    queryFn: () => analyticsService.getQRAnalytics(queueId, period),
    enabled: !!queueId,
    staleTime: 3 * 60 * 1000, // 3 minutes
  });

  return {
    qrData,
    isLoading,
    error,
    refetch,
  };
};

export const useComparativeAnalytics = (
  queueId: string,
  currentPeriod: 'day' | 'week' | 'month' | 'year',
  previousPeriod: 'day' | 'week' | 'month' | 'year'
) => {
  const {
    data: comparativeData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['comparative-analytics', queueId, currentPeriod, previousPeriod],
    queryFn: () => analyticsService.getComparativeAnalytics(queueId, currentPeriod, previousPeriod),
    enabled: !!queueId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  return {
    comparativeData,
    isLoading,
    error,
    refetch,
  };
};

export const useAnalyticsSummary = (queueId: string) => {
  const {
    data: summary,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['analytics-summary', queueId],
    queryFn: () => analyticsService.getAnalyticsSummary(queueId),
    enabled: !!queueId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return {
    summary,
    isLoading,
    error,
    refetch,
  };
};

export default useQueueAnalytics;
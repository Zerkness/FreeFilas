// QR Components Export
export { default as QRGenerator } from './QRGenerator';
export { default as QRCustomization } from './QRCustomization';
export { default as QRPreview } from './QRPreview';
export { default as QRStats } from './QRStats';
export { default as QRScanner } from './QRScanner';
export { default as QRAnalytics } from './QRAnalytics';
export { default as QRIntegration } from './QRIntegration';

// Re-export types for convenience
export type {
  QRDisplayProps,
  QRCustomizationOptions,
  QRMessageTemplate,
  QRGenerationOptions,
  QRDownloadOptions,
} from '../../types/qr.types';

export type {
  QRAnalytics as QRAnalyticsData,
  DailyStats,
  RealtimeActivity,
  ConversionMetrics,
  PerformanceMetrics,
} from '../../types/analytics.types';
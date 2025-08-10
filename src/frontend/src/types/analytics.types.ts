export interface QRAnalytics {
  queueId: string;
  totalScans: number;
  whatsappMessages: number;
  successfulJoins: number;
  conversionRate: number;
  dailyStats: DailyStats[];
  realTimeActivity: RealtimeActivity[];
}

export interface DailyStats {
  date: string;
  scans: number;
  messages: number;
  joins: number;
}

export interface RealtimeActivity {
  id: string;
  type: 'scan' | 'message' | 'join' | 'leave';
  timestamp: Date;
  customerName?: string;
  phoneNumber?: string;
  metadata?: Record<string, any>;
}

export interface AnalyticsResponse {
  queueId: string;
  period: 'day' | 'week' | 'month';
  metrics: QRAnalytics;
}

export interface RealtimeResponse {
  queueId: string;
  activity: RealtimeActivity[];
}

export interface ConversionMetrics {
  qrScans: number;
  whatsappClicks: number;
  successfulJoins: number;
  conversionRate: number;
  dropOffRate: number;
}

export interface PerformanceMetrics {
  averageResponseTime: number;
  successRate: number;
  errorRate: number;
  peakHours: Array<{ hour: number; activity: number }>;
}

export interface AnalyticsPeriod {
  label: string;
  value: 'day' | 'week' | 'month' | 'year';
  days: number;
}

export const ANALYTICS_PERIODS: AnalyticsPeriod[] = [
  { label: 'Último día', value: 'day', days: 1 },
  { label: 'Última semana', value: 'week', days: 7 },
  { label: 'Último mes', value: 'month', days: 30 },
  { label: 'Último año', value: 'year', days: 365 },
];

export interface ChartDataPoint {
  date: string;
  scans: number;
  messages: number;
  joins: number;
  conversionRate: number;
}

export interface ExportOptions {
  format: 'pdf' | 'excel' | 'csv';
  period: 'day' | 'week' | 'month';
  includeCharts: boolean;
  includeRawData: boolean;
}

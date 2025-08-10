import { redisManager } from '../config/redis';
import { AppCacheService } from './cache.service';
import { logger } from '../utils/logger';
import { performance } from 'perf_hooks';
import os from 'os';

// Type definitions for monitoring
interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  freeMemory: number;
  totalMemory: number;
  uptime: number;
  loadAverage: number[];
  platform: string;
  nodeVersion: string;
}

interface ApplicationMetrics {
  processMemory: NodeJS.MemoryUsage;
  eventLoopLag: number;
  activeHandles: number;
  activeRequests: number;
  uptime: number;
}

interface RedisMetrics {
  status: 'connected' | 'disconnected';
  latency: number;
  memoryUsage: string;
  totalKeys: number;
  hitRate: number;
  uptime: number;
  error?: string;
}

interface DatabaseMetrics {
  status: 'connected' | 'disconnected';
  activeConnections: number;
  totalQueries: number;
  averageQueryTime: number;
  error?: string;
}

interface MonitoringAlert {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  value: number;
  threshold: number;
  timestamp?: number;
}

interface AlertsData {
  alerts: MonitoringAlert[];
  timestamp: number;
}

interface CombinedMetrics {
  timestamp: number;
  system: SystemMetrics;
  application: ApplicationMetrics;
  redis: RedisMetrics;
  database: DatabaseMetrics;
}

/**
 * Real-time monitoring service for FreeFilas
 */
export class MonitoringService {
  private static metricsInterval: NodeJS.Timeout | null = null;
  private static alertThresholds = {
    cpuUsage: 80, // %
    memoryUsage: 85, // %
    responseTime: 2000, // ms
    errorRate: 5, // %
    queueSize: 1000, // items
    redisLatency: 100, // ms
  };

  /**
   * Start monitoring service
   */
  static startMonitoring(intervalMs: number = 30000): void {
    if (this.metricsInterval) {
      logger.warn('Monitoring service already running');
      return;
    }

    logger.info('Starting monitoring service...');
    
    this.metricsInterval = setInterval(async () => {
      try {
        await this.collectMetrics();
      } catch (error) {
        logger.error('Error collecting metrics:', error);
      }
    }, intervalMs);

    // Collect initial metrics
    this.collectMetrics();
  }

  /**
   * Stop monitoring service
   */
  static stopMonitoring(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
      logger.info('Monitoring service stopped');
    }
  }

  /**
   * Collect system and application metrics
   */
  static async collectMetrics(): Promise<void> {
    const timestamp = Date.now();
    
    try {
      // System metrics
      const systemMetrics = await this.getSystemMetrics();
      
      // Application metrics
      const appMetrics = await this.getApplicationMetrics();
      
      // Redis metrics
      const redisMetrics = await this.getRedisMetrics();
      
      // Database metrics
      const dbMetrics = await this.getDatabaseMetrics();
      
      // Combine all metrics
      const allMetrics = {
        timestamp,
        system: systemMetrics,
        application: appMetrics,
        redis: redisMetrics,
        database: dbMetrics,
      };

      // Store metrics in Redis with TTL
      await AppCacheService.cacheMetrics(
        `metrics:${timestamp}`,
        allMetrics,
        3600 // 1 hour TTL
      );

      // Store latest metrics
      await AppCacheService.cacheMetrics(
        'metrics:latest',
        allMetrics,
        300 // 5 minutes TTL
      );

      // Check for alerts
      await this.checkAlerts(allMetrics);

      logger.debug('Metrics collected successfully', {
        timestamp,
        cpu: systemMetrics.cpuUsage,
        memory: systemMetrics.memoryUsage,
        redis: redisMetrics.status,
      });
    } catch (error) {
      logger.error('Error in collectMetrics:', error);
    }
  }

  /**
   * Get system metrics
   */
  static async getSystemMetrics(): Promise<{
    cpuUsage: number;
    memoryUsage: number;
    freeMemory: number;
    totalMemory: number;
    uptime: number;
    loadAverage: number[];
    platform: string;
    nodeVersion: string;
  }> {
    const cpuUsage = await this.getCpuUsage();
    const totalMemory = os.totalmem();
    const freeMemory = os.freemem();
    const memoryUsage = ((totalMemory - freeMemory) / totalMemory) * 100;

    return {
      cpuUsage,
      memoryUsage: Math.round(memoryUsage * 100) / 100,
      freeMemory,
      totalMemory,
      uptime: os.uptime(),
      loadAverage: os.loadavg(),
      platform: os.platform(),
      nodeVersion: process.version,
    };
  }

  /**
   * Get CPU usage percentage
   */
  static async getCpuUsage(): Promise<number> {
    return new Promise((resolve) => {
      const startMeasure = process.cpuUsage();
      const startTime = process.hrtime();

      setTimeout(() => {
        const endMeasure = process.cpuUsage(startMeasure);
        const endTime = process.hrtime(startTime);
        
        const totalTime = endTime[0] * 1000000 + endTime[1] / 1000; // microseconds
        const cpuTime = (endMeasure.user + endMeasure.system); // microseconds
        
        const cpuUsage = (cpuTime / totalTime) * 100;
        resolve(Math.round(cpuUsage * 100) / 100);
      }, 100);
    });
  }

  /**
   * Get application metrics
   */
  static async getApplicationMetrics(): Promise<{
    processMemory: NodeJS.MemoryUsage;
    eventLoopLag: number;
    activeHandles: number;
    activeRequests: number;
    uptime: number;
  }> {
    const eventLoopLag = await this.getEventLoopLag();
    
    return {
      processMemory: process.memoryUsage(),
      eventLoopLag,
      activeHandles: (process as NodeJS.Process & { _getActiveHandles(): unknown[] })._getActiveHandles().length,
      activeRequests: (process as NodeJS.Process & { _getActiveRequests(): unknown[] })._getActiveRequests().length,
      uptime: process.uptime(),
    };
  }

  /**
   * Get event loop lag
   */
  static async getEventLoopLag(): Promise<number> {
    return new Promise((resolve) => {
      const start = performance.now();
      setImmediate(() => {
        const lag = performance.now() - start;
        resolve(Math.round(lag * 100) / 100);
      });
    });
  }

  /**
   * Get Redis metrics
   */
  static async getRedisMetrics(): Promise<{
    status: 'connected' | 'disconnected';
    latency: number;
    memoryUsage: string;
    totalKeys: number;
    hitRate: number;
    uptime: number;
    error?: string;
  }> {
    try {
      const startTime = performance.now();
      const redis = redisManager.getClient();
      
      // Test Redis connectivity
      await redis.ping();
      const latency = Math.round((performance.now() - startTime) * 100) / 100;
      
      // Get Redis stats
      const stats = await AppCacheService.getCacheStats();
      
      return {
        status: 'connected',
        latency,
        memoryUsage: stats.memoryUsage,
        totalKeys: stats.totalKeys,
        hitRate: stats.hitRate,
        uptime: stats.uptime,
      };
    } catch (error) {
      return {
        status: 'disconnected',
        latency: -1,
        memoryUsage: 'Unknown',
        totalKeys: 0,
        hitRate: 0,
        uptime: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Get database metrics
   */
  static async getDatabaseMetrics(): Promise<{
    status: 'connected' | 'disconnected';
    latency: number;
    activeConnections: number;
    error?: string;
  }> {
    try {
      const startTime = performance.now();
      
      // This would typically use Prisma to check database connectivity
      // For now, we'll simulate a database check
      const latency = Math.round((performance.now() - startTime) * 100) / 100;
      
      return {
        status: 'connected',
        latency,
        activeConnections: 1, // This would come from actual DB metrics
      };
    } catch (error) {
      return {
        status: 'disconnected',
        latency: -1,
        activeConnections: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Check for alerts based on thresholds
   */
  static async checkAlerts(metrics: CombinedMetrics): Promise<void> {
    const alerts: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
      message: string;
      value: number;
      threshold: number;
    }> = [];

    // CPU usage alert
    if (metrics.system.cpuUsage > this.alertThresholds.cpuUsage) {
      alerts.push({
        type: 'cpu_usage',
        severity: metrics.system.cpuUsage > 95 ? 'critical' : 'high',
        message: `High CPU usage detected: ${metrics.system.cpuUsage}%`,
        value: metrics.system.cpuUsage,
        threshold: this.alertThresholds.cpuUsage,
      });
    }

    // Memory usage alert
    if (metrics.system.memoryUsage > this.alertThresholds.memoryUsage) {
      alerts.push({
        type: 'memory_usage',
        severity: metrics.system.memoryUsage > 95 ? 'critical' : 'high',
        message: `High memory usage detected: ${metrics.system.memoryUsage}%`,
        value: metrics.system.memoryUsage,
        threshold: this.alertThresholds.memoryUsage,
      });
    }

    // Redis latency alert
    if (metrics.redis.latency > this.alertThresholds.redisLatency) {
      alerts.push({
        type: 'redis_latency',
        severity: metrics.redis.latency > 500 ? 'high' : 'medium',
        message: `High Redis latency detected: ${metrics.redis.latency}ms`,
        value: metrics.redis.latency,
        threshold: this.alertThresholds.redisLatency,
      });
    }

    // Redis disconnection alert
    if (metrics.redis.status === 'disconnected') {
      alerts.push({
        type: 'redis_disconnected',
        severity: 'critical',
        message: 'Redis connection lost',
        value: 0,
        threshold: 1,
      });
    }

    // Database disconnection alert
    if (metrics.database.status === 'disconnected') {
      alerts.push({
        type: 'database_disconnected',
        severity: 'critical',
        message: 'Database connection lost',
        value: 0,
        threshold: 1,
      });
    }

    // Store alerts if any
    if (alerts.length > 0) {
      await this.storeAlerts(alerts);
      
      // Log critical alerts
      alerts.forEach(alert => {
        if (alert.severity === 'critical') {
          logger.error(`CRITICAL ALERT: ${alert.message}`);
        } else if (alert.severity === 'high') {
          logger.warn(`HIGH ALERT: ${alert.message}`);
        }
      });
    }
  }

  /**
   * Store alerts in Redis
   */
  static async storeAlerts(alerts: MonitoringAlert[]): Promise<void> {
    const timestamp = Date.now();
    
    try {
      // Store individual alerts
      for (const alert of alerts) {
        await AppCacheService.cacheMetrics(
          `alert:${timestamp}:${alert.type}`,
          { ...alert, timestamp },
          86400 // 24 hours TTL
        );
      }

      // Store latest alerts summary
      await AppCacheService.cacheMetrics(
        'alerts:latest',
        { alerts, timestamp },
        3600 // 1 hour TTL
      );
    } catch (error) {
      logger.error('Error storing alerts:', error);
    }
  }

  /**
   * Get latest metrics
   */
  static async getLatestMetrics(): Promise<CombinedMetrics | null> {
    return await AppCacheService.getCachedMetrics('metrics:latest');
  }

  /**
   * Get metrics history
   */
  static async getMetricsHistory(hours: number = 24): Promise<CombinedMetrics[]> {
    try {
      const redis = redisManager.getClient();
      const endTime = Date.now();
      const startTime = endTime - (hours * 60 * 60 * 1000);
      
      const keys = await redis.keys('metrics:*');
      const metricsKeys = keys
        .filter(key => {
          const parts = key.split(':');
          const timestampStr = parts[1];
          if (!timestampStr) return false;
          
          const timestamp = parseInt(timestampStr, 10);
          return timestamp >= startTime && timestamp <= endTime && !isNaN(timestamp);
        })
        .sort();

      const metrics = [];
      for (const key of metricsKeys) {
        const data = await AppCacheService.getCachedMetrics(key);
        if (data) {
          metrics.push(data);
        }
      }

      return metrics;
    } catch (error) {
      logger.error('Error getting metrics history:', error);
      return [];
    }
  }

  /**
   * Get latest alerts
   */
  static async getLatestAlerts(): Promise<AlertsData | null> {
    return await AppCacheService.getCachedMetrics('alerts:latest');
  }

  /**
   * Update alert thresholds
   */
  static updateAlertThresholds(newThresholds: Partial<typeof MonitoringService.alertThresholds>): void {
    this.alertThresholds = { ...this.alertThresholds, ...newThresholds };
    logger.info('Alert thresholds updated', this.alertThresholds);
  }

  /**
   * Get current alert thresholds
   */
  static getAlertThresholds(): typeof MonitoringService.alertThresholds {
    return { ...this.alertThresholds };
  }

  /**
   * Health check for monitoring service
   */
  static async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    isRunning: boolean;
    lastCollection?: number;
    error?: string;
  }> {
    try {
      const isRunning = this.metricsInterval !== null;
      const latestMetrics = await this.getLatestMetrics();
      
      return {
        status: isRunning && latestMetrics ? 'healthy' : 'unhealthy',
        isRunning,
        lastCollection: latestMetrics?.timestamp,
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        isRunning: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

export default MonitoringService;
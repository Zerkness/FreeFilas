import { redisManager, CacheService } from '../config/redis';
import { logger } from '../utils/logger';

// Type definitions for cache service
interface QueueData {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  isActive: boolean;
  maxCapacity?: number;
  estimatedWaitTime?: number;
  currentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

interface UserSessionData {
  userId: string;
  businessId?: string;
  email: string;
  role: string;
  permissions: string[];
  lastActivity: Date;
  ipAddress?: string;
  userAgent?: string;
}

interface BusinessData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  isActive: boolean;
  plan: string;
  settings: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

interface QueueStats {
  queueId: string;
  totalCustomers: number;
  averageWaitTime: number;
  completedToday: number;
  currentWaitTime: number;
  peakHours: Array<{ hour: number; count: number }>;
  timestamp: Date;
}

interface AnalyticsData {
  businessId: string;
  period: string;
  metrics: {
    totalQueues: number;
    totalCustomers: number;
    averageWaitTime: number;
    completionRate: number;
    customerSatisfaction?: number;
  };
  trends: Record<string, number[]>;
  timestamp: Date;
}

/**
 * Enhanced cache service for FreeFilas application
 */
export class AppCacheService {
  private static _cacheService: CacheService | null = null;

  private static get cacheService(): CacheService {
    if (!this._cacheService) {
      this._cacheService = CacheService.getInstance();
    }
    return this._cacheService;
  }

  // Generic cache helpers
  static async set<T>(key: string, value: T, ttl: number = 3600, tags?: string[]): Promise<void> {
    if (tags && tags.length > 0) {
      return await this.cacheService.setWithTags(key, value, tags, ttl);
    }
    return await this.cacheService.set(key, value, ttl);
  }

  static async get<T = unknown>(key: string): Promise<T | null> {
    return await this.cacheService.get<T>(key);
  }

  static async delete(key: string): Promise<void> {
    return await this.cacheService.del(key);
  }

  /**
   * Cache queue data
   */
  static async cacheQueue(queueId: string, queueData: QueueData, ttl: number = 300): Promise<void> {
    const key = `queue:${queueId}`;
    await this.set(key, queueData, ttl, ['queue', `business:${queueData.businessId}`]);
    logger.debug(`Queue cached: ${queueId}`);
  }

  /**
   * Get cached queue data
   */
  static async getCachedQueue(queueId: string): Promise<QueueData | null> {
    const key = `queue:${queueId}`;
    return await this.get(key);
  }

  /**
   * Cache user session data
   */
  static async cacheUserSession(userId: string, sessionData: UserSessionData, ttl: number = 3600): Promise<void> {
    const key = `user:session:${userId}`;
    await this.set(key, sessionData, ttl, ['user', 'session']);
    logger.debug(`User session cached: ${userId}`);
  }

  /**
   * Get cached user session
   */
  static async getCachedUserSession(userId: string): Promise<UserSessionData | null> {
    const key = `user:session:${userId}`;
    return await this.get(key);
  }

  /**
   * Cache business data
   */
  static async cacheBusiness(businessId: string, businessData: BusinessData, ttl: number = 600): Promise<void> {
    const key = `business:${businessId}`;
    await this.set(key, businessData, ttl, ['business']);
    logger.debug(`Business cached: ${businessId}`);
  }

  /**
   * Get cached business data
   */
  static async getCachedBusiness(businessId: string): Promise<BusinessData | null> {
    const key = `business:${businessId}`;
    return await this.get(key);
  }

  /**
   * Cache queue statistics
   */
  static async cacheQueueStats(queueId: string, stats: QueueStats, ttl: number = 60): Promise<void> {
    const key = `queue:stats:${queueId}`;
    await this.set(key, stats, ttl, ['queue', 'stats']);
    logger.debug(`Queue stats cached: ${queueId}`);
  }

  /**
   * Get cached queue statistics
   */
  static async getCachedQueueStats(queueId: string): Promise<QueueStats | null> {
    const key = `queue:stats:${queueId}`;
    return await this.get(key);
  }

  /**
   * Cache API rate limit data
   */
  static async cacheRateLimit(identifier: string, count: number, ttl: number = 3600): Promise<void> {
    const key = `rate_limit:${identifier}`;
    await this.set(key, { count, timestamp: Date.now() }, ttl, ['rate_limit']);
  }

  /**
   * Get rate limit data
   */
  static async getRateLimit(identifier: string): Promise<{ count: number; timestamp: number } | null> {
    const key = `rate_limit:${identifier}`;
    return await this.get(key);
  }

  /**
   * Increment rate limit counter
   */
  static async incrementRateLimit(identifier: string, ttl: number = 3600): Promise<number> {
    try {
      const redis = redisManager.getClient();
      const key = `rate_limit:${identifier}`;
      
      const multi = redis.multi();
      multi.incr(key);
      multi.expire(key, ttl);
      
      const results = await multi.exec();
      const count = (Array.isArray(results) && typeof results[0] === 'number') ? (results[0] as number) : undefined;
      
      logger.debug(`Rate limit incremented for ${identifier}: ${count ?? 1}`);
      return count ?? 1;
    } catch (error) {
      logger.error(`Error incrementing rate limit for ${identifier}:`, error);
      return 1;
    }
  }

  /**
   * Cache WhatsApp message status
   */
  static async cacheWhatsAppStatus(messageId: string, status: string, ttl: number = 1800): Promise<void> {
    const key = `whatsapp:status:${messageId}`;
    await this.set(key, { status, timestamp: Date.now() }, ttl, ['whatsapp', 'status']);
    logger.debug(`WhatsApp status cached: ${messageId} - ${status}`);
  }

  /**
   * Get cached WhatsApp message status
   */
  static async getCachedWhatsAppStatus(messageId: string): Promise<{ status: string; timestamp: number } | null> {
    const key = `whatsapp:status:${messageId}`;
    return await this.get(key);
  }

  /**
   * Cache queue position for a customer
   */
  static async cacheQueuePosition(queueId: string, customerId: string, position: number, ttl: number = 300): Promise<void> {
    const key = `queue:position:${queueId}:${customerId}`;
    await this.set(key, { position, timestamp: Date.now() }, ttl, ['queue', 'position']);
    logger.debug(`Queue position cached: ${queueId}:${customerId} - ${position}`);
  }

  /**
   * Get cached queue position
   */
  static async getCachedQueuePosition(queueId: string, customerId: string): Promise<{ position: number; timestamp: number } | null> {
    const key = `queue:position:${queueId}:${customerId}`;
    return await this.get(key);
  }

  /**
   * Cache business analytics data
   */
  static async cacheAnalytics(businessId: string, period: string, data: AnalyticsData, ttl: number = 1800): Promise<void> {
    const key = `analytics:${businessId}:${period}`;
    await this.set(key, data, ttl, ['analytics', `business:${businessId}`]);
    logger.debug(`Analytics cached: ${businessId}:${period}`);
  }

  /**
   * Get cached analytics data
   */
  static async getCachedAnalytics(businessId: string, period: string): Promise<AnalyticsData | null> {
    const key = `analytics:${businessId}:${period}`;
    return await this.get(key);
  }

  /**
   * Invalidate all cache for a business
   */
  static async invalidateBusinessCache(businessId: string): Promise<void> {
    await this.cacheService.invalidateByTag(`business:${businessId}`);
    logger.info(`Business cache invalidated: ${businessId}`);
  }

  /**
   * Invalidate all queue-related cache
   */
  static async invalidateQueueCache(): Promise<void> {
    await this.cacheService.invalidateByTag('queue');
    logger.info('Queue cache invalidated');
  }

  /**
   * Invalidate all user session cache
   */
  static async invalidateUserSessions(): Promise<void> {
    await this.cacheService.invalidateByTag('session');
    logger.info('User sessions cache invalidated');
  }

  /**
   * Get cache statistics
   */
  static async getCacheStats(): Promise<{
    totalKeys: number;
    memoryUsage: string;
    hitRate: number;
    uptime: number;
  }> {
    try {
      const redis = redisManager.getClient();
      const info = await redis.info('memory');
      const keyspace = await redis.info('keyspace');
      const stats = await redis.info('stats');
      
      // Parse memory usage
      const memoryMatch = info.match(/used_memory_human:([^\r\n]+)/);
      const memoryUsage = memoryMatch?.[1] ?? 'Unknown';
      
      // Parse total keys
      const keysMatch = keyspace.match(/keys=(\d+)/);
      const totalKeys = keysMatch?.[1] ? parseInt(keysMatch[1], 10) : 0;
      
      // Parse hit rate
      const hitsMatch = stats.match(/keyspace_hits:(\d+)/);
      const missesMatch = stats.match(/keyspace_misses:(\d+)/);
      const hits = hitsMatch?.[1] ? parseInt(hitsMatch[1], 10) : 0;
      const misses = missesMatch?.[1] ? parseInt(missesMatch[1], 10) : 0;
      const hitRate = hits + misses > 0 ? (hits / (hits + misses)) * 100 : 0;
      
      // Parse uptime
      const uptimeMatch = stats.match(/uptime_in_seconds:(\d+)/);
      const uptime = uptimeMatch?.[1] ? parseInt(uptimeMatch[1], 10) : 0;
      
      return {
        totalKeys,
        memoryUsage,
        hitRate: Math.round(hitRate * 100) / 100,
        uptime,
      };
    } catch (error) {
      logger.error('Error getting cache stats:', error);
      return {
        totalKeys: 0,
        memoryUsage: 'Unknown',
        hitRate: 0,
        uptime: 0,
      };
    }
  }

  /**
   * Warm up cache with essential data
   */
  static async warmUpCache(): Promise<void> {
    try {
      logger.info('Starting cache warm-up...');
      
      // This would typically load frequently accessed data
      // For now, we'll just log the intention
      logger.info('Cache warm-up completed');
    } catch (error) {
      logger.error('Error during cache warm-up:', error);
    }
  }

  /**
   * Cache metrics data
   */
  static async cacheMetrics(key: string, data: Record<string, unknown>, ttl: number = 3600): Promise<void> {
    await this.set(key, data, ttl, ['metrics']);
    logger.debug(`Metrics cached: ${key}`);
  }

  /**
   * Get cached metrics data
   */
  static async getCachedMetrics(key: string): Promise<Record<string, unknown> | null> {
    return await this.get<Record<string, unknown>>(key);
  }

  /**
   * Health check for cache service
   */
  static async healthCheck(): Promise<{
    status: 'healthy' | 'unhealthy';
    latency: number;
    error?: string;
  }> {
    const startTime = Date.now();
    
    try {
      const testKey = 'health:check';
      const testValue = { timestamp: Date.now() } as const;
      
      await this.set(testKey, testValue, 10);
      const retrieved = await this.get<typeof testValue>(testKey);
      await this.delete(testKey);
      
      const latency = Date.now() - startTime;
      
      if (retrieved && retrieved.timestamp === testValue.timestamp) {
        return { status: 'healthy', latency };
      } else {
        return { status: 'unhealthy', latency, error: 'Data integrity check failed' };
      }
    } catch (error) {
      const latency = Date.now() - startTime;
      return {
        status: 'unhealthy',
        latency,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}

export default AppCacheService;
import { createClient, RedisClientType } from 'redis';
import { logger } from '../utils/logger';

/**
 * Redis client configuration and connection management
 */
class RedisManager {
  private client: RedisClientType | null = null;
  private isConnected = false;

  /**
   * Initialize Redis connection
   */
  async connect(): Promise<void> {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      
      this.client = createClient({
        url: redisUrl,
        socket: {
          connectTimeout: 5000,
          lazyConnect: true,
        },
        // Socket options for Redis v5+
        socket: {
          connectTimeout: 5000,
          lazyConnect: true,
          reconnectStrategy: (retries) => {
            if (retries > 10) {
              logger.error('Redis max retry attempts reached');
              return false;
            }
            // Exponential backoff
            return Math.min(retries * 100, 3000);
          },
        },
      });

      // Event listeners
      this.client.on('error', (err) => {
        logger.error('Redis client error:', err);
        this.isConnected = false;
      });

      this.client.on('connect', () => {
        logger.info('Redis client connected');
        this.isConnected = true;
      });

      this.client.on('ready', () => {
        logger.info('Redis client ready');
      });

      this.client.on('end', () => {
        logger.warn('Redis client connection ended');
        this.isConnected = false;
      });

      // Connect to Redis
      await this.client.connect();
      logger.info('Redis connection established successfully');
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    if (this.client) {
      try {
        await this.client.quit();
        logger.info('Redis client disconnected');
      } catch (error) {
        logger.error('Error disconnecting Redis client:', error);
      } finally {
        this.client = null;
        this.isConnected = false;
      }
    }
  }

  /**
   * Get Redis client instance
   */
  getClient(): RedisClientType {
    if (!this.client || !this.isConnected) {
      throw new Error('Redis client not connected');
    }
    return this.client;
  }

  /**
   * Check if Redis is connected
   */
  isRedisConnected(): boolean {
    return this.isConnected && this.client !== null;
  }

  /**
   * Health check for Redis
   */
  async healthCheck(): Promise<{ status: string; responseTime?: number }> {
    if (!this.client || !this.isConnected) {
      return { status: 'disconnected' };
    }

    try {
      const startTime = Date.now();
      await this.client.ping();
      const responseTime = Date.now() - startTime;
      
      return {
        status: 'connected',
        responseTime,
      };
    } catch (error) {
      logger.error('Redis health check failed:', error);
      return { status: 'error' };
    }
  }
}

// Singleton instance
const redisManager = new RedisManager();

export { redisManager };
export default redisManager;

/**
 * Cache utility functions
 */
export class CacheService {
  private static instance: CacheService;
  private redis: RedisClientType;

  private constructor() {
    this.redis = redisManager.getClient();
  }

  static getInstance(): CacheService {
    if (!CacheService.instance) {
      CacheService.instance = new CacheService();
    }
    return CacheService.instance;
  }

  /**
   * Set cache with TTL
   */
  async set(key: string, value: any, ttlSeconds = 3600): Promise<void> {
    try {
      const serializedValue = JSON.stringify(value);
      await this.redis.setEx(key, ttlSeconds, serializedValue);
      logger.debug(`Cache set: ${key} (TTL: ${ttlSeconds}s)`);
    } catch (error) {
      logger.error(`Cache set error for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Get cache value
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      if (value === null) {
        return null;
      }
      const parsed = JSON.parse(value) as T;
      logger.debug(`Cache hit: ${key}`);
      return parsed;
    } catch (error) {
      logger.error(`Cache get error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Delete cache key
   */
  async del(key: string): Promise<void> {
    try {
      await this.redis.del(key);
      logger.debug(`Cache deleted: ${key}`);
    } catch (error) {
      logger.error(`Cache delete error for key ${key}:`, error);
      throw error;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Cache exists check error for key ${key}:`, error);
      return false;
    }
  }

  /**
   * Set cache with pattern-based invalidation
   */
  async setWithTags(key: string, value: any, tags: string[], ttlSeconds = 3600): Promise<void> {
    await this.set(key, value, ttlSeconds);
    
    // Store tags for invalidation
    for (const tag of tags) {
      const tagKey = `tag:${tag}`;
      await this.redis.sAdd(tagKey, key);
      await this.redis.expire(tagKey, ttlSeconds + 60); // Tag expires slightly later
    }
  }

  /**
   * Invalidate cache by tag
   */
  async invalidateByTag(tag: string): Promise<void> {
    try {
      const tagKey = `tag:${tag}`;
      const keys = await this.redis.sMembers(tagKey);
      
      if (keys.length > 0) {
        await this.redis.del(keys);
        await this.redis.del(tagKey);
        logger.info(`Cache invalidated by tag ${tag}: ${keys.length} keys`);
      }
    } catch (error) {
      logger.error(`Cache invalidation error for tag ${tag}:`, error);
      throw error;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ hits: number; misses: number; keys: number }> {
    try {
      const info = await this.redis.info('stats');
      const lines = info.split('\r\n');
      
      let hits = 0;
      let misses = 0;
      
      for (const line of lines) {
        if (line.startsWith('keyspace_hits:')) {
          hits = parseInt(line.split(':')[1], 10);
        } else if (line.startsWith('keyspace_misses:')) {
          misses = parseInt(line.split(':')[1], 10);
        }
      }
      
      const keys = await this.redis.dbSize();
      
      return { hits, misses, keys };
    } catch (error) {
      logger.error('Error getting cache stats:', error);
      return { hits: 0, misses: 0, keys: 0 };
    }
  }
}

/**
 * Cache key generators
 */
export const CacheKeys = {
  user: (id: string) => `user:${id}`,
  userProfile: (id: string) => `user:profile:${id}`,
  queue: (id: string) => `queue:${id}`,
  queueStats: (id: string) => `queue:stats:${id}`,
  businessQueues: (businessId: string) => `business:queues:${businessId}`,
  analytics: (businessId: string, period: string) => `analytics:${businessId}:${period}`,
  whatsappSession: (phoneNumber: string) => `whatsapp:session:${phoneNumber}`,
} as const;

/**
 * Cache TTL constants (in seconds)
 */
export const CacheTTL = {
  SHORT: 300,      // 5 minutes
  MEDIUM: 1800,    // 30 minutes
  LONG: 3600,      // 1 hour
  VERY_LONG: 86400, // 24 hours
} as const;
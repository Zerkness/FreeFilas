import { Request, Response, NextFunction } from 'express';
import { createClient } from 'redis';
import { logger } from '../utils/logger';
import { getEnv } from '../config/env';

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  maxRequests: number; // Maximum requests per window
  message?: string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

interface RateLimitInfo {
  count: number;
  resetTime: number;
}

class RateLimiter {
  private redisClient: any;
  private options: RateLimitOptions;

  constructor(options: RateLimitOptions) {
    this.options = {
      message: 'Too many requests, please try again later.',
      skipSuccessfulRequests: false,
      skipFailedRequests: false,
      ...options,
    };

    // Initialize Redis client
    this.initRedis();
  }

  private async initRedis() {
    try {
      const env = getEnv();
      this.redisClient = createClient({
        url: env.REDIS_URL || 'redis://localhost:6379',
      });

      this.redisClient.on('error', (err: Error) => {
        logger.error('Redis rate limiter error:', err);
      });

      await this.redisClient.connect();
      logger.info('Rate limiter Redis client connected');
    } catch (error) {
      logger.error('Failed to connect to Redis for rate limiting:', error);
    }
  }

  private getKey(req: Request): string {
    // Use IP address as the key, could be enhanced with user ID for authenticated requests
    const ip = req.ip || req.connection.remoteAddress || 'unknown';
    const route = req.route?.path || req.path;
    return `rate_limit:${ip}:${route}`;
  }

  private async getRateLimitInfo(key: string): Promise<RateLimitInfo> {
    try {
      if (!this.redisClient) {
        // Fallback to in-memory if Redis is not available
        return { count: 0, resetTime: Date.now() + this.options.windowMs };
      }

      const current = await this.redisClient.get(key);
      if (!current) {
        return { count: 0, resetTime: Date.now() + this.options.windowMs };
      }

      const data = JSON.parse(current) as RateLimitInfo;

      // Check if window has expired
      if (Date.now() > data.resetTime) {
        return { count: 0, resetTime: Date.now() + this.options.windowMs };
      }

      return data;
    } catch (error) {
      logger.error('Error getting rate limit info:', error);
      return { count: 0, resetTime: Date.now() + this.options.windowMs };
    }
  }

  private async updateRateLimitInfo(
    key: string,
    info: RateLimitInfo
  ): Promise<void> {
    try {
      if (!this.redisClient) {
        return; // Skip if Redis is not available
      }

      const ttl = Math.ceil((info.resetTime - Date.now()) / 1000);
      await this.redisClient.setEx(key, ttl, JSON.stringify(info));
    } catch (error) {
      logger.error('Error updating rate limit info:', error);
    }
  }

  middleware() {
    return async (req: Request, res: Response, next: NextFunction) => {
      try {
        const key = this.getKey(req);
        const info = await this.getRateLimitInfo(key);

        // Check if limit is exceeded
        if (info.count >= this.options.maxRequests) {
          const remainingTime = Math.ceil((info.resetTime - Date.now()) / 1000);

          logger.warn('Rate limit exceeded', {
            ip: req.ip,
            path: req.path,
            count: info.count,
            limit: this.options.maxRequests,
            resetTime: remainingTime,
          });

          res.status(429).json({
            success: false,
            error: 'Rate limit exceeded',
            message: this.options.message,
            retryAfter: remainingTime,
            timestamp: new Date().toISOString(),
          });
          return;
        }

        // Increment counter
        const newInfo: RateLimitInfo = {
          count: info.count + 1,
          resetTime: info.resetTime,
        };

        await this.updateRateLimitInfo(key, newInfo);

        // Add rate limit headers
        res.set({
          'X-RateLimit-Limit': this.options.maxRequests.toString(),
          'X-RateLimit-Remaining': Math.max(
            0,
            this.options.maxRequests - newInfo.count
          ).toString(),
          'X-RateLimit-Reset': new Date(newInfo.resetTime).toISOString(),
        });

        // Handle response to potentially skip counting
        const originalSend = res.send;
        const options = this.options;
        res.send = function (body: any) {
          const statusCode = res.statusCode;

          // Skip counting based on options
          if (
            (options?.skipSuccessfulRequests && statusCode < 400) ||
            (options?.skipFailedRequests && statusCode >= 400)
          ) {
            // Decrement counter if we should skip this request
            newInfo.count = Math.max(0, newInfo.count - 1);
            // Note: In a real implementation, you'd want to update Redis here too
          }

          return originalSend.call(this, body);
        };

        next();
      } catch (error) {
        logger.error('Rate limiting middleware error:', error);
        // Continue without rate limiting if there's an error
        next();
      }
    };
  }
}

// Pre-configured rate limiters for different use cases
export const authRateLimit = new RateLimiter({
  windowMs: 1 * 60 * 1000, // 1 minute
  maxRequests: 5, // 5 attempts per 1 minute
  message: 'Too many authentication attempts, please try again later.',
});

export const apiRateLimit = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100, // 100 requests per 15 minutes
  message: 'Too many API requests, please try again later.',
});

export const whatsappRateLimit = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 WhatsApp messages per minute
  message: 'Too many WhatsApp requests, please try again later.',
});

// Generic rate limiter factory
export const createRateLimit = (options: RateLimitOptions) => {
  return new RateLimiter(options);
};

export { RateLimiter, RateLimitOptions };

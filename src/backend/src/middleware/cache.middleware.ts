import { Request, Response, NextFunction } from 'express';
import { AppCacheService } from '../services/cache.service';
import { logger } from '../utils/logger';

// Type definitions for middleware
interface CacheableResponse {
  success: boolean;
  data: unknown;
  message?: string;
  meta?: Record<string, unknown>;
}

interface ExtendedResponse extends Response {
  json: (data: CacheableResponse | unknown) => Response;
  send: (data: CacheableResponse | unknown) => Response;
}

/**
 * Cache middleware for API responses
 */
export const cacheMiddleware = (ttl: number = 300, keyGenerator?: (req: Request) => string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Skip caching for non-GET requests
    if (req.method !== 'GET') {
      return next();
    }

    try {
      // Generate cache key
      const cacheKey = keyGenerator 
        ? keyGenerator(req)
        : `api:${req.originalUrl}:${JSON.stringify(req.query)}`;

      // Try to get cached response
      const cachedResponse = await AppCacheService.get(cacheKey);
      
      if (cachedResponse) {
        logger.debug(`Cache hit for key: ${cacheKey}`);
        res.setHeader('X-Cache', 'HIT');
        res.setHeader('X-Cache-Key', cacheKey);
        res.json(cachedResponse);
        return; 
      }

      // Store original json method
      const originalJson = res.json.bind(res);
      
      // Override json method to cache response
      (res as ExtendedResponse).json = function(data: CacheableResponse | unknown) {
        // Cache the response
        AppCacheService.set(cacheKey, data, ttl, ['api'])
          .then(() => {
            logger.debug(`Response cached for key: ${cacheKey}`);
          })
          .catch((error) => {
            logger.error(`Error caching response for key ${cacheKey}:`, error);
          });
        
        res.setHeader('X-Cache', 'MISS');
        res.setHeader('X-Cache-Key', cacheKey);
        
        // Call original json method
        return originalJson(data);
      };

      next();
    } catch (error) {
      logger.error('Cache middleware error:', error);
      next(); // Continue without caching on error
    }
  };
};

/**
 * Rate limiting middleware using Redis
 */
export const rateLimitMiddleware = (options: {
  windowMs: number;
  maxRequests: number;
  keyGenerator?: (req: Request) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}) => {
  const {
    windowMs,
    maxRequests,
    keyGenerator = (req) => req.ip || 'unknown',
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const key = keyGenerator(req);
      const identifier = `rate_limit:${key}`;
      const ttl = Math.ceil(windowMs / 1000);

      // Get current count
      const currentCount = await AppCacheService.incrementRateLimit(identifier, ttl);

      // Set rate limit headers
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - currentCount)));
      res.setHeader('X-RateLimit-Reset', new Date(Date.now() + windowMs).toISOString());

      // Check if limit exceeded
      if (currentCount > maxRequests) {
        logger.warn(`Rate limit exceeded for ${key}: ${currentCount}/${maxRequests}`);
        
        res.setHeader('Retry-After', String(Math.ceil(windowMs / 1000)));
        res.status(429).json({
          error: 'Too Many Requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil(windowMs / 1000),
        });
        return;
      }

      // Handle response tracking
      if (!skipSuccessfulRequests || !skipFailedRequests) {
        const originalSend = res.send.bind(res);
        
        (res as ExtendedResponse).send = function(data: CacheableResponse | unknown) {
          const statusCode = res.statusCode;
          const isSuccess = statusCode >= 200 && statusCode < 400;
          const isFailure = statusCode >= 400;
          
          // Decrement counter if we should skip this response
          if ((skipSuccessfulRequests && isSuccess) || (skipFailedRequests && isFailure)) {
            AppCacheService.incrementRateLimit(identifier, ttl)
              .then((newCount) => {
                if ((newCount ?? 1) > 1) {
                  // Decrement by setting to current - 1
                  return AppCacheService.set(
                    identifier,
                    (newCount ?? 1) - 1,
                    ttl,
                    ['rate_limit']
                  );
                }
              })
              .catch((error) => {
                logger.error(`Error adjusting rate limit for ${key}:`, error);
              });
          }
          
          return originalSend(data);
        };
      }

      next();
    } catch (error) {
      logger.error('Rate limit middleware error:', error);
      next(); // Continue without rate limiting on error
    }
  };
};

/**
 * Session validation middleware using Redis
 */
export const sessionValidationMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sessionId = (req as any).sessionID;
    const userId = (req as any).session?.userId as string | undefined;

    if (!sessionId || !userId) {
      next();
      return;
    }

    // Check if session exists in cache
    const cachedSession = await AppCacheService.getCachedUserSession(userId);
    
    if (cachedSession && cachedSession.sessionId !== sessionId) {
      // Session mismatch - possible session hijacking
      logger.warn(`Session mismatch detected for user ${userId}`);
      (req as any).session?.destroy?.((err: any) => {
        if (err) {
          logger.error('Error destroying session:', err);
        }
      });
      res.status(401).json({
        error: 'Session Invalid',
        message: 'Your session is no longer valid. Please log in again.',
      });
      return;
    }

    // Update session activity
    if ((req as any).session) {
      (req as any).session.lastActivity = new Date();
      
      // Cache updated session data
      await AppCacheService.cacheUserSession(userId, {
        sessionId,
        lastActivity: (req as any).session.lastActivity,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });
    }

    next();
  } catch (error) {
    logger.error('Session validation middleware error:', error);
    next(); // Continue without validation on error
  }
};

/**
 * Cache invalidation middleware
 */
export const cacheInvalidationMiddleware = (tags: string[] | ((req: Request) => string[])) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    // Store original methods
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);
    
    const invalidateCache = async () => {
      try {
        const tagsToInvalidate = typeof tags === 'function' ? tags(req) : tags;
        
        for (const tag of tagsToInvalidate) {
          await AppCacheService.invalidateBusinessCache(tag); // Fallback invalidation per tag
          logger.debug(`Cache invalidated for tag: ${tag}`);
        }
      } catch (error) {
        logger.error('Error invalidating cache:', error);
      }
    };

    // Override response methods to invalidate cache on successful operations
    (res as ExtendedResponse).json = function(data: CacheableResponse | unknown) {
      const statusCode = res.statusCode;
      
      if (statusCode >= 200 && statusCode < 300) {
        invalidateCache();
      }
      
      return originalJson(data);
    };

    (res as ExtendedResponse).send = function(data: CacheableResponse | unknown) {
      const statusCode = res.statusCode;
      
      if (statusCode >= 200 && statusCode < 300) {
        invalidateCache();
      }
      
      return originalSend(data);
    };

    next();
  };
};

/**
 * Cache warming middleware for specific routes
 */
export const cacheWarmingMiddleware = (warmupFunction: () => Promise<void>) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Warm up cache in background
      warmupFunction().catch((err) => logger.error('Cache warm-up error:', err));
      next();
    } catch (error) {
      logger.error('Cache warming middleware error:', error);
      next();
    }
  };
};

/**
 * Cache stats middleware - exposes cache stats on response headers
 */
export const cacheStatsMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const stats = await AppCacheService.getCacheStats();
    res.setHeader('X-Cache-Keys', String(stats.totalKeys));
    res.setHeader('X-Cache-Memory', stats.memoryUsage);
    res.setHeader('X-Cache-HitRate', String(stats.hitRate));
    res.setHeader('X-Cache-Uptime', String(stats.uptime));
    next();
  } catch (error) {
    logger.error('Cache stats middleware error:', error);
    next();
  }
};

export default {
  cacheMiddleware,
  rateLimitMiddleware,
  sessionValidationMiddleware,
  cacheInvalidationMiddleware,
  cacheWarmingMiddleware,
  cacheStatsMiddleware,
};
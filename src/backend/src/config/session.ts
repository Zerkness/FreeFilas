import session from 'express-session';
import RedisStore from 'connect-redis';
import { redisManager } from './redis';
import { logger } from '../utils/logger';

// Type definitions for session
interface SessionData {
  userId?: string;
  businessId?: string;
  email?: string;
  role?: string;
  loginTime?: Date;
  lastActivity?: Date;
  ipAddress?: string;
  userAgent?: string;
  [key: string]: unknown;
}

/**
 * Session configuration with Redis store
 */
export const createSessionConfig = (): session.SessionOptions => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  // Create Redis store
  const redisStore = new RedisStore({
    client: redisManager.getClient(),
    prefix: 'freefilas:sess:',
    ttl: 24 * 60 * 60, // 24 hours in seconds
    disableTouch: false,
    disableTTL: false,
  });

  const sessionConfig: session.SessionOptions = {
    store: redisStore,
    secret: process.env.SESSION_SECRET || 'your-super-secret-key-change-in-production',
    name: 'freefilas.sid',
    resave: false,
    saveUninitialized: false,
    rolling: true, // Reset expiration on activity
    cookie: {
      secure: isProduction, // HTTPS only in production
      httpOnly: true, // Prevent XSS
      maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
      sameSite: isProduction ? 'strict' : 'lax',
    },
  };

  // Log session configuration
  logger.info('Session configuration initialized', {
    store: 'Redis',
    secure: sessionConfig.cookie?.secure,
    maxAge: sessionConfig.cookie?.maxAge,
    environment: process.env.NODE_ENV,
  });

  return sessionConfig;
};

/**
 * Create session middleware (lazy initialization)
 */
export const createSessionMiddleware = () => {
  const sessionConfig = createSessionConfig();
  return session(sessionConfig);
};

/**
 * Session middleware with error handling
 */
export const sessionMiddleware = () => {
  const sessionConfig = createSessionConfig();
  
  return session(sessionConfig);
};

/**
 * Session utility functions
 */
export class SessionService {
  /**
   * Destroy session by session ID
   */
  static async destroySession(sessionId: string): Promise<void> {
    try {
      const redis = redisManager.getClient();
      const sessionKey = `freefilas:sess:${sessionId}`;
      await redis.del(sessionKey);
      logger.info(`Session destroyed: ${sessionId}`);
    } catch (error) {
      logger.error(`Error destroying session ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Get active sessions count
   */
  static async getActiveSessionsCount(): Promise<number> {
    try {
      const redis = redisManager.getClient();
      const keys = await redis.keys('freefilas:sess:*');
      return keys.length;
    } catch (error) {
      logger.error('Error getting active sessions count:', error);
      return 0;
    }
  }

  /**
   * Get session data by session ID
   */
  static async getSessionData(sessionId: string): Promise<SessionData | null> {
    try {
      const redis = redisManager.getClient();
      const sessionKey = `freefilas:sess:${sessionId}`;
      const sessionData = await redis.get(sessionKey);
      
      if (sessionData) {
        return JSON.parse(sessionData);
      }
      return null;
    } catch (error) {
      logger.error(`Error getting session data ${sessionId}:`, error);
      return null;
    }
  }

  /**
   * Cleanup expired sessions (manual cleanup if needed)
   */
  static async cleanupExpiredSessions(): Promise<number> {
    try {
      const redis = redisManager.getClient();
      const keys = await redis.keys('freefilas:sess:*');
      let cleanedCount = 0;

      for (const key of keys) {
        const ttl = await redis.ttl(key);
        if (ttl === -1) {
          // Key exists but has no expiration, set one
          await redis.expire(key, 24 * 60 * 60); // 24 hours
        } else if (ttl === -2) {
          // Key doesn't exist (already expired)
          cleanedCount++;
        }
      }

      logger.info(`Session cleanup completed: ${cleanedCount} expired sessions`);
      return cleanedCount;
    } catch (error) {
      logger.error('Error during session cleanup:', error);
      return 0;
    }
  }

  /**
   * Get sessions by user ID
   */
  static async getUserSessions(userId: string): Promise<string[]> {
    try {
      const redis = redisManager.getClient();
      const keys = await redis.keys('freefilas:sess:*');
      const userSessions: string[] = [];

      for (const key of keys) {
        const sessionData = await redis.get(key);
        if (sessionData) {
          const parsed = JSON.parse(sessionData);
          if (parsed.userId === userId) {
            userSessions.push(key.replace('freefilas:sess:', ''));
          }
        }
      }

      return userSessions;
    } catch (error) {
      logger.error(`Error getting user sessions for ${userId}:`, error);
      return [];
    }
  }

  /**
   * Destroy all sessions for a user
   */
  static async destroyUserSessions(userId: string): Promise<number> {
    try {
      const userSessions = await this.getUserSessions(userId);
      
      for (const sessionId of userSessions) {
        await this.destroySession(sessionId);
      }

      logger.info(`Destroyed ${userSessions.length} sessions for user ${userId}`);
      return userSessions.length;
    } catch (error) {
      logger.error(`Error destroying user sessions for ${userId}:`, error);
      return 0;
    }
  }
}

/**
 * Session types for TypeScript
 */
declare module 'express-session' {
  interface SessionData {
    userId?: string;
    businessId?: string;
    email?: string;
    role?: string;
    loginTime?: Date;
    lastActivity?: Date;
    ipAddress?: string;
    userAgent?: string;
  }
}

export default sessionMiddleware;
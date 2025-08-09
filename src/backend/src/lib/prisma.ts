import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { getDatabaseConfig } from '../config/env';

// Extend the global object to include prisma
declare global {
  var __prisma: PrismaClient | undefined;
}

// Create Prisma client with configuration
const createPrismaClient = (): PrismaClient => {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseConfig().url
      }
    },
    log: [
      {
        emit: 'event',
        level: 'query',
      },
      {
        emit: 'event',
        level: 'error',
      },
      {
        emit: 'event',
        level: 'info',
      },
      {
        emit: 'event',
        level: 'warn',
      },
    ],
  });

  // Log database queries in development
  if (process.env.NODE_ENV === 'development') {
    prisma.$on('query', (e) => {
      logger.debug('Database Query', {
        query: e.query,
        params: e.params,
        duration: `${e.duration}ms`,
        timestamp: e.timestamp
      });
    });
  }

  // Log database errors
  prisma.$on('error', (e) => {
    logger.error('Database Error', {
      message: e.message,
      target: e.target,
      timestamp: e.timestamp
    });
  });

  // Log database info
  prisma.$on('info', (e) => {
    logger.info('Database Info', {
      message: e.message,
      target: e.target,
      timestamp: e.timestamp
    });
  });

  // Log database warnings
  prisma.$on('warn', (e) => {
    logger.warn('Database Warning', {
      message: e.message,
      target: e.target,
      timestamp: e.timestamp
    });
  });

  return prisma;
};

// Singleton pattern for Prisma client
// In development, use global variable to prevent multiple instances
// In production, create a new instance
const prisma = globalThis.__prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

// Database connection helper
export const connectDatabase = async (): Promise<void> => {
  try {
    await prisma.$connect();
    logger.info('✅ Database connected successfully');
    
    // Test the connection
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Database connection test passed');
  } catch (error) {
    logger.error('❌ Database connection failed', { error });
    throw error;
  }
};

// Database disconnection helper
export const disconnectDatabase = async (): Promise<void> => {
  try {
    await prisma.$disconnect();
    logger.info('✅ Database disconnected successfully');
  } catch (error) {
    logger.error('❌ Database disconnection failed', { error });
    throw error;
  }
};

// Health check helper
export const checkDatabaseHealth = async (): Promise<boolean> => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database health check failed', { error });
    return false;
  }
};

// Transaction helper
export const withTransaction = async <T>(
  callback: (prisma: PrismaClient) => Promise<T>
): Promise<T> => {
  return await prisma.$transaction(async (tx) => {
    return await callback(tx as PrismaClient);
  });
};

// Graceful shutdown helper
export const gracefulShutdown = async (): Promise<void> => {
  logger.info('🔄 Initiating graceful database shutdown...');
  
  try {
    // Wait for ongoing transactions to complete
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Disconnect from database
    await disconnectDatabase();
    
    logger.info('✅ Graceful database shutdown completed');
  } catch (error) {
    logger.error('❌ Error during graceful database shutdown', { error });
    throw error;
  }
};

// Database metrics helper
export const getDatabaseMetrics = async () => {
  try {
    // Note: $metrics is not available in all Prisma versions
    // Return basic connection info instead
    await prisma.$queryRaw`SELECT 1`;
    return {
      status: 'connected',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    logger.error('Failed to get database metrics', { error });
    return null;
  }
};

// Export the Prisma client instance
export { prisma };
export default prisma;

// Export Prisma types for convenience
export type { PrismaClient } from '@prisma/client';
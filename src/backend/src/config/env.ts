import { z } from 'zod';
import { logger } from '../utils/logger';

// Environment schema validation
const envSchema = z.object({
  // Server configuration
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  PORT: z.string().transform(Number).default('3000'),

  // Database
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),

  // Redis
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().transform(Number).default('6379'),
  REDIS_PASSWORD: z.string().optional(),

  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('1h'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),

  // WhatsApp Business API (optional in development)
  WHATSAPP_ACCESS_TOKEN: z.string().default('dev_placeholder'),
  WHATSAPP_PHONE_NUMBER_ID: z.string().default('dev_placeholder'),
  WHATSAPP_BUSINESS_ACCOUNT_ID: z.string().default('dev_placeholder'),
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().default('dev_placeholder'),
  WHATSAPP_APP_SECRET: z.string().default('dev_placeholder'),

  // Frontend URL
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),

  // Email configuration (optional for now)
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().transform(Number).optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),

  // Monitoring and logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  SENTRY_DSN: z.string().optional(),

  // Rate limiting
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('900000'), // 15 minutes
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),

  // File upload
  MAX_FILE_SIZE: z.string().transform(Number).default('10485760'), // 10MB

  // Encryption
  ENCRYPTION_KEY: z
    .string()
    .min(32, 'ENCRYPTION_KEY must be at least 32 characters')
    .optional(),

  // Payment gateway (for future use)
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),

  // Analytics
  GOOGLE_ANALYTICS_ID: z.string().optional(),

  // Feature flags
  ENABLE_ANALYTICS: z
    .string()
    .transform(val => val === 'true')
    .default('true'),
  ENABLE_RATE_LIMITING: z
    .string()
    .transform(val => val === 'true')
    .default('true'),
  ENABLE_CORS: z
    .string()
    .transform(val => val === 'true')
    .default('true'),
});

// Parsed and validated environment variables
export type Env = z.infer<typeof envSchema>;

let env: Env;

export function validateEnv(): Env {
  try {
    env = envSchema.parse(process.env);

    // Log successful validation in development
    if (env.NODE_ENV === 'development') {
      logger.info('✅ Environment variables validated successfully');
      logger.debug('Environment configuration:', {
        NODE_ENV: env.NODE_ENV,
        PORT: env.PORT,
        DATABASE_URL: env.DATABASE_URL ? '***configured***' : 'missing',
        REDIS_HOST: env.REDIS_HOST,
        REDIS_PORT: env.REDIS_PORT,
        JWT_SECRET: env.JWT_SECRET ? '***configured***' : 'missing',
        WHATSAPP_ACCESS_TOKEN: env.WHATSAPP_ACCESS_TOKEN
          ? '***configured***'
          : 'missing',
        FRONTEND_URL: env.FRONTEND_URL,
        LOG_LEVEL: env.LOG_LEVEL,
      });
    }

    return env;
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Environment validation failed:');
      error.errors.forEach(err => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`);
      });

      // Provide helpful hints for common issues
      console.error('\n💡 Common solutions:');
      console.error('  - Copy .env.example to .env and fill in the values');
      console.error(
        '  - Check that all required environment variables are set'
      );
      console.error('  - Ensure JWT secrets are at least 32 characters long');
      console.error('  - Verify WhatsApp API credentials are correct');
    } else {
      console.error(
        '❌ Unexpected error during environment validation:',
        error
      );
    }

    process.exit(1);
  }
}

// Get validated environment variables
export function getEnv(): Env {
  if (!env) {
    env = validateEnv();
  }
  return env;
}

// Helper functions for common environment checks
export const isDevelopment = () => getEnv().NODE_ENV === 'development';
export const isProduction = () => getEnv().NODE_ENV === 'production';
export const isTest = () => getEnv().NODE_ENV === 'test';

// Database configuration
export const getDatabaseConfig = () => {
  const env = getEnv();
  return {
    url: env.DATABASE_URL,
    // Add additional database config as needed
  };
};

// Redis configuration
export const getRedisConfig = () => {
  const env = getEnv();

  if (env.REDIS_URL) {
    return { url: env.REDIS_URL };
  }

  return {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    retryDelayOnFailover: 100,
    enableReadyCheck: true,
    maxRetriesPerRequest: 3,
  };
};

// JWT configuration
export const getJWTConfig = () => {
  const env = getEnv();
  return {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,
    refreshSecret: env.JWT_REFRESH_SECRET,
    refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN,
  };
};

// WhatsApp configuration
export const getWhatsAppConfig = () => {
  const env = getEnv();
  return {
    accessToken: env.WHATSAPP_ACCESS_TOKEN,
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID,
    businessAccountId: env.WHATSAPP_BUSINESS_ACCOUNT_ID,
    webhookVerifyToken: env.WHATSAPP_WEBHOOK_VERIFY_TOKEN,
    appSecret: env.WHATSAPP_APP_SECRET,
    apiUrl: 'https://graph.facebook.com/v18.0',
  };
};

// Rate limiting configuration
export const getRateLimitConfig = () => {
  const env = getEnv();
  return {
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    enabled: env.ENABLE_RATE_LIMITING,
  };
};

// CORS configuration
export const getCorsConfig = () => {
  const env = getEnv();
  return {
    origin: [
      env.FRONTEND_URL,
      'http://localhost:3000',
      'http://localhost:5173',
      ...(env.NODE_ENV === 'development' ? ['http://localhost:5000'] : []),
    ],
    credentials: true,
    enabled: env.ENABLE_CORS,
  };
};

// Export the validated environment for direct access
export { env };

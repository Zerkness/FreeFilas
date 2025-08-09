import request from 'supertest';
import express from 'express';
import jwt from 'jsonwebtoken';
import { UserModel } from '../../src/models';
import authRoutes from '../../src/routes/auth';
import { errorHandler } from '../../src/middleware/errorHandler';
import { getEnv } from '../../src/config/env';

// Mock dependencies
jest.mock('../../src/models');
jest.mock('../../src/config/env');
jest.mock('../../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn()
  }
}));

const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;
const mockGetEnv = getEnv as jest.MockedFunction<typeof getEnv>;

// Create test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use(errorHandler);
  return app;
};

describe('Auth Routes Integration', () => {
  let app: express.Application;

  beforeEach(() => {
    app = createTestApp();
    
    // Setup default env mock
    mockGetEnv.mockReturnValue({
      NODE_ENV: 'test' as const,
      PORT: 3000,
      DATABASE_URL: 'test-db',
      REDIS_URL: 'redis://localhost:6379',
      REDIS_HOST: 'localhost',
      REDIS_PORT: 6379,
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      JWT_EXPIRES_IN: '1h',
      JWT_REFRESH_SECRET: 'test-refresh-secret-that-is-at-least-32-characters-long',
      JWT_REFRESH_EXPIRES_IN: '7d',
      WHATSAPP_ACCESS_TOKEN: 'test-token',
      WHATSAPP_PHONE_NUMBER_ID: 'test-phone-id',
      WHATSAPP_BUSINESS_ACCOUNT_ID: 'test-business-id',
      WHATSAPP_WEBHOOK_VERIFY_TOKEN: 'test-verify',
      WHATSAPP_APP_SECRET: 'test-app-secret',
      FRONTEND_URL: 'http://localhost:5173',
      LOG_LEVEL: 'info' as const,
      RATE_LIMIT_WINDOW_MS: 900000,
      RATE_LIMIT_MAX_REQUESTS: 100,
      MAX_FILE_SIZE: 10485760,
      ENABLE_ANALYTICS: false,
      ENABLE_RATE_LIMITING: true,
      ENABLE_CORS: true
    });

    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    const validRegisterData = {
      email: 'test@example.com',
      password: 'password123',
      businessName: 'Test Business',
      phoneNumber: '+56912345678',
      whatsappNumber: '+56912345678'
    };

    it('should register a new user successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(mockUser);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it('should return 409 if user already exists', async () => {
      const existingUser = {
        id: 'existing-user',
        email: 'test@example.com',
        businessName: 'Existing Business',
        phoneNumber: '+56987654321',
        whatsappNumber: '+56987654321',
        plan: 'free' as const,
        settings: {
          autoAccept: true,
          maxQueueSize: 50,
          estimatedWaitTime: 15,
          notifications: {
            whatsapp: true,
            email: false,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(existingUser as any);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User already exists');
    });

    it('should return 400 for invalid data', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: '123', // too short
        businessName: 'T', // too short
        phoneNumber: '123', // too short
        whatsappNumber: '123' // too short
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteData = {
        email: 'test@example.com'
        // missing other required fields
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(incompleteData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should handle database errors gracefully', async () => {
      mockUserModel.findByEmail.mockRejectedValue(new Error('Database connection failed'));

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(500);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Internal server error');
    });

    it('should apply rate limiting', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: true,
          maxQueueSize: 50,
          estimatedWaitTime: 15,
          notifications: {
            whatsapp: true,
            email: false,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(mockUser as any);

      // First request should succeed
      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(201);

      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });
  });

  describe('POST /api/auth/login', () => {
    const validLoginData = {
      email: 'test@example.com',
      password: 'password123'
    };

    it('should login user successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(mockUser as any);
      mockUserModel.validatePassword.mockResolvedValue(true);

      const response = await request(app)
        .post('/api/auth/login')
        .send(validLoginData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(mockUser);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
    });

    it('should return 401 for invalid credentials', async () => {
      mockUserModel.findByEmail.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/auth/login')
        .send(validLoginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should return 401 for wrong password', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(mockUser as any);
      mockUserModel.validatePassword.mockResolvedValue(false);

      const response = await request(app)
        .post('/api/auth/login')
        .send(validLoginData)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid credentials');
    });

    it('should return 400 for invalid email format', async () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123'
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 400 for missing password', async () => {
      const invalidData = {
        email: 'test@example.com'
        // missing password
      };

      const response = await request(app)
        .post('/api/auth/login')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should apply rate limiting', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      mockUserModel.findByEmail.mockResolvedValue(mockUser as any);
      mockUserModel.validatePassword.mockResolvedValue(true);

      const response = await request(app)
        .post('/api/auth/login')
        .send(validLoginData)
        .expect(200);

      expect(response.headers['x-ratelimit-limit']).toBeDefined();
      expect(response.headers['x-ratelimit-remaining']).toBeDefined();
      expect(response.headers['x-ratelimit-reset']).toBeDefined();
    });
  });

  describe('POST /api/auth/refresh', () => {
    it('should refresh token successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Create a valid refresh token
      const refreshToken = jwt.sign(
        { userId: 'user-123' },
        'test-refresh-secret-that-is-at-least-32-characters-long',
        { expiresIn: '7d' }
      );

      mockUserModel.findById.mockResolvedValue(mockUser as any);

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
    });

    it('should return 401 for invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken: 'invalid-token' })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid token');
    });

    it('should return 400 for missing refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 404 if user not found', async () => {
      const refreshToken = jwt.sign(
        { userId: 'non-existent-user' },
        'test-refresh-secret-that-is-at-least-32-characters-long',
        { expiresIn: '7d' }
      );

      mockUserModel.findById.mockResolvedValue(null);

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid token');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 10,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Create a valid access token
      const accessToken = jwt.sign(
        { userId: 'user-123', email: 'test@example.com' },
        'test-secret-that-is-at-least-32-characters-long',
        { expiresIn: '15m' }
      );

      mockUserModel.findById.mockResolvedValue(mockUser as any);

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUser);
    });

    it('should return 401 for missing token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toEqual({"code": "NO_TOKEN", "message": "Token de acceso requerido"});
    });

    it('should return 401 for invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Invalid token');
    });

    it('should return 404 if user not found', async () => {
      const accessToken = jwt.sign(
        { userId: 'non-existent-user', email: 'test@example.com' },
        'test-secret-that-is-at-least-32-characters-long',
        { expiresIn: '15m' }
      );

      mockUserModel.findById.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User not found');
    });
  });
});
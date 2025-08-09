import request from 'supertest';
import { Express } from 'express';
import { createApp } from '../../src/backend/src/server';
import { UserModel } from '../../src/backend/src/models';
import { getEnv } from '../../src/backend/src/config/env';
import { logger } from '../../src/backend/src/utils/logger';
import jwt from 'jsonwebtoken';

// Mock dependencies
jest.mock('../../src/backend/src/models');
jest.mock('../../src/backend/src/config/env');
jest.mock('../../src/backend/src/utils/logger');

const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;
const mockGetEnv = getEnv as jest.MockedFunction<typeof getEnv>;
const mockLogger = logger as jest.Mocked<typeof logger>;

describe('Auth Routes Integration Tests', () => {
  let app: Express;
  let server: any;

  beforeAll(async () => {
    // Setup environment mock
    mockGetEnv.mockReturnValue({
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      JWT_REFRESH_SECRET: 'test-refresh-secret-that-is-at-least-32-characters-long',
      DATABASE_URL: 'test-db',
      REDIS_URL: 'redis://localhost:6379',
      NODE_ENV: 'test',
      PORT: 3001,
      WHATSAPP_ACCESS_TOKEN: 'test-token',
      WHATSAPP_PHONE_NUMBER_ID: 'test-phone-id',
      WHATSAPP_BUSINESS_ACCOUNT_ID: 'test-business-id',
      WHATSAPP_WEBHOOK_VERIFY_TOKEN: 'test-verify',
      WHATSAPP_APP_SECRET: 'test-app-secret',
      FRONTEND_URL: 'http://localhost:5173',
      LOG_LEVEL: 'info',
      RATE_LIMIT_WINDOW_MS: 900000,
      RATE_LIMIT_MAX_REQUESTS: 100,
      JWT_EXPIRES_IN: '1h',
      JWT_REFRESH_EXPIRES_IN: '7d',
      REDIS_HOST: 'localhost',
      REDIS_PORT: 6379,
      MAX_FILE_SIZE: 10485760,
      ENABLE_ANALYTICS: true,
      ENABLE_RATE_LIMITING: true,
      ENABLE_CORS: true
    } as any);

    // Create app instance
    const appResult = await createApp();
    app = appResult.app;
    server = appResult.server;
  });

  afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  beforeEach(() => {
    // Setup logger mock
    mockLogger.info = jest.fn();
    mockLogger.error = jest.fn();
    mockLogger.warn = jest.fn();
    mockLogger.debug = jest.fn();
    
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
        whatsappNumber: '+56912345678'
      };

      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user).toEqual(mockUser);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
      expect(response.body.message).toBe('User registered successfully');
    });

    it('should return 409 if user already exists', async () => {
      const existingUser = { id: 'existing-user', email: 'test@example.com' };
      
      mockUserModel.findByEmail.mockResolvedValue(existingUser);

      const response = await request(app)
        .post('/api/auth/register')
        .send(validRegisterData)
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('User already exists');
    });

    it('should return 400 for invalid email', async () => {
      const invalidData = {
        ...validRegisterData,
        email: 'invalid-email'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 400 for short password', async () => {
      const invalidData = {
        ...validRegisterData,
        password: '123'
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should return 400 for missing required fields', async () => {
      const invalidData = {
        email: 'test@example.com'
        // Missing other required fields
      };

      const response = await request(app)
        .post('/api/auth/register')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('Validation error');
    });

    it('should include rate limiting headers', async () => {
      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678'
      });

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
        validatePassword: jest.fn().mockResolvedValue(true)
      };

      mockUserModel.findByEmail.mockResolvedValue(mockUser);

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
        validatePassword: jest.fn().mockResolvedValue(false)
      };

      mockUserModel.findByEmail.mockResolvedValue(mockUser);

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
  });

  describe('POST /api/auth/refresh', () => {
    it('should refresh token successfully', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business'
      };

      // Create a valid refresh token
      const refreshToken = jwt.sign(
        { userId: 'user-123' },
        'test-refresh-secret-that-is-at-least-32-characters-long',
        { expiresIn: '7d' }
      );

      mockUserModel.findById.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();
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
  });

  describe('GET /api/auth/me', () => {
    it('should return current user profile', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678'
      };

      // Create a valid access token
      const accessToken = jwt.sign(
        { userId: 'user-123', email: 'test@example.com' },
        'test-secret-that-is-at-least-32-characters-long',
        { expiresIn: '15m' }
      );

      mockUserModel.findById.mockResolvedValue(mockUser);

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
      expect(response.body.error).toBe('User not found');
    });

    it('should return 401 if user not found', async () => {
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

  describe('Rate Limiting', () => {
    it('should enforce rate limits on auth endpoints', async () => {
      const registerData = {
        email: 'test@example.com',
        password: 'password123',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678'
      };

      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue({
        id: 'user-123',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678'
      });

      // Make multiple requests to trigger rate limit
      const requests = [];
      for (let i = 0; i < 6; i++) {
        requests.push(
          request(app)
            .post('/api/auth/register')
            .send({ ...registerData, email: `test${i}@example.com` })
        );
      }

      const responses = await Promise.all(requests);
      
      // First 5 should succeed, 6th should be rate limited
      expect(responses[5].status).toBe(429);
      expect(responses[5].body.error).toBe('Rate limit exceeded');
      expect(responses[5].body.retryAfter).toBeDefined();
    }, 10000); // Increase timeout for this test
  });
});
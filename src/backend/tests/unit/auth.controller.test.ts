import { Request, Response } from 'express';
import jwt, { JsonWebTokenError } from 'jsonwebtoken';
import { AuthController } from '../../src/controllers/auth.controller';
import { UserModel } from '../../src/models';
import { getEnv } from '../../src/config/env';
import { logger } from '../../src/utils/logger';

// Mock dependencies
jest.mock('../../src/models');
jest.mock('../../src/config/env');
jest.mock('../../src/utils/logger');
jest.mock('jsonwebtoken');

const mockUserModel = UserModel as jest.Mocked<typeof UserModel>;
const mockGetEnv = getEnv as jest.MockedFunction<typeof getEnv>;
const mockLogger = logger as jest.Mocked<typeof logger>;
const mockJwt = jwt as jest.Mocked<typeof jwt>;

describe('AuthController', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let responseObject: any;

  beforeEach(() => {
    mockRequest = {};
    responseObject = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockImplementation((result) => {
        responseObject = result;
        return mockResponse;
      })
    };

    // Setup default env mock
    mockGetEnv.mockReturnValue({
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters-long',
      JWT_REFRESH_SECRET: 'test-refresh-secret-that-is-at-least-32-characters-long',
      DATABASE_URL: 'test-db',
      REDIS_URL: 'test-redis',
      NODE_ENV: 'test',
      PORT: 3000,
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

    // Setup logger mock
    mockLogger.info = jest.fn();
    mockLogger.error = jest.fn();
    mockLogger.warn = jest.fn();
    mockLogger.debug = jest.fn();

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('register', () => {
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
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.body = validRegisterData;
      mockUserModel.findByEmail.mockResolvedValue(null);
      mockUserModel.create.mockResolvedValue(mockUser);
      (mockJwt.sign as jest.Mock).mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      await AuthController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(responseObject.success).toBe(true);
      expect(responseObject.data.user).toEqual(mockUser);
      expect(responseObject.data.accessToken).toBe('access-token');
      expect(responseObject.data.refreshToken).toBe('refresh-token');
      expect(mockLogger.info).toHaveBeenCalledWith('User registered successfully', {
        userId: 'user-123',
        email: 'test@example.com'
      });
    });

    it('should return 409 if user already exists', async () => {
      const existingUser = {
        id: 'existing-user',
        email: 'test@example.com',
        businessName: 'Test Business',
        phoneNumber: '+56912345678',
        whatsappNumber: '+56912345678',
        plan: 'free' as const,
        settings: {
          autoAccept: false,
          maxQueueSize: 50,
          estimatedWaitTime: 15,
          notifications: {
            whatsapp: true,
            email: true,
            sms: false
          }
        },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockRequest.body = validRegisterData;
      mockUserModel.findByEmail.mockResolvedValue(existingUser);

      await AuthController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('User already exists');
    });

    it('should return 400 for invalid email format', async () => {
      mockRequest.body = {
        ...validRegisterData,
        email: 'invalid-email'
      };

      await AuthController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Validation error');
    });

    it('should return 400 for short password', async () => {
      mockRequest.body = {
        ...validRegisterData,
        password: '123'
      };

      await AuthController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Validation error');
    });

    it('should handle database errors', async () => {
      mockRequest.body = validRegisterData;
      mockUserModel.findByEmail.mockRejectedValue(new Error('Database error'));

      await AuthController.register(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Internal server error');
      expect(mockLogger.error).toHaveBeenCalled();
    });
  });

  describe('login', () => {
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
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.body = validLoginData;
      mockUserModel.findByEmail.mockResolvedValue(mockUser);
      mockUserModel.validatePassword.mockResolvedValue(true);
      (mockJwt.sign as jest.Mock).mockReturnValueOnce('access-token').mockReturnValueOnce('refresh-token');

      await AuthController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(responseObject.success).toBe(true);
      expect(responseObject.data.user).toEqual(mockUser);
      expect(responseObject.data.accessToken).toBe('access-token');
      expect(responseObject.data.refreshToken).toBe('refresh-token');
    });

    it('should return 401 for non-existent user', async () => {
      mockRequest.body = validLoginData;
      mockUserModel.findByEmail.mockResolvedValue(null);

      await AuthController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Invalid credentials');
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
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.body = validLoginData;
      mockUserModel.findByEmail.mockResolvedValue(mockUser);
      mockUserModel.validatePassword.mockResolvedValue(false);

      await AuthController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Invalid credentials');
    });

    it('should return 400 for invalid email format', async () => {
      mockRequest.body = {
        email: 'invalid-email',
        password: 'password123'
      };

      await AuthController.login(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Validation error');
    });
  });

  describe('refresh', () => {
    const validRefreshData = {
      refreshToken: 'valid-refresh-token'
    };

    it('should refresh token successfully', async () => {
      const mockDecodedToken = {
        userId: 'user-123'
      };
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
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.body = validRefreshData;
      (mockJwt.verify as jest.Mock).mockReturnValue(mockDecodedToken);
      mockUserModel.findById.mockResolvedValue(mockUser);
      (mockJwt.sign as jest.Mock).mockReturnValueOnce('new-access-token').mockReturnValueOnce('new-refresh-token');

      await AuthController.refresh(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(responseObject.success).toBe(true);
      expect(responseObject.data.accessToken).toBe('new-access-token');
    });

    it('should return 401 for invalid refresh token', async () => {
      mockRequest.body = validRefreshData;
      (mockJwt.verify as jest.Mock).mockImplementation(() => {
        throw new JsonWebTokenError('Invalid token');
      });

      await AuthController.refresh(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Invalid token');
    });

    it('should return 401 if user not found', async () => {
      const mockDecodedToken = {
        userId: 'non-existent-user'
      };

      mockRequest.body = validRefreshData;
      (mockJwt.verify as jest.Mock).mockReturnValue(mockDecodedToken);
      mockUserModel.findById.mockResolvedValue(null);

      await AuthController.refresh(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Invalid token');
    });

    it('should return 400 for missing refresh token', async () => {
      mockRequest.body = {
        refreshToken: ''
      };

      await AuthController.refresh(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Validation error');
    });
  });

  describe('me', () => {
    it('should return current user profile', async () => {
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
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockRequest.user = mockUser;

      await AuthController.me(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(responseObject.success).toBe(true);
      expect(responseObject.data).toEqual(mockUser);
    });

    it('should return 401 if user not authenticated', async () => {
      delete mockRequest.user;

      await AuthController.me(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(401);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Unauthorized');
    });

    it('should handle errors gracefully', async () => {
      // Simulate an error by making req.user a getter that throws
      Object.defineProperty(mockRequest, 'user', {
        get: () => {
          throw new Error('Unexpected error');
        }
      });

      await AuthController.me(mockRequest as Request, mockResponse as Response);

      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(responseObject.success).toBe(false);
      expect(responseObject.error).toBe('Internal server error');
    });
  });
});
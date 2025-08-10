import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { UserModel } from '../models';
import { getEnv } from '../config/env';
import {
  ApiResponse,
  CreateUserRequest,
  LoginRequest,
  AuthResponse,
} from '@/shared/types';
import { logger } from '../utils/logger';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  businessName: z
    .string()
    .min(2, 'Business name must be at least 2 characters'),
  phoneNumber: z
    .string()
    .min(10, 'Phone number must be at least 10 characters'),
  whatsappNumber: z
    .string()
    .min(10, 'WhatsApp number must be at least 10 characters'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = registerSchema.parse(req.body) as CreateUserRequest;

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(validatedData.email);
      if (existingUser) {
        res.status(409).json({
          success: false,
          error: 'User already exists',
          message: 'A user with this email already exists',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Create new user
      const user = await UserModel.create(validatedData);

      // Generate JWT tokens
      const env = getEnv();
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        { userId: user.id },
        env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      logger.info('User registered successfully', {
        userId: user.id,
        email: user.email,
      });

      res.status(201).json({
        success: true,
        data: {
          user,
          accessToken,
          refreshToken,
        } as AuthResponse,
        message: 'User registered successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse<AuthResponse>);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0]?.message || 'Validation error',
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Registration error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred during registration',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const validatedData = loginSchema.parse(req.body) as LoginRequest;

      // Find user and validate password
      const user = await UserModel.findByEmail(validatedData.email);
      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      const isValidPassword = await UserModel.validatePassword(
        validatedData.email,
        validatedData.password
      );

      if (!isValidPassword) {
        res.status(401).json({
          success: false,
          error: 'Invalid credentials',
          message: 'Email or password is incorrect',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Generate JWT tokens
      const env = getEnv();
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      const refreshToken = jwt.sign(
        { userId: user.id },
        env.JWT_REFRESH_SECRET,
        { expiresIn: '7d' }
      );

      logger.info('User logged in successfully', {
        userId: user.id,
        email: user.email,
      });

      res.status(200).json({
        success: true,
        data: {
          user,
          accessToken,
          refreshToken,
        } as AuthResponse,
        message: 'Login successful',
        timestamp: new Date().toISOString(),
      } as ApiResponse<AuthResponse>);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0]?.message || 'Validation error',
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Login error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred during login',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async refresh(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = refreshTokenSchema.parse(req.body);

      // Verify refresh token
      const env = getEnv();
      const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as {
        userId: string;
      };

      // Find user
      const user = await UserModel.findById(decoded.userId);
      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Invalid token',
          message: 'User not found',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      // Generate new access token
      const accessToken = jwt.sign(
        { userId: user.id, email: user.email },
        env.JWT_SECRET,
        { expiresIn: '15m' }
      );

      res.status(200).json({
        success: true,
        data: { accessToken },
        message: 'Token refreshed successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse<{ accessToken: string }>);
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        res.status(401).json({
          success: false,
          error: 'Invalid token',
          message: 'Refresh token is invalid or expired',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: 'Validation error',
          message: error.errors[0]?.message || 'Validation error',
          timestamp: new Date().toISOString(),
          details: error.errors,
        } as ApiResponse);
        return;
      }

      logger.error('Token refresh error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred during token refresh',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }

  static async me(req: Request, res: Response): Promise<void> {
    try {
      const user = req.user;
      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized',
          message: 'User not authenticated',
          timestamp: new Date().toISOString(),
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
        message: 'User profile retrieved successfully',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    } catch (error) {
      logger.error('Get user profile error', {
        error: error instanceof Error ? error.message : error,
      });
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'An error occurred while retrieving user profile',
        timestamp: new Date().toISOString(),
      } as ApiResponse);
    }
  }
}

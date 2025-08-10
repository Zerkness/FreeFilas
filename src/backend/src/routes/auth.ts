import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth';
import { authRateLimit, apiRateLimit } from '../middleware/rateLimit';

const router = Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new business user
 * @access Public
 */
router.post('/register', authRateLimit.middleware(), AuthController.register);

/**
 * @route POST /api/auth/login
 * @desc Login user
 * @access Public
 */
router.post('/login', authRateLimit.middleware(), AuthController.login);

/**
 * @route POST /api/auth/refresh
 * @desc Refresh access token
 * @access Public
 */
router.post('/refresh', apiRateLimit.middleware(), AuthController.refresh);

/**
 * @route GET /api/auth/me
 * @desc Get current user profile
 * @access Private
 */
router.get('/me', authenticateToken, AuthController.me);

export default router;

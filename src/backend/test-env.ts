import dotenv from 'dotenv';
import path from 'path';

// Environment test file - console.log statements removed for production
// This file should only be used for development debugging

// Try to load .env from current directory first
const localResult = dotenv.config();
if (localResult.error && process.env.NODE_ENV === 'development') {
  // Only log in development
}

// Try to load .env from project root
const envPath = path.join(__dirname, '../../.env');
const result = dotenv.config({ path: envPath });
if (result.error && process.env.NODE_ENV === 'development') {
  // Only log in development
}

// Environment validation without console.log
const hasDatabase = !!process.env.DATABASE_URL;
const hasJWT = !!process.env.JWT_SECRET;
const envKeys = Object.keys(process.env).filter(key => key.includes('DATABASE') || key.includes('JWT') || key.includes('WHATSAPP'));

// Export for testing purposes instead of logging
export { hasDatabase, hasJWT, envKeys };
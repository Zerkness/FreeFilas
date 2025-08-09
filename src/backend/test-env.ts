import dotenv from 'dotenv';
import path from 'path';

console.log('=== ENV TEST START ===');
console.log('Current working directory:', process.cwd());
console.log('__dirname:', __dirname);

// Try to load .env from current directory first
console.log('Trying to load local .env...');
const localResult = dotenv.config();
if (localResult.error) {
  console.log('Local .env failed:', localResult.error.message);
} else {
  console.log('Local .env loaded successfully');
}

// Try to load .env from project root
const envPath = path.join(__dirname, '../../.env');
console.log('Trying to load .env from:', envPath);
const result = dotenv.config({ path: envPath });
if (result.error) {
  console.log('Project root .env failed:', result.error.message);
} else {
  console.log('Project root .env loaded successfully');
}

console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'present' : 'missing');
console.log('JWT_SECRET:', process.env.JWT_SECRET ? 'present' : 'missing');
console.log('All env keys with DATABASE/JWT/WHATSAPP:', Object.keys(process.env).filter(key => key.includes('DATABASE') || key.includes('JWT') || key.includes('WHATSAPP')));
console.log('=== ENV TEST END ===');
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..', '..');

dotenv.config({ path: path.join(backendRoot, '.env') });

export const config = {
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET || 'test-platform-super-secret-change-in-prod-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  dbPath: process.env.DB_PATH
    ? path.resolve(process.env.DB_PATH)
    : path.join(backendRoot, 'data', 'platform.db'),
  uploadsDir: path.join(backendRoot, 'uploads'),
  frontendDistPath: path.resolve(backendRoot, '..', 'frontend', 'dist'),
  superadmin: {
    name: process.env.SUPERADMIN_NAME || 'Super Administrator',
    username: process.env.SUPERADMIN_USERNAME || 'superadmin',
    email: process.env.SUPERADMIN_EMAIL || 'superadmin@testplatform.uz',
    password: process.env.SUPERADMIN_PASSWORD || 'SuperAdmin123!'
  }
};

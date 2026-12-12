import 'dotenv/config';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
}

const port = Number(process.env.PORT ?? 3000);

if (!Number.isFinite(port)) {
  throw new Error('PORT must be a number');
}

export const config = {
  jwtSecret,
  port,
  dbPath: process.env.DB_PATH ?? './data.db',
  uploadDir: process.env.UPLOAD_DIR ?? './uploads',
  nodeEnv: process.env.NODE_ENV ?? 'development',
} as const;

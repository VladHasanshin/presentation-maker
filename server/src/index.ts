// server/src/index.ts
import Fastify from 'fastify';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import staticPlugin from '@fastify/static';
import { config } from './config.js';
import { authPlugin } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import presentationRoutes from './routes/presentations.js';
import multipart from '@fastify/multipart';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = Fastify({ logger: true });

// --- Регистрация плагинов (middleware) ---

// CORS — разрешает запросы с фронтенда (localhost:5173)
await app.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
});

// Helmet — защитные HTTP-заголовки
// cross-origin нужен, чтобы фронтенд с localhost:5173 мог загружать картинки с localhost:3000
await app.register(helmet, {
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

// Статические файлы — раздача uploads
await app.register(staticPlugin, {
  root: path.resolve(__dirname, '..', config.uploadDir),
  prefix: '/uploads/',
});

// Middleware аутентификации
await app.register(authPlugin);

await app.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
    files: 1
  }
});

// --- Регистрация маршрутов ---

app.register(authRoutes, { prefix: '/api/auth' });
app.register(presentationRoutes, { prefix: '/api/presentations' });

// --- Запуск сервера ---

const PORT = config.port;
await app.listen({ port: PORT, host: '0.0.0.0' });
console.log(`Server running on http://localhost:${PORT}`);

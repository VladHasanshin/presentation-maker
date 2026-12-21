// server/src/middleware/auth.ts
import type { FastifyInstance, FastifyRequest } from 'fastify';
import fastifyPlugin from 'fastify-plugin';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

const SECRET = config.jwtSecret;

// Интерфейс для расширенного request
export interface AuthenticatedRequest extends FastifyRequest {
  user: { id: string; email: string };
  authenticate: () => Promise<void>;
}

// Ошибка авторизации должна отдавать 401, а не 500
function unauthorized(message: string): never {
  const error = new Error(message) as Error & { statusCode: number };
  error.statusCode = 401;
  throw error;
}

// Плагин, который добавляет метод authenticate()
export const authPlugin = fastifyPlugin(
  async function (fastify: FastifyInstance): Promise<void> {
    fastify.decorateRequest('authenticate', async function (this: FastifyRequest) {
        const authHeader = this.headers.authorization;

        // Проверяем наличие заголовка Authorization
        if (!authHeader?.startsWith('Bearer ')) {
          unauthorized('Unauthorized: No token provided');
        }

        // Извлекаем токен (убираем префикс 'Bearer ')
        const token = authHeader.slice(7);

        try {
          // Расшифровываем токен
          const decoded = jwt.verify(token, SECRET) as {
            id: string;
            email: string;
          };
          // Добавляем пользователя к запросу
          (this as AuthenticatedRequest).user = decoded;
        } catch {
          unauthorized('Unauthorized: Invalid token');
        }
      }
    );
  },
  { name: 'auth' }
);

// Расширяем интерфейс FastifyRequest
declare module 'fastify' {
  interface FastifyRequest {
    user: { id: string; email: string };
    authenticate: () => Promise<void>;
  }
}

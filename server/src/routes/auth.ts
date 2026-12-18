// server/src/routes/auth.ts
import type { FastifyInstance } from 'fastify';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prepare } from '../db.js';
import { config } from '../config.js';

const SECRET = config.jwtSecret;
const SALT_ROUNDS = 10;
const TOKEN_EXPIRES = '7d';
const PASSWORD_PATTERN = /^[\x21-\x7E]+$/;

export default async function authRoutes(app: FastifyInstance): Promise<void> {
  // --- Регистрация ---
  app.post('/register', async (request, reply) => {
    // Парсим тело запроса
    const body = request.body as { email?: string; password?: string } | undefined;
    const email = body?.email;
    const password = body?.password;

    // Валидация
    if (!email || !password) {
      return reply
        .status(400)
        .send({ error: 'Email and password are required' });
    }
    if (password.length < 6) {
      return reply
        .status(400)
        .send({ error: 'Password must be at least 6 characters' });
    }
    if (!PASSWORD_PATTERN.test(password)) {
      return reply
        .status(400)
        .send({ error: 'Password may contain only English letters, digits and symbols without spaces' });
    }

    // Проверяем, не занят ли email
    const existing = prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return reply.status(409).send({ error: 'Email already registered' });
    }

    // Хешируем пароль (bcrypt генерирует случайный salt)
    const hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Создаём пользователя
    const id = crypto.randomUUID();
    prepare(
      'INSERT INTO users (id, email, password) VALUES (?, ?, ?)'
    ).run(id, email, hash);

    // Генерируем JWT-токен
    const token = jwt.sign({ id, email }, SECRET, { expiresIn: TOKEN_EXPIRES });

    // Возвращаем токен и данные пользователя (без пароля!)
    return reply.status(201).send({
      token,
      user: { id, email },
    });
  });

  // --- Логин ---
  app.post('/login', async (request, reply) => {
    const body = request.body as { email?: string; password?: string } | undefined;
    const email = body?.email;
    const password = body?.password;

    if (!email || !password) {
      return reply
        .status(400)
        .send({ error: 'Email and password are required' });
    }

    // Ищем пользователя
    const user = prepare(
      'SELECT id, email, password FROM users WHERE email = ?'
    ).get(email) as any;

    if (!user) {
      // Для безопасности возвращаем ту же ошибку, что и при неверном пароле
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    // Сравниваем пароль с хешем
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    // Генерируем токен
    const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: TOKEN_EXPIRES });

    return {
      token,
      user: { id: user.id, email: user.email },
    };
  });
}

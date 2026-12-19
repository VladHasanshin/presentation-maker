// server/src/routes/presentations.ts
import type { FastifyInstance, FastifyReply } from 'fastify';
import { prepare } from '../db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '..', '..', config.uploadDir, 'presentations');

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
  // --- Список презентаций ---
  app.get('/', async (request: AuthenticatedRequest, reply: FastifyReply) => {
    await request.authenticate();
    const user = request.user;

    const presentations = prepare(
      'SELECT id, name, data, created_at, updated_at FROM presentations WHERE user_id = ? ORDER BY updated_at DESC'
    ).all(user.id) as any[];

    return presentations;
  });

  // --- Одна презентация ---
  app.get('/:id', async (request: AuthenticatedRequest, reply: FastifyReply) => {
      await request.authenticate();
      const user = request.user;
      const { id } = request.params as { id: string };

      const presentation = prepare(
        'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
      ).get(id, user.id) as any;

      if (!presentation) {
        return reply.status(404).send({ error: 'Презентация не найдена' });
      }

      return presentation;
    }
  );

  // --- Создание презентации ---
  app.post('/', async (request: AuthenticatedRequest, reply: FastifyReply) => {
    await request.authenticate();
    const user = request.user;
    const body = request.body as { name?: string; data?: string } | undefined;
    const name = body?.name;
    const data = body?.data;

    if (!name || !data) {
      return reply.status(400).send({ error: 'Имя и дата нужны' });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    prepare(
      'INSERT INTO presentations (id, user_id, name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, user.id, name, data, now, now);

    return reply.status(201).send({
      id,
      name,
      data,
      created_at: now,
      updated_at: now,
    });
  });

  // --- Обновление презентации ---
  app.put('/:id', async (request: AuthenticatedRequest, reply: FastifyReply) => {
      await request.authenticate();
      const user = request.user;
      const { id } = request.params as { id: string };
      const body = request.body as { name?: string; data?: string } | undefined;

      // Проверяем существование и принадлежность
      const existing = prepare(
        'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
      ).get(id, user.id) as any;

      if (!existing) {
        return reply.status(404).send({ error: 'Презентация не найдена' });
      }

      // Формируем обновляемые поля
      const updates: string[] = [];
      const values: any[] = [];

      if (body?.name !== undefined) {
        updates.push('name = ?');
        values.push(body.name);
      }
      if (body?.data !== undefined) {
        updates.push('data = ?');
        values.push(body.data);
      }

      if (updates.length === 0) {
        return reply.status(400).send({ error: 'Нет полей для обновления' });
      }

      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);
      values.push(user.id);

      prepare(
        `UPDATE presentations SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`
      ).run(...values);

      return prepare('SELECT * FROM presentations WHERE id = ? AND user_id = ?').get(id, user.id);
    }
  );

  // --- Удаление презентации ---
  app.delete('/:id', async (request: AuthenticatedRequest, reply: FastifyReply) => {
      await request.authenticate();
      const user = request.user;
      const { id } = request.params as { id: string };

      const result = prepare(
        'DELETE FROM presentations WHERE id = ? AND user_id = ?'
      ).run(id, user.id);

      if (result.changes === 0) {
        return reply.status(404).send({ error: 'Презентация не найдена' });
      }

      return reply.status(204).send();
    }
  );

  app.post('/upload', async (request: AuthenticatedRequest, reply: FastifyReply) => {
      await request.authenticate();

      try {
        const file = await request.file();

        if (!file) {
          return reply.status(400).send({ error: 'Файл не выбран' });
        }

        if (!file.mimetype.startsWith('image/')) {
          file.file.resume();
          return reply.status(400).send({ error: 'Только изображения' });
        }

        const buffer = await file.toBuffer();
        const originalName = path.basename(file.filename).replace(/\s+/g, '_');
        const safeName = originalName.replace(/[^\w.-]+/g, '_') || 'image';
        const filename = `file-${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`;

        await mkdir(uploadsDir, { recursive: true });
        await writeFile(path.join(uploadsDir, filename), buffer);

        return reply.send({ url: `/uploads/presentations/${filename}` });
      } catch (error) {
        const err = error as { code?: string; statusCode?: number };

        if (err.code === 'FST_REQ_FILE_TOO_LARGE' || err.statusCode === 413) {
          return reply.status(413).send({ error: 'Файл слишком большой. Максимум 5 МБ' });
        }

        if (err.code === 'FST_INVALID_MULTIPART_CONTENT_TYPE') {
          return reply.status(400).send({ error: 'Файл не выбран' });
        }

        request.log.error(error);
        return reply.status(400).send({ error: 'Не удалось загрузить файл' });
      }
  });
}

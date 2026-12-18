// server/src/routes/presentations.ts
import type { FastifyInstance, FastifyReply } from 'fastify';
import { prepare } from '../db.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';

export default async function presentationRoutes(app: FastifyInstance): Promise<void> {
  // --- Список презентаций ---
  app.get('/', async (request: AuthenticatedRequest, reply: FastifyReply) => {
    await request.authenticate();
    const user = request.user;

    const presentations = prepare(
      'SELECT id, name, data, version, created_at, updated_at FROM presentations WHERE user_id = ? ORDER BY updated_at DESC'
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
        return reply.status(404).send({ error: 'Presentation not found' });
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
      return reply.status(400).send({ error: 'Name and data are required' });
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
      version: 1,
      created_at: now,
      updated_at: now,
    });
  });

  // --- Обновление презентации ---
  app.put('/:id', async (request: AuthenticatedRequest, reply: FastifyReply) => {
      await request.authenticate();
      const user = request.user;
      const { id } = request.params as { id: string };
      const body = request.body as { name?: string; data?: string; version?: number } | undefined;
      const version = body?.version;

      if (typeof version !== 'number' || !Number.isInteger(version)) {
        return reply.status(400).send({ error: 'Version is required' });
      }

      // Проверяем существование и принадлежность
      const existing = prepare(
        'SELECT * FROM presentations WHERE id = ? AND user_id = ?'
      ).get(id, user.id) as any;

      if (!existing) {
        return reply.status(404).send({ error: 'Presentation not found' });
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
        return reply.status(400).send({ error: 'No fields to update' });
      }

      updates.push('version = version + 1');
      updates.push('updated_at = ?');
      values.push(new Date().toISOString());
      values.push(id);
      values.push(user.id);
      values.push(version);

      const result = prepare(
        `UPDATE presentations SET ${updates.join(', ')} WHERE id = ? AND user_id = ? AND version = ?`
      ).run(...values);

      if (result.changes === 0) {
        const current = prepare(
          'SELECT version FROM presentations WHERE id = ? AND user_id = ?'
        ).get(id, user.id) as { version: number } | undefined;

        if (!current) {
          return reply.status(404).send({ error: 'Presentation not found' });
        }

        return reply.status(409).send({
          error: 'Presentation was modified',
          version: current.version,
        });
      }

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
        return reply.status(404).send({ error: 'Presentation not found' });
      }

      return reply.status(204).send();
    }
  );
}

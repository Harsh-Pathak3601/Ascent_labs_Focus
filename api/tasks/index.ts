import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { Task } from '../../server/models/Task';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Task title is required.').max(120),
  description: z.string().trim().max(400).optional().default(''),
  subjectId: z.string().trim().optional().default(''),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const tasks = await Task.find({ userId: auth.userId }).sort({ createdAt: -1 });
      return sendSuccess(
        res,
        tasks.map((t) => t.toJSON()),
        200
      );
    }

    if (req.method === 'POST') {
      const data = parseBody(createTaskSchema, req.body, res);
      if (!data) return;

      const task = await Task.create({
        userId: auth.userId,
        title: data.title,
        description: data.description,
        subjectId: data.subjectId,
        priority: data.priority,
        completed: false,
      });

      return sendSuccess(res, task.toJSON(), 201);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

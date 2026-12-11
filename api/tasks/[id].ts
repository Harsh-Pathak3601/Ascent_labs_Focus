import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { Task } from '../../server/models/Task';
import {
  getQueryParam,
  handleServerError,
  isValidObjectId,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const updateTaskSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  description: z.string().trim().max(400).optional(),
  subjectId: z.string().trim().optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  completed: z.boolean().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const id = getQueryParam(req, 'id');
  if (!isValidObjectId(id)) {
    return sendError(res, 400, 'Invalid task ID.');
  }

  try {
    await connectToDatabase();

    if (req.method === 'PUT') {
      const data = parseBody(updateTaskSchema, req.body, res);
      if (!data) return;

      const updated = await Task.findOneAndUpdate(
        { _id: id, userId: auth.userId },
        { $set: data },
        { new: true, runValidators: true }
      );

      if (!updated) {
        return sendError(res, 404, 'Task not found.');
      }

      return sendSuccess(res, updated.toJSON(), 200);
    }

    if (req.method === 'DELETE') {
      const deleted = await Task.findOneAndDelete({
        _id: id,
        userId: auth.userId,
      });

      if (!deleted) {
        return sendError(res, 404, 'Task not found.');
      }

      return sendSuccess(res, { id }, 200);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

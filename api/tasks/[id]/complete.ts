import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../../server/config/database';
import { requireAuth } from '../../../server/middleware/auth';
import { Task } from '../../../server/models/Task';
import {
  getQueryParam,
  handleServerError,
  isValidObjectId,
  sendError,
  sendSuccess,
} from '../../../server/utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'PATCH') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const auth = await requireAuth(req, res);
  if (!auth) return;

  const id = getQueryParam(req, 'id');
  if (!isValidObjectId(id)) {
    return sendError(res, 400, 'Invalid task ID.');
  }

  try {
    await connectToDatabase();

    const task = await Task.findOne({ _id: id, userId: auth.userId });
    if (!task) {
      return sendError(res, 404, 'Task not found.');
    }

    task.completed = !task.completed;
    await task.save();

    return sendSuccess(res, task.toJSON(), 200);
  } catch (error) {
    return handleServerError(res, error);
  }
}

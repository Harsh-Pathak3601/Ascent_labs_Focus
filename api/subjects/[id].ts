import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { Subject } from '../../server/models/Subject';
import {
  getQueryParam,
  handleServerError,
  isValidObjectId,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const updateSubjectSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  code: z.string().trim().max(24).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  const id = getQueryParam(req, 'id');
  if (!isValidObjectId(id)) {
    return sendError(res, 400, 'Invalid subject ID.');
  }

  try {
    await connectToDatabase();

    if (req.method === 'PUT') {
      const data = parseBody(updateSubjectSchema, req.body, res);
      if (!data) return;

      const updates = {
        ...data,
        ...(data.code !== undefined ? { code: data.code.toUpperCase() } : {}),
      };

      const updated = await Subject.findOneAndUpdate(
        { _id: id, userId: auth.userId },
        { $set: updates },
        { new: true, runValidators: true }
      );

      if (!updated) {
        return sendError(res, 404, 'Subject not found.');
      }

      return sendSuccess(res, updated.toJSON(), 200);
    }

    if (req.method === 'DELETE') {
      const deleted = await Subject.findOneAndDelete({
        _id: id,
        userId: auth.userId,
      });

      if (!deleted) {
        return sendError(res, 404, 'Subject not found.');
      }

      return sendSuccess(res, { id }, 200);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

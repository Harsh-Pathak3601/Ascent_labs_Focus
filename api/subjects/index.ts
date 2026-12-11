import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { Subject } from '../../server/models/Subject';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const createSubjectSchema = z.object({
  name: z.string().trim().min(1, 'Subject name is required.').max(80),
  code: z.string().trim().max(24).optional().default(''),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const subjects = await Subject.find({ userId: auth.userId }).sort({
        createdAt: 1,
      });
      return sendSuccess(
        res,
        subjects.map((s) => s.toJSON()),
        200
      );
    }

    if (req.method === 'POST') {
      const data = parseBody(createSubjectSchema, req.body, res);
      if (!data) return;

      const subject = await Subject.create({
        userId: auth.userId,
        name: data.name,
        code: data.code.toUpperCase(),
      });

      return sendSuccess(res, subject.toJSON(), 201);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

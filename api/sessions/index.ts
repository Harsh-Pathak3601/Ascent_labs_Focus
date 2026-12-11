import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { StudySession } from '../../server/models/StudySession';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const createSessionSchema = z.object({
  subjectId: z.string().trim().optional().default(''),
  sessionType: z.enum(['focus', 'shortBreak', 'longBreak']),
  duration: z.number().int().min(1).max(240),
  startedAt: z.string().datetime().optional(),
  completedAt: z.string().datetime().optional(),
  completed: z.boolean().optional().default(true),
  clientSessionKey: z.string().trim().max(120).optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const sessions = await StudySession.find({ userId: auth.userId })
        .sort({ completedAt: -1 })
        .limit(200);

      return sendSuccess(
        res,
        sessions.map((s) => s.toJSON()),
        200
      );
    }

    if (req.method === 'POST') {
      const data = parseBody(createSessionSchema, req.body, res);
      if (!data) return;

      if (!data.completed) {
        return sendError(res, 400, 'Only completed sessions can be recorded.');
      }

      // Idempotency check 1: clientSessionKey prevents duplicate retries
      if (data.clientSessionKey) {
        const existingByKey = await StudySession.findOne({
          userId: auth.userId,
          clientSessionKey: data.clientSessionKey,
        });
        if (existingByKey) {
          return sendSuccess(res, existingByKey.toJSON(), 200);
        }
      }

      const completedAt = data.completedAt ? new Date(data.completedAt) : new Date();
      const startedAt = data.startedAt
        ? new Date(data.startedAt)
        : new Date(completedAt.getTime() - data.duration * 60 * 1000);

      // Idempotency check 2: guard against rapid duplicate submissions within 15s
      const fifteenSecondsAgo = new Date(completedAt.getTime() - 15_000);
      const recentDuplicate = await StudySession.findOne({
        userId: auth.userId,
        sessionType: data.sessionType,
        duration: data.duration,
        completedAt: { $gte: fifteenSecondsAgo },
      });

      if (recentDuplicate) {
        return sendSuccess(res, recentDuplicate.toJSON(), 200);
      }

      const session = await StudySession.create({
        userId: auth.userId,
        subjectId: data.subjectId,
        sessionType: data.sessionType,
        duration: data.duration,
        startedAt,
        completedAt,
        completed: true,
        ...(data.clientSessionKey ? { clientSessionKey: data.clientSessionKey } : {}),
      });

      return sendSuccess(res, session.toJSON(), 201);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

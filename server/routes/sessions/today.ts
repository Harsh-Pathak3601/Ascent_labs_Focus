import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../config/database';
import { requireAuth } from '../../middleware/auth';
import { StudySession } from '../../models/StudySession';
import { getUserStartOfToday, parseTzOffset } from '../../utils/date';
import {
  getQueryParam,
  handleServerError,
  sendError,
  sendSuccess,
} from '../../utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    const tzOffset = parseTzOffset(getQueryParam(req, 'tzOffset'));
    const startOfToday = getUserStartOfToday(new Date(), tzOffset);

    const sessions = await StudySession.find({
      userId: auth.userId,
      completed: true,
      completedAt: { $gte: startOfToday },
    }).sort({ completedAt: -1 });

    return sendSuccess(
      res,
      sessions.map((s) => s.toJSON()),
      200
    );
  } catch (error) {
    return handleServerError(res, error);
  }
}

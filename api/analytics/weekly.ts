import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { StudySession } from '../../server/models/StudySession';
import {
  getUserStartOfToday,
  parseTzOffset,
  toUserDateKey,
} from '../../server/utils/date';
import {
  getQueryParam,
  handleServerError,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    const tzOffset = parseTzOffset(getQueryParam(req, 'tzOffset'));
    const now = new Date();
    const startOfToday = getUserStartOfToday(now, tzOffset);
    const startWindow = new Date(startOfToday.getTime() - 6 * 86_400_000);

    const sessions = await StudySession.find({
      userId: auth.userId,
      sessionType: 'focus',
      completed: true,
      completedAt: { $gte: startWindow },
    }).select('duration completedAt');

    const minutesByDay = new Map<string, number>();
    sessions.forEach((s) => {
      const key = toUserDateKey(new Date(s.completedAt), tzOffset);
      minutesByDay.set(key, (minutesByDay.get(key) || 0) + s.duration);
    });

    const weeklyChart = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now.getTime() - i * 86_400_000);
      const dateKey = toUserDateKey(d, tzOffset);
      const labelDate = new Date(`${dateKey}T12:00:00Z`);
      const day = labelDate.toLocaleDateString('en-US', {
        weekday: 'short',
        timeZone: 'UTC',
      });
      weeklyChart.push({
        dateKey,
        day,
        minutes: minutesByDay.get(dateKey) || 0,
      });
    }

    return sendSuccess(res, weeklyChart, 200);
  } catch (error) {
    return handleServerError(res, error);
  }
}

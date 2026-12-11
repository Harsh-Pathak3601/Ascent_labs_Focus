import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { StudySession } from '../../server/models/StudySession';
import { UserSettings } from '../../server/models/UserSettings';
import { getUserStartOfToday, parseTzOffset } from '../../server/utils/date';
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
    const startOfToday = getUserStartOfToday(new Date(), tzOffset);

    const [focusSessions, settings] = await Promise.all([
      StudySession.find({
        userId: auth.userId,
        sessionType: 'focus',
        completed: true,
      }).select('duration completedAt'),
      UserSettings.findOne({ userId: auth.userId }).select('dailyGoalMinutes'),
    ]);

    const todaySessions = focusSessions.filter(
      (s) => new Date(s.completedAt) >= startOfToday
    );

    const totalMinutesToday = todaySessions.reduce(
      (sum, s) => sum + s.duration,
      0
    );
    const completedSessionsToday = todaySessions.length;
    const totalFocusSessions = focusSessions.length;
    const totalAllMinutes = focusSessions.reduce((sum, s) => sum + s.duration, 0);
    const averageSessionDuration =
      totalFocusSessions > 0
        ? Math.round(totalAllMinutes / totalFocusSessions)
        : 0;

    const dailyGoalMinutes = settings?.dailyGoalMinutes ?? 120;
    const dailyGoalPercentage =
      dailyGoalMinutes > 0
        ? Math.min(100, Math.round((totalMinutesToday / dailyGoalMinutes) * 100))
        : 0;

    return sendSuccess(
      res,
      {
        totalMinutesToday,
        completedSessionsToday,
        totalFocusSessions,
        averageSessionDuration,
        dailyGoalMinutes,
        dailyGoalPercentage,
      },
      200
    );
  } catch (error) {
    return handleServerError(res, error);
  }
}

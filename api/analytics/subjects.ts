import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { StudySession } from '../../server/models/StudySession';
import { Subject } from '../../server/models/Subject';
import { handleServerError, sendError, sendSuccess } from '../../server/utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    const [focusSessions, subjects] = await Promise.all([
      StudySession.find({
        userId: auth.userId,
        sessionType: 'focus',
        completed: true,
      }).select('subjectId duration'),
      Subject.find({ userId: auth.userId }).select('name code'),
    ]);

    const subjectMap = new Map(
      subjects.map((sub) => [
        String(sub._id),
        { name: sub.name, code: sub.code || '' },
      ])
    );

    const totalsBySubject = new Map<string, number>();
    let totalAllMinutes = 0;

    focusSessions.forEach((session) => {
      const key = session.subjectId || 'unassigned';
      totalsBySubject.set(
        key,
        (totalsBySubject.get(key) || 0) + session.duration
      );
      totalAllMinutes += session.duration;
    });

    const breakdown = Array.from(totalsBySubject.entries())
      .map(([subjectId, minutes]) => {
        const subject = subjectMap.get(subjectId);
        return {
          subjectId,
          name: subject ? subject.name : 'General Study',
          code: subject?.code || '',
          minutes,
          percentage:
            totalAllMinutes > 0
              ? Math.round((minutes / totalAllMinutes) * 100)
              : 0,
        };
      })
      .sort((a, b) => b.minutes - a.minutes);

    return sendSuccess(res, breakdown, 200);
  } catch (error) {
    return handleServerError(res, error);
  }
}

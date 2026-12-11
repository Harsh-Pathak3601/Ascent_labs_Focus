import type { VercelRequest, VercelResponse } from '@vercel/node';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { User } from '../../server/models/User';
import { handleServerError, sendError, sendSuccess } from '../../server/utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    const user = await User.findById(auth.userId);
    if (!user) {
      return sendError(res, 404, 'User not found.');
    }

    return sendSuccess(res, { user: user.toJSON() }, 200);
  } catch (error) {
    return handleServerError(res, error);
  }
}

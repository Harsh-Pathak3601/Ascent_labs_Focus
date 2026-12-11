import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clearAuthCookie } from '../../server/middleware/auth';
import { sendError, sendSuccess } from '../../server/utils/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed.');
  }

  clearAuthCookie(res);
  return sendSuccess(res, { ok: true }, 200);
}

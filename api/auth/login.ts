import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { setAuthCookie, signSessionToken } from '../../server/middleware/auth';
import { User } from '../../server/models/User';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const data = parseBody(loginSchema, req.body, res);
  if (!data) return;

  try {
    await connectToDatabase();

    const normalizedEmail = data.email.toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const validPassword = await bcrypt.compare(data.password, user.passwordHash);
    if (!validPassword) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const token = signSessionToken(String(user._id));
    setAuthCookie(res, token);

    return sendSuccess(res, { user: user.toJSON() }, 200);
  } catch (error) {
    return handleServerError(res, error);
  }
}

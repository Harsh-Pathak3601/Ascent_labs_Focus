import type { VercelRequest, VercelResponse } from '@vercel/node';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { setAuthCookie, signSessionToken } from '../../server/middleware/auth';
import { User } from '../../server/models/User';
import { UserSettings } from '../../server/models/UserSettings';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(80),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return sendError(res, 405, 'Method not allowed.');
  }

  const data = parseBody(registerSchema, req.body, res);
  if (!data) return;

  try {
    await connectToDatabase();

    const normalizedEmail = data.email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return sendError(res, 409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await User.create({
      name: data.name,
      email: normalizedEmail,
      passwordHash,
    });

    const userId = String(user._id);
    await UserSettings.findOneAndUpdate(
      { userId },
      { $setOnInsert: { userId } },
      { upsert: true, new: true }
    );

    const token = signSessionToken(userId);
    setAuthCookie(res, token);

    return sendSuccess(res, { user: user.toJSON() }, 201);
  } catch (error) {
    return handleServerError(res, error);
  }
}

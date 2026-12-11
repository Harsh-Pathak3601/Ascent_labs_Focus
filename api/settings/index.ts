import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { connectToDatabase } from '../../server/config/database';
import { requireAuth } from '../../server/middleware/auth';
import { UserSettings } from '../../server/models/UserSettings';
import {
  handleServerError,
  parseBody,
  sendError,
  sendSuccess,
} from '../../server/utils/http';

const updateSettingsSchema = z.object({
  focusDuration: z.number().int().min(1).max(120).optional(),
  shortBreakDuration: z.number().int().min(1).max(30).optional(),
  longBreakDuration: z.number().int().min(5).max(60).optional(),
  dailyGoalMinutes: z.number().int().min(15).max(600).optional(),
  soundEnabled: z.boolean().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const auth = await requireAuth(req, res);
  if (!auth) return;

  try {
    await connectToDatabase();

    if (req.method === 'GET') {
      const settings = await UserSettings.findOneAndUpdate(
        { userId: auth.userId },
        { $setOnInsert: { userId: auth.userId } },
        { upsert: true, new: true }
      );
      return sendSuccess(res, settings.toJSON(), 200);
    }

    if (req.method === 'PUT') {
      const data = parseBody(updateSettingsSchema, req.body, res);
      if (!data) return;

      const updated = await UserSettings.findOneAndUpdate(
        { userId: auth.userId },
        {
          $set: data,
          $setOnInsert: { userId: auth.userId },
        },
        { upsert: true, new: true, runValidators: true }
      );

      return sendSuccess(res, updated.toJSON(), 200);
    }

    return sendError(res, 405, 'Method not allowed.');
  } catch (error) {
    return handleServerError(res, error);
  }
}

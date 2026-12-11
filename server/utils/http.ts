import type { VercelRequest, VercelResponse } from '@vercel/node';
import mongoose from 'mongoose';
import type { ZodSchema } from 'zod';

export function sendSuccess<T>(res: VercelResponse, data: T, status = 200): void {
  res.status(status).json(data);
}

export function sendError(
  res: VercelResponse,
  status: number,
  message: string
): void {
  res.status(status).json({ error: message });
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

export function getQueryParam(
  req: VercelRequest,
  key: string
): string | undefined {
  const value = req.query[key];
  if (Array.isArray(value)) return value[0];
  return typeof value === 'string' ? value : undefined;
}

export function parseBody<T>(
  schema: ZodSchema<T>,
  body: unknown,
  res: VercelResponse
): T | null {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const message = firstIssue
      ? `${firstIssue.path.join('.') || 'Request'}: ${firstIssue.message}`
      : 'Invalid request payload.';
    sendError(res, 400, message);
    return null;
  }
  return parsed.data;
}

export function handleServerError(res: VercelResponse, error: unknown): void {
  console.error('[API Error]', error);
  const message =
    process.env.NODE_ENV !== 'production' && error instanceof Error
      ? error.message
      : 'An internal server error occurred.';
  sendError(res, 500, message);
}

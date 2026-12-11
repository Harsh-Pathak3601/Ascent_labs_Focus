import { describe, expect, it } from 'vitest';
import { getUserStartOfToday, parseTzOffset, toUserDateKey } from '../../../server/utils/date';
import { requireAuth, signSessionToken } from '../../../server/middleware/auth';

function createMockRes() {
  const res = {
    statusCode: 200,
    body: null as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('Server Auth & Date Utilities', () => {
  it('returns 401 when session cookie and Authorization header are missing', async () => {
    const req = { headers: {} } as never;
    const res = createMockRes();

    const auth = await requireAuth(req, res as never);
    expect(auth).toBeNull();
    expect(res.statusCode).toBe(401);
    expect(res.body).toEqual({ error: 'Authentication required.' });
  });

  it('verifies a valid signed JWT cookie and returns userId', async () => {
    process.env.JWT_SECRET = 'test_jwt_secret_key_12345';
    const token = signSessionToken('usr_mongo_123');
    const req = {
      headers: {
        cookie: `focus_session=${encodeURIComponent(token)}`,
      },
    } as never;
    const res = createMockRes();

    const auth = await requireAuth(req, res as never);
    expect(auth).toEqual({ userId: 'usr_mongo_123' });
  });

  it('computes user-local date keys and start-of-today consistently across timezones', () => {
    const utcDate = new Date('2026-12-05T20:00:00.000Z');
    expect(toUserDateKey(utcDate, 0)).toBe('2026-12-05');
    expect(toUserDateKey(utcDate, -330)).toBe('2026-12-06');

    const startUtcPlus530 = getUserStartOfToday(utcDate, -330);
    expect(startUtcPlus530.toISOString()).toBe('2026-12-05T18:30:00.000Z');
  });

  it('clamps invalid tzOffset values safely to 0', () => {
    expect(parseTzOffset(undefined)).toBe(0);
    expect(parseTzOffset('not-a-number')).toBe(0);
    expect(parseTzOffset('9999')).toBe(0);
    expect(parseTzOffset('-330')).toBe(-330);
  });
});

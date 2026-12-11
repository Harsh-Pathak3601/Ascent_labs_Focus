import type { VercelRequest, VercelResponse } from '@vercel/node';
import { routeApiRequest } from '../server/router';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    if (!req.query) {
      req.query = {};
    }
    url.searchParams.forEach((value, key) => {
      if (req.query[key] === undefined) {
        req.query[key] = value;
      }
    });

    const rewrittenPath = req.query.__path;
    const subPath = Array.isArray(rewrittenPath) ? rewrittenPath[0] : rewrittenPath;
    const pathname = subPath
      ? `/api/${subPath.replace(/^\/+/, '')}`
      : url.pathname;

    await routeApiRequest(req, res, pathname);
  } catch (error) {
    console.error('[API Entry Error]', error);
    if (!res.headersSent) {
      res.status(500).json({
        error:
          error instanceof Error ? error.message : 'An internal server error occurred.',
      });
    }
  }
}

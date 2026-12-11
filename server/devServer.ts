import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { routeApiRequest } from './router';

// Load .env.local if present so devServer works regardless of how it is launched
try {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim();
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
} catch {
  // Ignore env read errors
}

const PORT = Number(process.env.API_PORT || 3001);

function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    req.on('data', (chunk: Uint8Array) => chunks.push(chunk));
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve(undefined);
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(raw);
      }
    });
    req.on('error', reject);
  });
}

function createVercelResponse(res: http.ServerResponse): VercelResponse {
  const vRes = res as unknown as VercelResponse;
  vRes.status = (code: number) => {
    res.statusCode = code;
    return vRes;
  };
  vRes.json = (payload: unknown) => {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(JSON.stringify(payload));
    return vRes;
  };
  vRes.send = (payload: unknown) => {
    if (typeof payload === 'object' && payload !== null) {
      return vRes.json(payload);
    }
    res.end(String(payload ?? ''));
    return vRes;
  };
  return vRes;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const query: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    query[key] = value;
  });

  const body = await readJsonBody(req);
  const vReq = Object.assign(req, { query, body }) as unknown as VercelRequest;
  const vRes = createVercelResponse(res);

  try {
    await routeApiRequest(vReq, vRes, url.pathname);
  } catch (err) {
    console.error('[Dev API Error]', err);
    if (!res.headersSent) {
      vRes.status(500).json({ error: 'Internal server error.' });
    }
  }
});

server.listen(PORT, () => {
  console.log(`[API] Local serverless dev runner listening on http://localhost:${PORT}`);
});

import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  extractClientKey,
  MAX_CHAT_BODY_BYTES,
  NO_STORE_CACHE_CONTROL,
  processChatRequest,
  SECURITY_HEADERS,
} from '../server/chatService.ts';

interface VercelIncomingMessage extends IncomingMessage {
  body?: unknown;
}

type ParseResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; error: string };

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function parseJsonObject(raw: string): ParseResult {
  if (Buffer.byteLength(raw, 'utf8') > MAX_CHAT_BODY_BYTES) {
    return {
      ok: false,
      status: 413,
      error: 'Request payload is too large.',
    };
  }

  let parsed: unknown;
  try {
    parsed = raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'Invalid JSON request.',
    };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid JSON request body. Expected a JSON object.',
    };
  }

  return { ok: true, data: parsed as Record<string, unknown> };
}

async function readJsonBody(req: VercelIncomingMessage): Promise<ParseResult> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return parseJsonObject(req.body);
    }
    if (Buffer.isBuffer(req.body)) {
      return parseJsonObject(req.body.toString('utf8'));
    }
    if (req.body !== null && typeof req.body === 'object' && !Array.isArray(req.body)) {
      let serialized = '';
      try {
        serialized = JSON.stringify(req.body);
      } catch {
        return {
          ok: false,
          status: 400,
          error: 'Invalid JSON request.',
        };
      }
      if (Buffer.byteLength(serialized, 'utf8') > MAX_CHAT_BODY_BYTES) {
        return {
          ok: false,
          status: 413,
          error: 'Request payload is too large.',
        };
      }
      return { ok: true, data: req.body as Record<string, unknown> };
    }
    return {
      ok: false,
      status: 400,
      error: 'Invalid JSON request body. Expected a JSON object.',
    };
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  return new Promise<ParseResult>((resolve) => {
    let settled = false;
    const finish = (result: ParseResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    req.on('data', (chunk: Buffer | string) => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
      totalBytes += buf.byteLength;
      if (totalBytes > MAX_CHAT_BODY_BYTES) {
        req.resume();
        finish({
          ok: false,
          status: 413,
          error: 'Request payload is too large.',
        });
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      if (settled) return;
      const raw = Buffer.concat(chunks).toString('utf8');
      finish(parseJsonObject(raw));
    });

    req.on('error', () => {
      finish({
        ok: false,
        status: 400,
        error: 'Could not read request body.',
      });
    });
  });
}

export default async function handler(
  req: VercelIncomingMessage,
  res: ServerResponse,
): Promise<void> {
  res.setHeader('X-Content-Type-Options', SECURITY_HEADERS['X-Content-Type-Options']);
  res.setHeader('Referrer-Policy', SECURITY_HEADERS['Referrer-Policy']);
  res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' });
    return;
  }

  const parsed = await readJsonBody(req);
  if (!parsed.ok) {
    sendJson(res, parsed.status, { error: parsed.error });
    return;
  }

  const clientKey = extractClientKey(req.headers, req.socket?.remoteAddress);
  const result = await processChatRequest({
    rawMessage: parsed.data.message,
    clientKey,
  });

  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
  }

  sendJson(res, result.status, result.body);
}

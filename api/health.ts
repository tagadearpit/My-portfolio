import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getHealthPayload,
  NO_STORE_CACHE_CONTROL,
  SECURITY_HEADERS,
} from '../server/chatService.ts';

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export default function handler(req: IncomingMessage, res: ServerResponse): void {
  res.setHeader('X-Content-Type-Options', SECURITY_HEADERS['X-Content-Type-Options']);
  res.setHeader('Referrer-Policy', SECURITY_HEADERS['Referrer-Policy']);
  res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed. Use GET.' });
    return;
  }

  sendJson(res, 200, getHealthPayload());
}

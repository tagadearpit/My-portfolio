import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractClientKey,
  getHealthPayload,
  MAX_CHAT_BODY_BYTES,
  NO_STORE_CACHE_CONTROL,
  processChatRequest,
  SECURITY_HEADERS,
} from './server/chatService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const app = express();
app.disable('x-powered-by');

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', SECURITY_HEADERS['X-Content-Type-Options']);
  res.setHeader('Referrer-Policy', SECURITY_HEADERS['Referrer-Policy']);
  next();
});

app.use(express.json({ limit: MAX_CHAT_BODY_BYTES }));

app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err && (err.type === 'entity.too.large' || err.status === 413)) {
    res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);
    res.status(413).json({ error: 'Request payload is too large.' });
    return;
  }
  if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
    res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);
    res.status(400).json({ error: 'Invalid JSON request.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);
  res.json(getHealthPayload());
});

app.post('/api/chat', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', NO_STORE_CACHE_CONTROL);

  const body =
    req.body !== null && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as { message?: unknown })
      : undefined;

  const clientKey = extractClientKey(req.headers, req.socket.remoteAddress);
  const result = await processChatRequest({
    rawMessage: body?.message,
    clientKey,
  });

  if (result.headers) {
    for (const [key, value] of Object.entries(result.headers)) {
      res.setHeader(key, value);
    }
  }

  res.status(result.status).json(result.body);
});

async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
        return;
      }
      next();
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

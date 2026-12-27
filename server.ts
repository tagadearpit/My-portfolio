import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { createRateLimiter } from './server/assistantLogic.ts';
import {
  buildAssistantSystemInstruction,
  getLocalAssistantAnswer,
  validateAssistantMessage,
} from './src/utils/portfolioLogic.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const assistantLimiter = createRateLimiter();

const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
const aiClient = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

function getClientKey(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'local';
}

async function generateGeminiReply(message: string): Promise<string> {
  if (!aiClient) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash-lite';
  const interaction = await aiClient.interactions.create({
    model,
    system_instruction: buildAssistantSystemInstruction(),
    input: message,
    store: false,
    generation_config: {
      temperature: 0.2,
      max_output_tokens: 2048,
    },
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Model returned an empty response');
  }
  return text;
}

const app = express();
app.disable('x-powered-by');

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '16kb' }));

app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
  if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    res.status(400).json({ error: 'Invalid JSON request.' });
    return;
  }
  next(err);
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.json({ status: 'ok' });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  const clientKey = getClientKey(req);
  const limit = assistantLimiter.consume(clientKey);
  if (limit.limited) {
    res.setHeader('Retry-After', String(limit.retryAfterSeconds));
    res.status(429).json({
      error: 'Request limit reached. Please wait a minute before asking again.',
    });
    return;
  }

  const body = req.body as { message?: unknown } | undefined;
  const validated = validateAssistantMessage(body?.message);
  if (!validated.ok) {
    res.status(400).json({ error: validated.error });
    return;
  }

  if (!aiClient) {
    res.json({
      response: getLocalAssistantAnswer(validated.message),
      mode: 'local',
    });
    return;
  }

  try {
    const response = await generateGeminiReply(validated.message);
    res.json({ response, mode: 'gemini' });
  } catch (error) {
    console.error(
      'Portfolio assistant fallback:',
      error instanceof Error ? error.message : String(error),
    );
    res.json({
      response: getLocalAssistantAnswer(validated.message),
      mode: 'fallback',
    });
  }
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

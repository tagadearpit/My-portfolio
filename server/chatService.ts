import { GoogleGenAI } from '@google/genai';
import { createRateLimiter, type RateLimitConfig } from './assistantLogic.ts';
import {
  buildAssistantSystemInstruction,
  getLocalAssistantAnswer,
  validateAssistantMessage,
} from '../src/utils/portfolioLogic.ts';

export const MAX_CHAT_BODY_BYTES = 16 * 1024;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
} as const;

export const NO_STORE_CACHE_CONTROL = 'no-store, max-age=0';

export type AssistantMode = 'gemini' | 'local' | 'fallback';

export interface HealthPayload {
  status: 'ok';
  service: 'portfolio-assistant';
  geminiConfigured: boolean;
}

export interface ChatSuccessBody {
  response: string;
  mode: AssistantMode;
}

export interface ChatErrorBody {
  error: string;
}

export interface ChatServiceResult {
  status: number;
  headers?: Record<string, string>;
  body: ChatSuccessBody | ChatErrorBody;
}

export interface ChatServiceOptions {
  rateLimit?: RateLimitConfig;
  getApiKey?: () => string | undefined;
  getModel?: () => string | undefined;
  generateReply?: (params: {
    message: string;
    apiKey: string;
    model: string;
  }) => Promise<string>;
  onFallbackError?: (message: string) => void;
}

type HeaderValue = string | string[] | undefined;

export function extractClientKey(
  headers: Record<string, HeaderValue> | undefined,
  remoteAddress?: string | undefined,
): string {
  const forwarded = headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    const first = forwarded[0]?.split(',')[0]?.trim();
    if (first) return first;
  }
  return remoteAddress?.trim() || 'local';
}

export function getHealthPayload(apiKey?: string): HealthPayload {
  const resolvedKey = (apiKey ?? process.env.GEMINI_API_KEY)?.trim();
  return {
    status: 'ok',
    service: 'portfolio-assistant',
    geminiConfigured: Boolean(resolvedKey),
  };
}

let cachedClientKey: string | null = null;
let cachedClient: GoogleGenAI | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (cachedClient && cachedClientKey === apiKey) {
    return cachedClient;
  }
  cachedClientKey = apiKey;
  cachedClient = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
  return cachedClient;
}

export async function generateGeminiReply({
  message,
  apiKey,
  model,
}: {
  message: string;
  apiKey: string;
  model: string;
}): Promise<string> {
  const aiClient = getGeminiClient(apiKey);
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

export function createChatService(options: ChatServiceOptions = {}) {
  const limiter = createRateLimiter(options.rateLimit);
  const getApiKey = options.getApiKey ?? (() => process.env.GEMINI_API_KEY);
  const getModel = options.getModel ?? (() => process.env.GEMINI_MODEL);
  const runGemini = options.generateReply ?? generateGeminiReply;
  const onFallbackError =
    options.onFallbackError ??
    ((detail: string) => {
      console.error('Portfolio assistant fallback:', detail);
    });

  return {
    async handleMessage({
      rawMessage,
      clientKey,
    }: {
      rawMessage: unknown;
      clientKey: string;
    }): Promise<ChatServiceResult> {
      const limit = limiter.consume(clientKey);
      if (limit.limited) {
        return {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
          body: {
            error: 'Request limit reached. Please wait a minute before asking again.',
          },
        };
      }

      const validated = validateAssistantMessage(rawMessage);
      if (!validated.ok) {
        return {
          status: 400,
          body: { error: validated.error },
        };
      }

      const apiKey = getApiKey()?.trim();
      if (!apiKey) {
        return {
          status: 200,
          body: {
            response: getLocalAssistantAnswer(validated.message),
            mode: 'local',
          },
        };
      }

      const model = getModel()?.trim() || DEFAULT_GEMINI_MODEL;
      try {
        const response = await runGemini({
          message: validated.message,
          apiKey,
          model,
        });
        return {
          status: 200,
          body: { response, mode: 'gemini' },
        };
      } catch (error) {
        onFallbackError(error instanceof Error ? error.message : String(error));
        return {
          status: 200,
          body: {
            response: getLocalAssistantAnswer(validated.message),
            mode: 'fallback',
          },
        };
      }
    },
  };
}

const defaultChatService = createChatService();

export async function processChatRequest(params: {
  rawMessage: unknown;
  clientKey: string;
}): Promise<ChatServiceResult> {
  return defaultChatService.handleMessage(params);
}

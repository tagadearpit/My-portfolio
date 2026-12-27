import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createChatService,
  extractClientKey,
  getHealthPayload,
} from './chatService.ts';

test('getHealthPayload reports status without exposing secret keys', () => {
  const configured = getHealthPayload('AIza-test-secret-value');
  assert.deepEqual(configured, {
    status: 'ok',
    service: 'portfolio-assistant',
    geminiConfigured: true,
  });
  assert.equal(JSON.stringify(configured).includes('AIza-test-secret-value'), false);

  const missing = getHealthPayload('');
  assert.deepEqual(missing, {
    status: 'ok',
    service: 'portfolio-assistant',
    geminiConfigured: false,
  });
});

test('extractClientKey handles string, array, and fallback addresses', () => {
  assert.equal(
    extractClientKey({ 'x-forwarded-for': '203.0.113.10, 10.0.0.1' }, '127.0.0.1'),
    '203.0.113.10',
  );
  assert.equal(
    extractClientKey({ 'x-forwarded-for': ['198.51.100.4, 10.0.0.2'] }, '127.0.0.1'),
    '198.51.100.4',
  );
  assert.equal(extractClientKey({}, '127.0.0.9'), '127.0.0.9');
  assert.equal(extractClientKey(undefined, undefined), 'local');
});

test('createChatService returns local mode when GEMINI_API_KEY is absent', async () => {
  const service = createChatService({
    getApiKey: () => '',
  });
  const result = await service.handleMessage({
    rawMessage: 'Tell me about Monika AI',
    clientKey: 'test-local',
  });
  assert.equal(result.status, 200);
  assert.equal('mode' in result.body && result.body.mode, 'local');
  assert.equal(
    'response' in result.body && result.body.response.includes('Monika AI'),
    true,
  );
});

test('createChatService returns gemini mode when generator succeeds', async () => {
  const service = createChatService({
    getApiKey: () => 'fake-key',
    getModel: () => 'custom-model',
    generateReply: async ({ message, model }) => `Reply(${model}): ${message}`,
  });
  const result = await service.handleMessage({
    rawMessage: 'What is Neosis?',
    clientKey: 'test-gemini',
  });
  assert.deepEqual(result, {
    status: 200,
    body: {
      response: 'Reply(custom-model): What is Neosis?',
      mode: 'gemini',
    },
  });
});

test('createChatService falls back cleanly when Gemini throws', async () => {
  let logged = '';
  const service = createChatService({
    getApiKey: () => 'fake-key',
    generateReply: async () => {
      throw new Error('upstream timeout');
    },
    onFallbackError: (msg) => {
      logged = msg;
    },
  });
  const result = await service.handleMessage({
    rawMessage: 'Tell me about CandyRobot',
    clientKey: 'test-fallback',
  });
  assert.equal(logged, 'upstream timeout');
  assert.equal(result.status, 200);
  assert.equal('mode' in result.body && result.body.mode, 'fallback');
  assert.equal(
    'response' in result.body && result.body.response.includes('CandyRobot'),
    true,
  );
});

test('createChatService rejects invalid messages with 400', async () => {
  const service = createChatService({ getApiKey: () => '' });
  const emptyResult = await service.handleMessage({
    rawMessage: '   ',
    clientKey: 'test-invalid-1',
  });
  assert.equal(emptyResult.status, 400);
  assert.equal('error' in emptyResult.body, true);

  const nonStringResult = await service.handleMessage({
    rawMessage: 42,
    clientKey: 'test-invalid-2',
  });
  assert.equal(nonStringResult.status, 400);
  assert.equal('error' in nonStringResult.body, true);
});

test('createChatService enforces rate limiting with 429 and Retry-After header', async () => {
  const service = createChatService({
    getApiKey: () => '',
    rateLimit: { windowMs: 60_000, maxRequests: 1, maxKeys: 10 },
  });
  const first = await service.handleMessage({
    rawMessage: 'Hi',
    clientKey: 'rate-user',
  });
  const second = await service.handleMessage({
    rawMessage: 'Hi again',
    clientKey: 'rate-user',
  });
  assert.equal(first.status, 200);
  assert.equal(second.status, 429);
  assert.ok(second.headers?.['Retry-After']);
  assert.equal('error' in second.body, true);
});

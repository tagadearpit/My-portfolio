import test from 'node:test';
import assert from 'node:assert/strict';
import { projects } from '../data/portfolio.ts';
import {
  countProjectsByCategory,
  filterProjects,
  getLocalAssistantAnswer,
  parseSafeUrls,
  validateAssistantMessage,
} from './portfolioLogic.ts';
import { createRateLimiter } from '../../server/assistantLogic.ts';

test('filterProjects narrows by category and returns all on "all"', () => {
  const all = filterProjects(projects, 'all');
  assert.equal(all.length, projects.length);

  const hardware = filterProjects(projects, 'hardware-iot');
  assert.equal(hardware.length, 1);
  assert.equal(hardware[0].id, 'candyrobot');

  const realtime = filterProjects(projects, 'realtime-systems');
  assert.deepEqual(
    realtime.map((p) => p.id),
    ['neosis', 'flowguard', 'urbansight'],
  );
});

test('filterProjects matches search query across title and stack', () => {
  const matches = filterProjects(projects, 'all', 'webrtc');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'neosis');

  const noMatches = filterProjects(projects, 'hardware-iot', 'spring boot');
  assert.equal(noMatches.length, 0);
});

test('countProjectsByCategory matches total project list', () => {
  const counts = countProjectsByCategory(projects);
  assert.equal(counts.all, projects.length);
  assert.equal(
    counts['ai-fullstack'] + counts['realtime-systems'] + counts['hardware-iot'],
    projects.length,
  );
});

test('validateAssistantMessage enforces non-empty and length bounds', () => {
  assert.equal(validateAssistantMessage('   ').ok, false);
  assert.equal(validateAssistantMessage(123).ok, false);
  assert.equal(validateAssistantMessage('a'.repeat(501)).ok, false);

  const valid = validateAssistantMessage('  Tell me about Neosis  ');
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.message, 'Tell me about Neosis');
  }
});

test('getLocalAssistantAnswer returns verified project URLs without inventing links', () => {
  const monika = getLocalAssistantAnswer('Tell me about Monika AI');
  assert.match(monika, /https:\/\/monika-ai-0jpf\.onrender\.com/);
  assert.match(monika, /https:\/\/github\.com\/tagadearpit\/Monika-AI/);

  const neosis = getLocalAssistantAnswer('How does Neosis work?');
  assert.match(neosis, /https:\/\/neosis-static-site\.onrender\.com/);

  const flowguard = getLocalAssistantAnswer('Explain FlowGuard saga');
  assert.match(flowguard, /https:\/\/github\.com\/tagadearpit\/Flow-guard-ForgeIV/);

  const candy = getLocalAssistantAnswer('Tell me about CandyRobot ESP32');
  assert.match(candy, /https:\/\/github\.com\/tagadearpit/);
});

test('parseSafeUrls splits plain text and https URLs cleanly', () => {
  const parts = parseSafeUrls('Live: https://monika-ai-0jpf.onrender.com.');
  assert.deepEqual(parts, [
    { type: 'text', value: 'Live: ' },
    { type: 'link', value: 'https://monika-ai-0jpf.onrender.com' },
    { type: 'text', value: '.' },
  ]);
});

test('createRateLimiter enforces maxRequests per window and resets after expiry', () => {
  const limiter = createRateLimiter({ windowMs: 1_000, maxRequests: 2, maxKeys: 10 });
  assert.equal(limiter.consume('ip1', 100).limited, false);
  assert.equal(limiter.consume('ip1', 200).limited, false);

  const blocked = limiter.consume('ip1', 300);
  assert.equal(blocked.limited, true);
  assert.equal(blocked.retryAfterSeconds, 1);

  assert.equal(limiter.consume('ip2', 300).limited, false);
  assert.equal(limiter.consume('ip1', 1_200).limited, false);
});

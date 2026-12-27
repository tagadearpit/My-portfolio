import { assistantKnowledge, type ProjectCategory, type ProjectItem } from '../data/portfolio.ts';

export const MAX_ASSISTANT_MESSAGE_LENGTH = 500;

export function filterProjects(
  items: readonly ProjectItem[],
  category: ProjectCategory,
  searchQuery = '',
): ProjectItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((project) => {
    const matchesCategory = category === 'all' || project.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      project.title,
      project.subtitle,
      project.description,
      project.categoryLabel,
      ...project.stack,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function countProjectsByCategory(
  items: readonly ProjectItem[],
): Record<ProjectCategory, number> {
  return items.reduce<Record<ProjectCategory, number>>(
    (counts, project) => {
      counts.all += 1;
      counts[project.category] += 1;
      return counts;
    },
    {
      all: 0,
      'ai-fullstack': 0,
      'realtime-systems': 0,
      'hardware-iot': 0,
    },
  );
}

export function validateAssistantMessage(
  raw: unknown,
): { ok: true; message: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Please enter a valid question.' };
  }
  const message = raw.trim();
  if (!message) {
    return { ok: false, error: 'Message cannot be empty.' };
  }
  if (message.length > MAX_ASSISTANT_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Message must contain between 1 and ${MAX_ASSISTANT_MESSAGE_LENGTH} characters.`,
    };
  }
  return { ok: true, message };
}

export function buildAssistantSystemInstruction(): string {
  return [
    'You are the portfolio assistant for Arpit Tagade.',
    'Answer strictly from the supplied verified portfolio context.',
    'Write in clean plain text (2 to 4 concise sentences). Do not use markdown bolding, asterisks, or bullet lists.',
    'Never invent employment history, client names, certifications, metrics, awards, or project links.',
    'When relevant, include the exact complete URL from the context without truncating it.',
    '',
    'VERIFIED PORTFOLIO CONTEXT:',
    assistantKnowledge,
  ].join('\n');
}

export function getLocalAssistantAnswer(message: string): string {
  const q = message.toLowerCase();

  if (q.includes('monika')) {
    return 'Monika AI is Arpit’s multimodal AI companion platform built with Node.js, Express, MongoDB, Gemini API, Firebase, and JWT. It supports persistent conversations, editable memory, image/PDF/speech inputs, revocable device sessions, reminders, quotas, and CSRF/security controls. Live: https://monika-ai-0jpf.onrender.com · Source: https://github.com/tagadearpit/Monika-AI';
  }
  if (q.includes('neosis')) {
    return 'Neosis is a secure realtime communication platform built with Java Spring Boot, React, MongoDB, GridFS, STOMP/WebSockets, WebRTC, and OAuth 2.0. It includes persistent chat, contacts, authenticated media uploads, read receipts, and browser audio/video calling. Live: https://neosis-static-site.onrender.com · Source: https://github.com/tagadearpit/Neosis';
  }
  if (
    q.includes('candy') ||
    q.includes('robot') ||
    q.includes('esp32') ||
    q.includes('hardware') ||
    q.includes('iot')
  ) {
    return 'CandyRobot is Arpit’s ESP32 and C++ embedded robotics interface combining servo movement, a 128×64 OLED display, and cloud Gemini API calls through non-blocking loops. There is no standalone public repo yet; profile source: https://github.com/tagadearpit';
  }
  if (q.includes('flowguard') || q.includes('saga') || q.includes('workflow')) {
    return 'FlowGuard is a durable human-in-the-loop workflow coordinator built with TypeScript and MongoDB. It uses Saga compensation, stable idempotency keys, retries, manager approvals, and audit trails to recover multi-system business processes. Source: https://github.com/tagadearpit/Flow-guard-ForgeIV';
  }
  if (q.includes('swasthya') || q.includes('health') || q.includes('phc')) {
    return 'SwasthyaNet is a federated resilience dashboard MVP for rural Primary Health Centres built for the Google Cloud hackathon BRICS challenge using Python/FastAPI, React, Docker, and Gemini (synthetic demo data). Live: https://swasthya-india.vercel.app · Source: https://github.com/tagadearpit/SwasthyaNet';
  }
  if (q.includes('studymind') || q.includes('forge-iv') || q.includes('tutor')) {
    return 'StudyMind (Forge-IV) is a source-grounded AI study companion built for Multimodal AI Hackathon 2026 Track D. It attaches exact page, slide, or timestamp citations and tracks per-topic mastery. Live: https://studymind-forgeiv.vercel.app · Source: https://github.com/tagadearpit/Forge-IV';
  }
  if (q.includes('payguard') || q.includes('upi') || q.includes('scam')) {
    return 'PayGuard AI is a verification studio for UPI payment requests, suspicious messages, URLs, and QR codes powered by a React/TypeScript frontend and a stateless FastAPI Gemini backend. Source: https://github.com/tagadearpit/Payguard-AI';
  }
  if (q.includes('urbansight') || q.includes('sih') || q.includes('yolo')) {
    return 'UrbanSight (SIH26124) turns public-transport buses into mobile sensing units with YOLOv8, Tesseract OCR, Node.js, PostgreSQL/PostGIS, and WebSockets. Source: https://github.com/tagadearpit/UrbanSight';
  }
  if (
    q.includes('contact') ||
    q.includes('email') ||
    q.includes('hire') ||
    q.includes('reach') ||
    q.includes('linkedin')
  ) {
    return 'You can reach Arpit at arpittagade5@gmail.com, connect on LinkedIn at https://www.linkedin.com/in/tagadearpit, or explore his repositories at https://github.com/tagadearpit.';
  }
  if (
    q.includes('education') ||
    q.includes('college') ||
    q.includes('degree') ||
    q.includes('study') ||
    q.includes('university')
  ) {
    return 'Arpit is pursuing a B.Tech in Artificial Intelligence and Data Science at Wainganga College of Engineering and Management in Nagpur, Maharashtra, with expected completion in 2029.';
  }
  if (q.includes('resume') || q.includes('cv')) {
    return 'You can view or download Arpit’s resume directly from the Resume button in the top navigation bar or the Contact section (/Arpit-Tagade-Resume.pdf).';
  }
  if (
    q.includes('stack') ||
    q.includes('skill') ||
    q.includes('tech') ||
    q.includes('language')
  ) {
    return 'Arpit works across Java, TypeScript, JavaScript, Python, C, C++, SQL, Next.js, React, Spring Boot, Node.js, Express, FastAPI, MongoDB, PostgreSQL/PostGIS, WebSockets, STOMP, WebRTC, OAuth 2.0/JWT, Gemini API, Firebase, Docker, and ESP32 hardware.';
  }

  return 'Arpit Tagade is a Full-Stack AI Engineer and hardware developer in Nagpur, India. Ask about Monika AI, Neosis, CandyRobot, FlowGuard, SwasthyaNet, StudyMind, PayGuard AI, UrbanSight, his tech stack, education, resume, or contact details.';
}

export const assistantSuggestions = [
  'Tell me about Monika AI',
  'How does Neosis handle calls?',
  'What else is on GitHub?',
  'How can I contact Arpit?',
] as const;

export function parseSafeUrls(
  text: string,
): Array<{ type: 'text'; value: string } | { type: 'link'; value: string }> {
  const urlPattern = /(https?:\/\/[^\s·,)]+)/g;
  const parts: Array<{ type: 'text'; value: string } | { type: 'link'; value: string }> = [];
  let lastIndex = 0;

  for (const match of text.matchAll(urlPattern)) {
    const start = match.index ?? 0;
    const rawUrl = match[0];
    if (start > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, start) });
    }
    const cleanUrl = rawUrl.replace(/[.;:!?]+$/, '');
    const trailing = rawUrl.slice(cleanUrl.length);
    parts.push({ type: 'link', value: cleanUrl });
    if (trailing) {
      parts.push({ type: 'text', value: trailing });
    }
    lastIndex = start + rawUrl.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }];
}

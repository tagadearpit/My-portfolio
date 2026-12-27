export type ProjectCategory =
  | 'all'
  | 'ai-fullstack'
  | 'realtime-systems'
  | 'hardware-iot';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tier: 'flagship' | 'archive';
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  description: string;
  architecture: string;
  outcome: string;
  highlights: string[];
  stack: string[];
  liveUrl: string | null;
  sourceUrl: string;
  imageUrl?: string;
  imageAlt?: string;
  repoNote?: string;
}

export interface CapabilityLayer {
  id: string;
  index: string;
  title: string;
  summary: string;
  ownership: string;
  stack: string[];
  deliverables: string[];
}

export interface StackRow {
  layer: string;
  technologies: string[];
  focus: string;
}

export interface EngineeringPrinciple {
  index: string;
  title: string;
  description: string;
}

export const identity = {
  name: 'Arpit Tagade',
  handle: 'tagadearpit',
  role: 'Full-Stack AI Engineer & Hardware Developer',
  location: 'Nagpur, Maharashtra, India',
  email: 'arpittagade5@gmail.com',
  website: 'https://www.arpittagade.xyz',
  github: 'https://github.com/tagadearpit',
  linkedin: 'https://www.linkedin.com/in/tagadearpit',
  resumeUrl: '/Arpit-Tagade-Resume.pdf',
  heroImage: '/src/assets/images/hero_engineering_monograph_1798380795815.jpg',
  heroImageAlt:
    'ESP32 microcontroller board alongside a brushed aluminum enclosure on a dark engineering workbench',
  headline: 'Software, AI, and hardware engineered as one system.',
  lead: 'I design and ship production-focused software where intelligent web interfaces, secure backends, realtime infrastructure, and ESP32 hardware operate cleanly together.',
  education: {
    degree: 'B.Tech in Artificial Intelligence and Data Science',
    institution: 'Wainganga College of Engineering and Management',
    city: 'Nagpur, Maharashtra',
    expectedGraduation: '2029',
  },
} as const;

export const navigationLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Work', href: '#work' },
  { label: 'Expertise', href: '#expertise' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
] as const;

export const verifiedMetrics = [
  { value: '03', label: 'Flagship systems' },
  { value: '04', label: 'Engineering layers' },
  { value: '2029', label: 'Expected B.Tech completion' },
] as const;

export const engineeringFlow = ['INTERFACE', 'API', 'REALTIME', 'DEVICE'] as const;

export const categoryFilters: Array<{ id: ProjectCategory; label: string }> = [
  { id: 'all', label: 'All Work' },
  { id: 'ai-fullstack', label: 'AI & Full-Stack' },
  { id: 'realtime-systems', label: 'Realtime & Systems' },
  { id: 'hardware-iot', label: 'Hardware & IoT' },
];

export const projects: ProjectItem[] = [
  {
    id: 'monika-ai',
    index: '01',
    title: 'Monika AI',
    subtitle: 'Multimodal AI companion platform',
    tier: 'flagship',
    category: 'ai-fullstack',
    categoryLabel: 'AI & Full-Stack',
    year: '2026',
    description:
      'A production-oriented AI companion with persistent conversations, editable memory, multimodal inputs, device sessions, reminders, quotas, and administrator tooling.',
    architecture:
      'Node.js and Express coordinate authentication, MongoDB-backed conversation state, Firebase services, and a dual-path Gemini workflow separating immediate replies from asynchronous memory updates. Recent v3 updates introduced branded OTP and sign-in alert emails, CSRF cookie clearing on logout, and strict token validation.',
    outcome:
      'Engineered as an operable multi-user product rather than a single prompt screen, with revocable device sessions, rate limits, sensitive memory filtering, health probes, and deployment configuration.',
    highlights: [
      'Persistent conversations with editable, filterable memory',
      'Multimodal text, image, PDF, and speech interaction',
      'Revocable device sessions, quotas, and CSRF/JWT hardening',
    ],
    stack: ['Node.js', 'Express', 'MongoDB', 'Gemini API', 'Firebase', 'JWT'],
    liveUrl: 'https://monika-ai-0jpf.onrender.com',
    sourceUrl: 'https://github.com/tagadearpit/Monika-AI',
    imageUrl: '/src/assets/images/project_monika_ai_1798380796159.jpg',
    imageAlt:
      'Layered smoked-glass and graphite plates illuminated by warm amber light representing persistent AI memory architecture',
  },
  {
    id: 'neosis',
    index: '02',
    title: 'Neosis',
    subtitle: 'Secure realtime communication platform',
    tier: 'flagship',
    category: 'realtime-systems',
    categoryLabel: 'Realtime & Systems',
    year: '2026',
    description:
      'A full-stack messaging platform featuring contacts, persistent conversations, authenticated media sharing, read receipts, server-backed preferences, and browser audio/video calls.',
    architecture:
      'Java Spring Boot owns security, REST operations, MongoDB persistence, GridFS binary storage, and STOMP WebSocket messaging. WebRTC handles peer-to-peer media while WebSocket signaling coordinates call lifecycle state.',
    outcome:
      'Realtime text and signaling stay on WebSockets while binary uploads remain on bounded authenticated HTTP endpoints, preventing transport coupling and buffer pressure.',
    highlights: [
      'STOMP over WebSockets for instant messaging and receipts',
      'WebRTC peer-to-peer audio and video calling',
      'OAuth 2.0 login, CSRF protection, and GridFS media storage',
    ],
    stack: ['Java', 'Spring Boot', 'React', 'WebRTC', 'STOMP', 'MongoDB'],
    liveUrl: 'https://neosis-static-site.onrender.com',
    sourceUrl: 'https://github.com/tagadearpit/Neosis',
    imageUrl: '/src/assets/images/project_neosis_realtime_1798380795218.jpg',
    imageAlt:
      'Symmetrical matte black braided cables and precision milled optical connectors on dark charcoal slate',
  },
  {
    id: 'candyrobot',
    index: '03',
    title: 'CandyRobot',
    subtitle: 'AI-connected embedded robotic interface',
    tier: 'flagship',
    category: 'hardware-iot',
    categoryLabel: 'Hardware & IoT',
    year: '2026',
    description:
      'An ESP32-based physical interface coordinating servo movement, a 128×64 OLED display, network communication, and Gemini-powered interaction.',
    architecture:
      'Non-blocking embedded C++ loops reconcile deterministic actuator and display timing against slower, failure-prone external cloud AI requests under real memory, voltage, and thermal constraints.',
    outcome:
      'Demonstrates reliable boundaries between probabilistic cloud AI services and constrained physical hardware that must stay responsive, observable, and safe.',
    highlights: [
      'Non-blocking ESP32 firmware with asynchronous device states',
      'Synchronized servo actuation and 128×64 OLED interface',
      'Fault-tolerant cloud Gemini API integration',
    ],
    stack: ['ESP32', 'C++', 'Arduino', 'Servo Control', 'OLED', 'Gemini API'],
    liveUrl: null,
    sourceUrl: 'https://github.com/tagadearpit',
    imageUrl: '/src/assets/images/project_candyrobot_esp32_1798380793905.jpg',
    imageAlt:
      'Compact matte black robotic prototype with miniature servo actuator arm, dark glass OLED bezel, and copper PCB traces',
    repoNote: 'No standalone public repository; source links to GitHub profile.',
  },
  {
    id: 'flowguard',
    index: '04',
    title: 'FlowGuard',
    subtitle: 'Durable human-in-the-loop workflow coordinator',
    tier: 'archive',
    category: 'realtime-systems',
    categoryLabel: 'Realtime & Systems',
    year: '2026',
    description:
      'Coordinates purchase requests across CRM, inventory, payment, invoice, and notification services while pausing safely for manager approval.',
    architecture:
      'MongoDB-backed state machine records every transition with stable idempotency keys, bounded retries, Saga compensation rollbacks, and full audit history.',
    outcome:
      'Prevents partial-failure drift in multi-system business workflows by making approvals, rejections, and retries deterministic and recoverable.',
    highlights: [
      'Saga compensation for rejected or failing workflows',
      'Stable idempotency keys and retry coordination',
      'Immutable audit trail across service transitions',
    ],
    stack: ['TypeScript', 'MongoDB', 'Saga Pattern', 'Idempotency'],
    liveUrl: null,
    sourceUrl: 'https://github.com/tagadearpit/Flow-guard-ForgeIV',
  },
  {
    id: 'swasthyanet',
    index: '05',
    title: 'SwasthyaNet',
    subtitle: 'Federated health resilience dashboard',
    tier: 'archive',
    category: 'ai-fullstack',
    categoryLabel: 'AI & Full-Stack',
    year: '2026',
    description:
      'Hackathon MVP improving visibility into medicine availability, bed occupancy, and staff attendance across a simulated Primary Health Centre (PHC) network in India.',
    architecture:
      'FastAPI backend with Vite/React dashboard converts local synthetic telemetry into explainable stockout forecasts and cross-district redistribution proposals powered by Google Gemini.',
    outcome:
      'Built for the Google Cloud hackathon BRICS challenge without shipping raw local records to a central aggregator. Explicitly labeled as synthetic demonstration data.',
    highlights: [
      'Explainable stockout forecasts and district briefings',
      'Multilingual redistribution reasoning via Gemini',
      'Docker Compose setup with FastAPI and React',
    ],
    stack: ['Python', 'FastAPI', 'React', 'Gemini API', 'Docker'],
    liveUrl: 'https://swasthya-india.vercel.app',
    sourceUrl: 'https://github.com/tagadearpit/SwasthyaNet',
  },
  {
    id: 'studymind',
    index: '06',
    title: 'StudyMind',
    subtitle: 'Source-grounded AI study companion',
    tier: 'archive',
    category: 'ai-fullstack',
    categoryLabel: 'AI & Full-Stack',
    year: '2026',
    description:
      'Adaptive tutoring companion built for Multimodal AI Hackathon 2026 (Track D) that grounds explanations in uploaded textbooks, slides, and lecture material.',
    architecture:
      'Separates cited syllabus-backed answers (with exact page, slide, or timestamp references) from clearly labeled general-knowledge answers, driving a per-topic mastery model.',
    outcome:
      'Reduces hallucinated study guidance by making evidence boundaries explicit before recommending what to review next.',
    highlights: [
      'Source citations mapped to exact page, slide, or timestamp',
      'Clear separation between grounded and general-knowledge replies',
      'Per-topic adaptive mastery tracking',
    ],
    stack: ['TypeScript', 'React', 'Multimodal AI', 'Adaptive Learning'],
    liveUrl: 'https://studymind-forgeiv.vercel.app',
    sourceUrl: 'https://github.com/tagadearpit/Forge-IV',
  },
  {
    id: 'payguard-ai',
    index: '07',
    title: 'PayGuard AI',
    subtitle: 'UPI payment and scam verification studio',
    tier: 'archive',
    category: 'ai-fullstack',
    categoryLabel: 'AI & Full-Stack',
    year: '2026',
    description:
      'Verification workspace for inspecting UPI payment requests, suspicious SMS/WhatsApp messages, URLs, and QR codes before authorizing a transaction.',
    architecture:
      'React and TypeScript frontend paired with an independent, stateless FastAPI service calling Gemini for image, text, and URL risk analysis with protected auth gating.',
    outcome:
      'Presents plain-English threat breakdowns and recommended actions across four verification modes including live camera frame capture.',
    highlights: [
      'QR image, SMS/WhatsApp text, URL, and camera verification modes',
      'Risk breakdown cards with plain-English explanations',
      'Protected studio routes with stateless FastAPI Gemini backend',
    ],
    stack: ['TypeScript', 'React', 'FastAPI', 'Gemini API', 'Tailwind CSS'],
    liveUrl: null,
    sourceUrl: 'https://github.com/tagadearpit/Payguard-AI',
  },
  {
    id: 'urbansight',
    index: '08',
    title: 'UrbanSight',
    subtitle: 'Mobile urban sensing platform (SIH26124)',
    tier: 'archive',
    category: 'realtime-systems',
    categoryLabel: 'Realtime & Systems',
    year: '2026',
    description:
      'Turns public-transport buses into mobile sensing units to present geotagged road, traffic, incident, and maintenance intelligence to municipal teams.',
    architecture:
      'Edge simulator or Python AI adapters (YOLOv8 vehicle detection and Tesseract OCR) stream events through a Node API into PostgreSQL/PostGIS, broadcasting live updates over WebSockets.',
    outcome:
      'Maintains a migration-first spatial database as the single source of truth while cleanly separating simulated telemetry from real inference pipelines.',
    highlights: [
      'YOLOv8 dashcam detection and local Tesseract OCR scripts',
      'PostgreSQL/PostGIS spatial persistence with WebSocket updates',
      'REST hydration plus deterministic simulation mode labeling',
    ],
    stack: ['Python', 'Node.js', 'PostgreSQL', 'PostGIS', 'WebSockets', 'YOLOv8'],
    liveUrl: null,
    sourceUrl: 'https://github.com/tagadearpit/UrbanSight',
  },
];

export const capabilityLayers: CapabilityLayer[] = [
  {
    id: 'interfaces',
    index: '01',
    title: 'Product Interfaces',
    summary:
      'Responsive web applications built with clear visual hierarchy, predictable state management, accessible keyboard flows, and restrained motion.',
    ownership: 'Client Experience',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    deliverables: [
      'Accessible multi-view apps with reduced-motion support',
      'Optimistic & recoverable async UI states',
      'Performance-conscious component architecture',
    ],
  },
  {
    id: 'backend',
    index: '02',
    title: 'Backend Platforms',
    summary:
      'Secure REST APIs, long-lived session lifecycles, workflow durability, input validation, rate limits, and deployment hygiene for real operating conditions.',
    ownership: 'API & Security',
    stack: ['Java', 'Spring Boot', 'Spring Security', 'Node.js', 'Express', 'OAuth 2.0 / JWT'],
    deliverables: [
      'Auth, CSRF, session revocation, and abuse controls',
      'Idempotent workflows with Saga rollback and audit trails',
      'Health probes, structured validation, and Dockerized deployment',
    ],
  },
  {
    id: 'realtime',
    index: '03',
    title: 'Realtime Systems',
    summary:
      'Low-latency messaging, spatial telemetry, and peer-to-peer calling pipelines separating event signaling from bounded binary media transport.',
    ownership: 'Transport & Data',
    stack: ['WebSockets', 'STOMP', 'WebRTC', 'MongoDB', 'GridFS', 'PostgreSQL / PostGIS'],
    deliverables: [
      'Persistent chat, presence, and read-receipt synchronization',
      'WebRTC signaling lifecycle for browser audio and video calls',
      'Bounded HTTP uploads decoupled from socket buffers',
    ],
  },
  {
    id: 'ai-hardware',
    index: '04',
    title: 'AI & Embedded Hardware',
    summary:
      'Cloud intelligence grounded in persistent memory and translated into deterministic device control under memory, timing, voltage, and thermal limits.',
    ownership: 'Cloud to Edge',
    stack: ['Gemini API', 'FastAPI', 'ESP32', 'Arduino', 'Embedded C++', 'OLED & Servos'],
    deliverables: [
      'Dual-path AI workflows separating fast replies from memory updates',
      'Source-grounded multimodal retrieval and risk analysis',
      'Non-blocking ESP32 loops coordinating sensors, servos, and network calls',
    ],
  },
];

export const stackMatrix: StackRow[] = [
  {
    layer: 'Frontend',
    technologies: ['Next.js', 'React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Framer Motion'],
    focus: 'Accessible product interfaces, motion systems & responsive layouts',
  },
  {
    layer: 'Backend',
    technologies: ['Java', 'Spring Boot', 'Spring Security', 'Node.js', 'Express', 'REST APIs'],
    focus: 'Secure APIs, OAuth 2.0/JWT sessions, validation & workflow durability',
  },
  {
    layer: 'Databases',
    technologies: ['MongoDB', 'MySQL', 'PostgreSQL', 'Oracle', 'GridFS', 'SQL'],
    focus: 'Document state, relational integrity & bounded binary media storage',
  },
  {
    layer: 'Realtime & AI',
    technologies: ['WebSockets', 'STOMP', 'WebRTC', 'Gemini API', 'Firebase', 'OAuth 2.0 / JWT'],
    focus: 'Low-latency transport, calling pipelines & persistent AI memory',
  },
  {
    layer: 'Hardware',
    technologies: ['ESP32', 'Arduino', 'Embedded C/C++', 'Servo Systems', '128×64 OLED', 'Sensors'],
    focus: 'Non-blocking firmware connecting cloud intelligence to physical devices',
  },
];

export const engineeringPrinciples: EngineeringPrinciple[] = [
  {
    index: '01',
    title: 'Security is part of the design',
    description:
      'Identity, authorization, session revocation, validation, CORS/CSRF boundaries, and abuse controls are planned in the request flow—not bolted onto finished screens.',
  },
  {
    index: '02',
    title: 'Boundaries before features',
    description:
      'Separating client state, REST endpoints, realtime signaling, binary media, persistence, AI orchestration, and embedded firmware keeps systems maintainable as scope grows.',
  },
  {
    index: '03',
    title: 'Operate what you ship',
    description:
      'Health checks, deterministic fallbacks, retries, idempotency, rate limits, and deployment configuration are treated as core product engineering—not afterthoughts.',
  },
];

export const assistantKnowledge = `Arpit Tagade is a Full-Stack AI Engineer and hardware developer based in Nagpur, Maharashtra, India. He is pursuing a B.Tech in Artificial Intelligence and Data Science at Wainganga College of Engineering and Management, Nagpur (expected completion: 2029). He has 73 public GitHub repositories at https://github.com/tagadearpit.

Core Stack: Java, TypeScript, JavaScript, Python, C, C++, SQL, Next.js, React, Tailwind CSS, Spring Boot, Spring Security, Node.js, Express, FastAPI, MongoDB, PostgreSQL/PostGIS, GridFS, WebSockets, STOMP, WebRTC, OAuth 2.0, JWT, CSRF controls, Gemini API, Firebase, Docker, Vercel, Render, ESP32, Arduino, Embedded C++, Servo Control, and 128×64 OLED displays.

Flagship Projects:
1. Monika AI (https://github.com/tagadearpit/Monika-AI | Live: https://monika-ai-0jpf.onrender.com): Multimodal AI companion platform built with Node.js, Express, MongoDB, Gemini API, Firebase, and JWT. Features persistent conversations, editable memory with sensitive content filtering, image/PDF/speech input, revocable device sessions, reminders, quotas, branded OTP/alert emails, and CSRF protection.
2. Neosis (https://github.com/tagadearpit/Neosis | Live: https://neosis-static-site.onrender.com): Secure realtime communication platform built with Java Spring Boot, React, MongoDB, GridFS, STOMP/WebSockets, WebRTC, and OAuth 2.0. Supports persistent chat, contact management, authenticated media sharing, read receipts, and peer-to-peer audio/video calling.
3. CandyRobot (Source profile: https://github.com/tagadearpit — no standalone public repo): ESP32 and C++ embedded robotics interface coordinating servo movement, a 128×64 OLED display, and fault-tolerant Gemini API calls via non-blocking loops.

Additional Documented Projects:
4. FlowGuard (https://github.com/tagadearpit/Flow-guard-ForgeIV): Durable human-in-the-loop workflow coordinator using TypeScript, MongoDB state, Saga compensation, idempotency keys, retries, approvals, and audit trails.
5. SwasthyaNet (https://github.com/tagadearpit/SwasthyaNet | Live: https://swasthya-india.vercel.app): Federated resilience dashboard MVP for rural Primary Health Centres built for the Google Cloud hackathon BRICS challenge with Python/FastAPI, React, Docker, and Gemini (synthetic demo data).
6. StudyMind / Forge-IV (https://github.com/tagadearpit/Forge-IV | Live: https://studymind-forgeiv.vercel.app): Source-grounded AI study companion built for Multimodal AI Hackathon 2026 Track D with exact page/slide/timestamp citations and adaptive per-topic mastery.
7. PayGuard AI (https://github.com/tagadearpit/Payguard-AI): UPI payment, SMS/WhatsApp, URL, and QR verification studio using React, TypeScript, and a stateless FastAPI Gemini backend.
8. UrbanSight (https://github.com/tagadearpit/UrbanSight): SIH26124 mobile urban sensing dashboard using Python (YOLOv8, Tesseract OCR), Node.js, PostgreSQL/PostGIS, and WebSockets.

Contact: Email arpittagade5@gmail.com | GitHub https://github.com/tagadearpit | LinkedIn https://www.linkedin.com/in/tagadearpit | Live Portfolio https://www.arpittagade.xyz | Resume available via the Resume download button (/Arpit-Tagade-Resume.pdf).`;

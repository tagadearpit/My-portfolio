# Arpit Tagade — Systems in Motion

An immersive, interactive 3D engineering portfolio built to showcase work across full-stack development, artificial intelligence, real-time systems, and embedded hardware.

The experience is designed as a connected digital engineering facility rather than a conventional portfolio page. Visitors can move between spatial zones, inspect interactive 3D hotspots, explore project environments, browse the project archive, and contact Arpit.

**Live portfolio:** https://tagadearpit.vercel.app  
**GitHub:** https://github.com/tagadearpit  
**LinkedIn:** https://www.linkedin.com/in/tagadearpit

---

## Experience

The portfolio contains one persistent Three.js engineering environment with six connected areas and an overview mode:

| Area | Purpose |
| --- | --- |
| Entry Core | Introduction, identity, and engineering philosophy |
| Monika AI Lab | AI companion architecture, memory, and multimodal workflows |
| Neosis Network | Secure real-time messaging and communication infrastructure |
| CandyRobot Hardware Lab | ESP32, servo, OLED, and cloud-connected hardware concepts |
| System Architecture | Frontend, backend, real-time, AI, and hardware engineering layers |
| Contact Terminal | Contact details and professional links |

### Interaction and accessibility

- Shared Three.js renderer and connected 3D scene.
- Raycast-based zone and hotspot interaction.
- Camera transitions between engineering areas.
- Pointer and touch-oriented navigation controls.
- Spatial navigation dock and contextual information panels.
- Keyboard navigation using the left and right arrow keys.
- Press **H** to toggle the heads-up display.
- Reduced-motion handling and non-WebGL fallback visuals.
- Semantic, screen-reader-accessible portfolio content alongside the visual experience.

## Featured projects

### Monika AI
A multimodal AI companion platform with persistent conversations, editable memory, device sessions, reminders, quotas, and administrative tooling.

- **Stack:** Node.js, Express, MongoDB, Gemini API, Firebase, JWT.
- **Source:** https://github.com/tagadearpit/Monika-AI
- **Live:** https://monika-ai-0jpf.onrender.com

### Neosis
A secure real-time communication platform with messaging, authenticated media sharing, read receipts, and browser audio/video calls.

- **Stack:** Java, Spring Boot, React, WebRTC, STOMP, MongoDB.
- **Source:** https://github.com/tagadearpit/Neosis
- **Live:** https://neosis-static-site.onrender.com

### CandyRobot
An ESP32-based physical interface combining servo movement, a 128×64 OLED display, network communication, and Gemini-powered interaction.

- **Stack:** ESP32, C++, Arduino, servo control, OLED, Gemini API.
- **Source:** The project currently links to the GitHub profile because a standalone public repository is not listed in the portfolio data.

Additional work is available in the in-app project archive. Project descriptions, links, skills, and portfolio identity content are maintained in `src/data/portfolio.ts`.

---

## Technology stack

### Frontend and experience

- React 19
- TypeScript
- Vite 8
- Three.js
- Framer Motion
- Tailwind CSS 4
- Lucide React

### Backend and AI assistant

- Node.js
- Express 4
- Google Gen AI SDK
- Gemini API
- Local response fallback when a Gemini API key is not configured or the Gemini request fails

### Quality and testing

- TypeScript type-check command
- Node test runner through `tsx`
- Unit tests for portfolio logic and 3D scene/universe mathematics

---

## Run locally

### Prerequisites

- Node.js **22.18+** (or Node.js 24+) is recommended. This satisfies the Vite 8 requirement and supports the TypeScript entry point used by the included production start script.
- [Bun](https://bun.sh/) is recommended because this repository includes `bun.lock`.

### 1. Clone the repository

```bash
git clone https://github.com/tagadearpit/My-portfolio.git
cd My-portfolio
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a local `.env` file in the project root. You can start from `.env.example`:

```bash
cp .env.example .env
```

Set the Gemini key in `.env`:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

Optional settings:

```dotenv
GEMINI_MODEL=gemini-helium
PORT=3000
```

`GEMINI_MODEL` defaults to `gemini-helium` in the current server implementation. `PORT` defaults to `3000`.

**Never commit `.env` or expose your Gemini API key in frontend code.** The repository's `.gitignore` excludes environment files while allowing `.env.example` to be committed.

The assistant can return local portfolio answers when `GEMINI_API_KEY` is not configured. Gemini-powered responses require a valid server-side key.

### 4. Start the development server

```bash
bun run dev
```

The development command starts the Express server with Vite middleware. Open:

```text
http://localhost:3000
```

---

## Available scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Starts the Express server with Vite development middleware |
| `bun run build` | Builds the frontend into `dist/` using Vite |
| `bun run start` | Starts the Express server in production mode and serves `dist/` |
| `bun run preview` | Runs Vite's local preview server for the built frontend |
| `bun run lint` | Runs the TypeScript compiler with `--noEmit` (type-check; this is not an ESLint run) |
| `bun run test` | Runs the portfolio logic and 3D math test suites |
| `bun run clean` | Removes the generated `dist/` directory and `server.js`, if present |

To build and run the Express application locally in production mode:

```bash
bun run build
NODE_ENV=production bun run start
```

The production Express server serves the generated `dist/` frontend and provides the assistant API routes.

---

## API routes

The Express server in `server.ts` currently provides:

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Returns a basic health status response |
| `POST` | `/api/chat` | Validates a message and returns a Gemini response or local fallback answer |

The chat endpoint applies request validation and an in-memory rate limit of 12 requests per client key per minute. Gemini credentials are read on the server through `GEMINI_API_KEY`.

---

## Deploying to Vercel

The frontend is built with Vite. The frontend build settings are:

| Vercel setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Root Directory | `./` (repository root) |
| Install Command | Automatic detection (`bun install`) |
| Build Command | `bun run build` |
| Output Directory | `dist` |

Set the Node.js version to **22.18+** (or 24+) for compatibility with the included production server entry point.

### Important: the Express API is separate from the Vite static build

`bun run build` runs `vite build` and generates the frontend in `dist/`. It does **not**, by itself, deploy or run `server.ts` as a Vercel backend.

The portfolio assistant sends requests to the same-origin `/api/chat` endpoint. For the assistant to work in a Vercel deployment, the Express API must also be deployed through a Vercel-compatible server/function setup, or the API routes must be adapted into Vercel Functions. If the Express API is hosted separately, update the frontend API URL or configure a suitable rewrite/proxy.

Do not assume that adding `GEMINI_API_KEY` to Vercel alone makes `/api/chat` available. Add the key as a Vercel environment variable only after the serverless/backend route is configured. Keep it server-side and do not prefix it with `VITE_`.

For a single-process Node.js deployment (for example, a Node host or container), build the frontend and run the included Express server with `NODE_ENV=production`. That server serves `dist/` and the API routes together.

---

## Project structure

```text
.
├── public/
│   ├── Arpit-Tagade-Resume.pdf
│   ├── favicon.svg
│   ├── manifest.webmanifest
│   ├── og-card.svg
│   ├── robots.txt
│   └── sitemap.xml
├── server/
│   └── assistantLogic.ts
├── src/
│   ├── assets/images/       # Portfolio and project imagery
│   ├── components/          # UI, spatial navigation, panels, assistant
│   ├── data/
│   │   └── portfolio.ts     # Portfolio identity, projects, skills, links
│   ├── three/               # Three.js universe, zones, scenes and utilities
│   ├── utils/               # Portfolio logic and tests
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── index.html
├── package.json
├── server.ts                # Express server and API routes
├── tsconfig.json
├── vite.config.ts
└── bun.lock
```

---

## Customization

- **Personal details, projects, technology stack, and social links:** update `src/data/portfolio.ts`.
- **3D zone layout and hotspot metadata:** update `src/three/universeMath.ts` and `src/three/universeZones.ts`.
- **3D scene construction and interactions:** update the relevant modules in `src/three/` and the shared stage components in `src/components/`.
- **Visual theme and responsive styling:** update `src/index.css` and the relevant components.
- **AI assistant behavior:** review `src/utils/portfolioLogic.ts`, `server/assistantLogic.ts`, and `server.ts`.

Keep secrets in server-side environment variables. Do not place API keys in `src/`, `public/`, or any variable exposed to the browser.

---

## License

This repository is a personal portfolio project. Unless a separate license file is added, all rights to the original portfolio content, branding, and project assets are reserved by the author. Contact the author before reusing personal content or assets.

---

**Built by Arpit Tagade**  
Full-Stack AI Engineer & Hardware Developer  
Nagpur, Maharashtra, India

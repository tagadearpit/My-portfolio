import { useState } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectVisualProps {
  project: ProjectItem;
  aspectClass?: string;
}

function SchematicArtwork({ id }: { id: string }) {
  switch (id) {
    case 'flowguard':
      return (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full text-[#2e3440]"
          fill="none"
          aria-hidden="true"
        >
          <rect x="20" y="42" width="54" height="36" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <rect x="102" y="20" width="54" height="36" rx="4" stroke="#2dd4bf" strokeWidth="1.2" strokeOpacity="0.85" />
          <rect x="102" y="64" width="54" height="36" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <rect x="184" y="42" width="54" height="36" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <rect x="256" y="42" width="44" height="36" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <path d="M74 60H88V38H102M88 60V82H102M156 38H170V60H184M156 82H170V60M238 60H256" stroke="currentColor" strokeWidth="1.2" />
          <path d="M129 56V64" stroke="#2dd4bf" strokeWidth="1.2" strokeDasharray="3 3" />
          <text x="47" y="64" fill="#767e8c" fontSize="9" textAnchor="middle" fontFamily="monospace">CRM</text>
          <text x="129" y="42" fill="#f3f4f6" fontSize="8" textAnchor="middle" fontFamily="monospace">APPROVE</text>
          <text x="129" y="86" fill="#767e8c" fontSize="8" textAnchor="middle" fontFamily="monospace">SAGA</text>
          <text x="211" y="64" fill="#767e8c" fontSize="9" textAnchor="middle" fontFamily="monospace">PAY</text>
          <text x="278" y="64" fill="#767e8c" fontSize="9" textAnchor="middle" fontFamily="monospace">AUDIT</text>
        </svg>
      );
    case 'swasthyanet':
      return (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full text-[#2e3440]"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="160" cy="60" r="22" stroke="#2dd4bf" strokeWidth="1.2" strokeOpacity="0.85" />
          <circle cx="68" cy="36" r="14" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="68" cy="84" r="14" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="252" cy="36" r="14" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="252" cy="84" r="14" stroke="currentColor" strokeWidth="1.2" />
          <path d="M81 41L139 54M81 79L139 66M239 41L181 54M239 79L181 66" stroke="currentColor" strokeWidth="1.2" />
          <text x="160" y="63" fill="#f3f4f6" fontSize="8" textAnchor="middle" fontFamily="monospace">FED</text>
          <text x="68" y="39" fill="#767e8c" fontSize="7" textAnchor="middle" fontFamily="monospace">PHC-1</text>
          <text x="68" y="87" fill="#767e8c" fontSize="7" textAnchor="middle" fontFamily="monospace">PHC-2</text>
          <text x="252" y="39" fill="#767e8c" fontSize="7" textAnchor="middle" fontFamily="monospace">PHC-3</text>
          <text x="252" y="87" fill="#767e8c" fontSize="7" textAnchor="middle" fontFamily="monospace">PHC-4</text>
        </svg>
      );
    case 'studymind':
      return (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full text-[#2e3440]"
          fill="none"
          aria-hidden="true"
        >
          <rect x="28" y="24" width="90" height="72" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <line x1="42" y1="42" x2="104" y2="42" stroke="currentColor" strokeWidth="1.2" />
          <line x1="42" y1="56" x2="94" y2="56" stroke="#2dd4bf" strokeWidth="1.4" strokeOpacity="0.85" />
          <line x1="42" y1="70" x2="100" y2="70" stroke="currentColor" strokeWidth="1.2" />
          <path d="M118 56H188" stroke="#2dd4bf" strokeWidth="1.2" strokeDasharray="3 3" />
          <rect x="188" y="24" width="104" height="72" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <text x="240" y="54" fill="#f3f4f6" fontSize="9" textAnchor="middle" fontFamily="monospace">p.14 · 08:22</text>
          <rect x="206" y="66" width="68" height="6" rx="3" fill="#1f232b" />
          <rect x="206" y="66" width="46" height="6" rx="3" fill="#2dd4bf" fillOpacity="0.85" />
        </svg>
      );
    case 'payguard-ai':
      return (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full text-[#2e3440]"
          fill="none"
          aria-hidden="true"
        >
          <rect x="44" y="26" width="68" height="68" rx="4" stroke="currentColor" strokeWidth="1.2" />
          <rect x="56" y="38" width="18" height="18" stroke="#2dd4bf" strokeWidth="1.2" strokeOpacity="0.85" />
          <rect x="82" y="38" width="18" height="18" stroke="currentColor" strokeWidth="1.2" />
          <rect x="56" y="64" width="18" height="18" stroke="currentColor" strokeWidth="1.2" />
          <rect x="82" y="64" width="18" height="18" fill="#1f232b" />
          <path d="M112 60H174" stroke="currentColor" strokeWidth="1.2" />
          <path d="M196 34L236 22L276 34V62C276 80 258 92 236 98C214 92 196 80 196 62V34Z" stroke="#2dd4bf" strokeWidth="1.2" strokeOpacity="0.85" />
          <path d="M222 60L232 70L252 48" stroke="#f3f4f6" strokeWidth="1.5" />
        </svg>
      );
    default:
      return (
        <svg
          viewBox="0 0 320 120"
          className="h-full w-full text-[#2e3440]"
          fill="none"
          aria-hidden="true"
        >
          <path d="M24 90L88 68L152 76L216 42L296 30" stroke="currentColor" strokeWidth="1.2" />
          <path d="M24 102H296" stroke="#1f232b" strokeWidth="1" />
          <circle cx="88" cy="68" r="5" fill="#0f1115" stroke="#2dd4bf" strokeWidth="1.4" />
          <circle cx="152" cy="76" r="5" fill="#0f1115" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="216" cy="42" r="5" fill="#0f1115" stroke="#2dd4bf" strokeWidth="1.4" />
          <rect x="74" y="34" width="28" height="18" rx="2" stroke="#2dd4bf" strokeWidth="1" strokeOpacity="0.65" />
          <rect x="202" y="14" width="28" height="16" rx="2" stroke="#2dd4bf" strokeWidth="1" strokeOpacity="0.65" />
        </svg>
      );
  }
}

export function ProjectVisual({
  project,
  aspectClass = 'aspect-[4/3]',
}: ProjectVisualProps) {
  const [failed, setFailed] = useState(false);

  if (project.imageUrl && !failed) {
    return (
      <div className={`relative w-full overflow-hidden bg-[#0a0b0e] ${aspectClass}`}>
        <img
          src={project.imageUrl}
          alt={project.imageAlt || project.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0f1115]/75 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full items-center justify-center overflow-hidden bg-[#0b0d11] px-4 py-6 ${aspectClass}`}
    >
      <SchematicArtwork id={project.id} />
    </div>
  );
}

export function FallbackVisual({ variant }: { variant: 'hero' | 'monika-ai' | 'neosis' | 'candyrobot' | 'layers' }) {
  if (variant === 'hero') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#05070a]">
        <svg viewBox="0 0 360 360" className="h-72 w-72 text-[#2dd4bf]" fill="none" aria-hidden="true">
          <circle cx="180" cy="180" r="132" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
          <ellipse cx="180" cy="180" rx="110" ry="52" transform="rotate(-24 180 180)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" />
          <ellipse cx="180" cy="180" rx="110" ry="52" transform="rotate(34 180 180)" stroke="#22d3ee" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="180" cy="180" r="46" stroke="currentColor" strokeWidth="1.5" fill="#2dd4bf" fillOpacity="0.08" />
          <polygon points="180,144 211,162 211,198 180,216 149,198 149,162" stroke="#f2f5f8" strokeOpacity="0.65" strokeWidth="1.2" />
          <circle cx="80" cy="144" r="7" fill="#22d3ee" />
          <circle cx="282" cy="212" r="7" fill="#2dd4bf" />
          <circle cx="180" cy="48" r="7" fill="#8b5cf6" />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#090d13] p-6">
      <svg viewBox="0 0 320 180" className="h-full max-h-44 w-full text-[#2dd4bf]" fill="none" aria-hidden="true">
        <rect x="30" y="30" width="260" height="120" rx="10" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="160" cy="90" r="32" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="84" cy="90" r="14" stroke="#22d3ee" strokeOpacity="0.5" strokeWidth="1.2" />
        <circle cx="236" cy="90" r="14" stroke="#8b5cf6" strokeOpacity="0.5" strokeWidth="1.2" />
        <path d="M98 90H128M192 90H222" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 4" />
      </svg>
    </div>
  );
}

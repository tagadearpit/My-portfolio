import { useState } from 'react';
import { ArrowUpRight, Compass, Layers, Menu, User, X } from 'lucide-react';
import { identity } from '../data/portfolio';
import { UNIVERSE_ZONES, type UniverseZoneId } from '../three/universeMath';

interface UniverseHeaderProps {
  activeZone: UniverseZoneId;
  onSelectZone: (zoneId: UniverseZoneId) => void;
  onOpenArchive: () => void;
  onOpenAbout: () => void;
}

export function UniverseHeader({
  activeZone,
  onSelectZone,
  onOpenArchive,
  onOpenAbout,
}: UniverseHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const spec = UNIVERSE_ZONES[activeZone];

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-[#1a222e]/70 bg-[#05070a]/88">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Identity & Active Spatial Zone Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => onSelectZone('entry')}
              aria-label="Arpit Tagade — Return to Entry Core"
              className="flex items-center gap-2.5 shrink-0 text-[#f2f5f8] transition-colors hover:text-[#2dd4bf]"
            >
              <span className="font-mono-tabular flex h-7 w-7 items-center justify-center rounded border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 text-[11px] font-semibold text-[#2dd4bf]">
                AT
              </span>
              <span className="font-display text-sm font-semibold tracking-tight sm:text-base">
                {identity.name}
              </span>
            </button>

            <span aria-hidden="true" className="hidden text-[#2c3a4f] sm:inline">
              /
            </span>
            <span className="hidden truncate font-mono-tabular text-xs text-[#9aa6b5] sm:inline">
              <span className="text-[#2dd4bf]">{spec.code}</span> {spec.title}
            </span>
          </div>

          {/* Compact Utility Actions (never cluttering center 3D scene) */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden items-center gap-1 md:flex">
              <button
                type="button"
                onClick={() => onSelectZone('overview')}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
                  activeZone === 'overview'
                    ? 'bg-[#2dd4bf]/15 text-[#2dd4bf]'
                    : 'text-[#9aa6b5] hover:bg-[#0e1520] hover:text-[#f2f5f8]'
                }`}
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Overview</span>
              </button>
              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#9aa6b5] transition-colors hover:bg-[#0e1520] hover:text-[#f2f5f8]"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Archive</span>
              </button>
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-[#9aa6b5] transition-colors hover:bg-[#0e1520] hover:text-[#f2f5f8]"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>About</span>
              </button>
            </div>

            <a
              href={identity.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex h-8 items-center gap-1 rounded-md bg-[#2dd4bf] px-3 text-xs font-semibold text-[#05070a] transition-colors hover:bg-[#5eead4]"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#1f2b3c] bg-[#0b0f14] text-[#f2f5f8] md:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
          className="fixed inset-0 z-50 flex flex-col bg-[#05070a] p-6 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-[#1a222e] pb-4">
            <span className="font-display text-base font-semibold text-[#f2f5f8]">
              {identity.name} — Navigation
            </span>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1f2b3c] text-[#f2f5f8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 flex flex-col gap-2">
            {(
              [
                ['overview', '00 · Facility Overview'],
                ['entry', '01 · Entry Core'],
                ['monika-ai', '02 · AI Lab — Monika AI'],
                ['neosis', '03 · Network — Neosis'],
                ['candyrobot', '04 · Hardware — CandyRobot'],
                ['architecture', '05 · System Architecture'],
                ['contact', '06 · Contact Terminal'],
              ] as const
            ).map(([zoneId, label]) => (
              <button
                key={zoneId}
                type="button"
                onClick={() => {
                  onSelectZone(zoneId);
                  setMenuOpen(false);
                }}
                className={`rounded-lg border px-4 py-3 text-left font-mono-tabular text-sm ${
                  activeZone === zoneId
                    ? 'border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#2dd4bf]'
                    : 'border-[#1a222e] bg-[#0b0f14] text-[#f2f5f8]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-6 flex gap-2 border-t border-[#1a222e] pt-5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenArchive();
              }}
              className="flex-1 rounded-md border border-[#263242] bg-[#0b0f14] py-2.5 text-xs font-medium text-[#f2f5f8]"
            >
              Archive & Stack
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAbout();
              }}
              className="flex-1 rounded-md border border-[#263242] bg-[#0b0f14] py-2.5 text-xs font-medium text-[#f2f5f8]"
            >
              About
            </button>
          </div>

          <a
            href={identity.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-auto inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-md bg-[#2dd4bf] text-sm font-semibold text-[#05070a]"
          >
            <span>Download Resume</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </>
  );
}

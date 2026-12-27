import { ChevronLeft, ChevronRight, Compass, Eye, EyeOff } from 'lucide-react';
import {
  NAV_ZONE_ORDER,
  UNIVERSE_ZONES,
  getNextZoneId,
  getPrevZoneId,
  type UniverseZoneId,
} from '../three/universeMath';

interface SpatialDockProps {
  activeZone: UniverseZoneId;
  hudHidden: boolean;
  onSelectZone: (zoneId: UniverseZoneId) => void;
  onToggleHud: () => void;
}

export function SpatialDock({
  activeZone,
  hudHidden,
  onSelectZone,
  onToggleHud,
}: SpatialDockProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex flex-col items-center gap-2 px-3 sm:bottom-5">
      {/* Collapsible Zen Mode toggle pill attached above dock */}
      <button
        type="button"
        onClick={onToggleHud}
        aria-label={hudHidden ? 'Show navigation controls' : 'Hide navigation controls'}
        className="pointer-events-auto inline-flex min-h-[30px] items-center gap-1.5 rounded-full border border-[#223042] bg-[#06090e]/92 px-3 py-1 font-mono-tabular text-[11px] text-[#9aa6b5] transition-colors hover:border-[#2dd4bf]/70 hover:text-[#f2f5f8]"
      >
        {hudHidden ? (
          <>
            <Eye className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <EyeOff className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
            <span>Explore View (H)</span>
          </>
        )}
      </button>

      {!hudHidden && (
        <nav
          aria-label="Spatial facility navigation"
          className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-[#1d2838] bg-[#06090e]/94 p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.6)]"
        >
          <button
            type="button"
            onClick={() => onSelectZone(getPrevZoneId(activeZone))}
            aria-label="Previous zone"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#9aa6b5] transition-colors hover:border-[#263242] hover:bg-[#0e1520] hover:text-[#f2f5f8]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <div role="tablist" aria-label="Facility zones" className="flex items-center gap-1">
            {NAV_ZONE_ORDER.map((id) => {
              const zone = UNIVERSE_ZONES[id];
              const isSelected = activeZone === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectZone(id)}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-mono-tabular text-[11px] whitespace-nowrap transition-colors sm:px-3 sm:text-xs ${
                    isSelected
                      ? 'bg-[#2dd4bf] font-semibold text-[#05070a]'
                      : 'text-[#9aa6b5] hover:bg-[#0f1722] hover:text-[#f2f5f8]'
                  }`}
                >
                  {id === 'overview' ? (
                    <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <span
                      className={isSelected ? 'text-[#052e2b]' : 'text-[#687484]'}
                    >
                      {zone.code}
                    </span>
                  )}
                  <span className={id === 'overview' ? 'hidden sm:inline' : ''}>
                    {zone.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onSelectZone(getNextZoneId(activeZone))}
            aria-label="Next zone"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#9aa6b5] transition-colors hover:border-[#263242] hover:bg-[#0e1520] hover:text-[#f2f5f8]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </div>
  );
}

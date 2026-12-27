import { useEffect, useRef, useState } from 'react';
import {
  NAV_ZONE_ORDER,
  UNIVERSE_ZONES,
  type UniverseZoneId,
} from '../three/universeMath';
import {
  createUniverseEngine,
  type ProjectedLabelCoords,
  type UniverseEngineHandle,
} from '../three/universeEngine';
import {
  createConfiguredRenderer,
  detectSoftwareGl,
  hasWebGLSupport,
} from '../three/webglUtils';
import { FallbackVisual } from './FallbackVisuals';

interface UniverseStageProps {
  activeZone: UniverseZoneId;
  activeLayerIndex: number;
  activeHotspotId: string | null;
  hudHidden: boolean;
  onSelectZone: (zoneId: UniverseZoneId) => void;
  onSelectHotspot: (hotspotId: string, layerIndex?: number) => void;
  onWebglFallback?: () => void;
}

export function UniverseStage({
  activeZone,
  activeLayerIndex,
  activeHotspotId,
  hudHidden,
  onSelectZone,
  onSelectHotspot,
  onWebglFallback,
}: UniverseStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<UniverseEngineHandle | null>(null);
  const zoneLabelRefs = useRef<Partial<Record<UniverseZoneId, HTMLButtonElement | null>>>({});
  const hotspotLabelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const labelStyleCacheRef = useRef<Record<string, string>>({});

  // Store callbacks and latest zone/hotspot props in refs so WebGL never tears down
  const cbRef = useRef({ onSelectZone, onSelectHotspot, onWebglFallback });
  cbRef.current = { onSelectZone, onSelectHotspot, onWebglFallback };
  const activeZoneRef = useRef(activeZone);
  activeZoneRef.current = activeZone;

  const [webglState, setWebglState] = useState<'loading' | 'ready' | 'fallback' | 'lost'>(() =>
    hasWebGLSupport() ? 'loading' : 'fallback',
  );
  const [hoveredZone, setHoveredZone] = useState<UniverseZoneId | null>(null);

  useEffect(() => {
    if (!hasWebGLSupport()) {
      setWebglState('fallback');
      cbRef.current.onWebglFallback?.();
      return;
    }

    const mount = mountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const isSoftwareGl = detectSoftwareGl();
    const isCompact = window.innerWidth < 768;
    const reducedMotion =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    const rect = container.getBoundingClientRect();
    let lastW = Math.max(240, Math.floor(rect.width || window.innerWidth));
    let lastH = Math.max(240, Math.floor(rect.height || window.innerHeight));

    let renderer: ReturnType<typeof createConfiguredRenderer> | null = null;
    let engine: UniverseEngineHandle | null = null;
    try {
      renderer = createConfiguredRenderer(lastW, lastH, isSoftwareGl);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.touchAction = 'none';
      mount.innerHTML = '';
      mount.appendChild(renderer.domElement);

      engine = createUniverseEngine(
        renderer,
        isSoftwareGl,
        isCompact,
        reducedMotion,
        activeZoneRef.current,
        {
          onSelectZone: (zoneId) => cbRef.current.onSelectZone(zoneId),
          onSelectHotspot: (_zoneId, hsId, layerIdx) =>
            cbRef.current.onSelectHotspot(hsId, layerIdx),
          onHoverChange: (hz) => setHoveredZone(hz),
          onProjectLabels: (
            zones: Record<UniverseZoneId, ProjectedLabelCoords>,
            hotspots: Record<string, ProjectedLabelCoords>,
          ) => {
            const currentZone = activeZoneRef.current;
            const cache = labelStyleCacheRef.current;

            for (const id of NAV_ZONE_ORDER) {
              const btn = zoneLabelRefs.current[id];
              if (!btn) continue;
              const p = zones[id];
              const shouldShow = p.visible && currentZone === 'overview';
              const key = `zone:${id}`;
              const sig = shouldShow ? `1:${p.x.toFixed(0)}:${p.y.toFixed(0)}` : '0';
              if (cache[key] === sig) continue;
              cache[key] = sig;
              if (!shouldShow) {
                btn.style.opacity = '0';
                btn.style.pointerEvents = 'none';
                btn.style.transform = 'translate3d(-9999px, -9999px, 0)';
              } else {
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
                btn.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
              }
            }

            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const compact = vw < 768;
            const spec = UNIVERSE_ZONES[currentZone];
            for (const hs of spec.hotspots) {
              const btn = hotspotLabelRefs.current[hs.id];
              if (!btn) continue;
              const p = hotspots[hs.id];
              const blockedByMobileSheet = compact && currentZone === 'entry' && p && p.y > vh * 0.42;
              const shouldShow = Boolean(p && p.visible && currentZone !== 'overview' && !blockedByMobileSheet);
              const safeX = shouldShow ? Math.max(92, Math.min(vw - 92, p.x)) : -9999;
              const safeY = shouldShow ? Math.max(106, Math.min(vh - 112, p.y)) : -9999;
              const key = `hs:${hs.id}`;
              const sig = shouldShow ? `1:${safeX.toFixed(0)}:${safeY.toFixed(0)}` : '0';
              if (cache[key] === sig) continue;
              cache[key] = sig;
              if (!shouldShow) {
                btn.style.opacity = '0';
                btn.style.pointerEvents = 'none';
                btn.style.transform = 'translate3d(-9999px, -9999px, 0)';
              } else {
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
                btn.style.transform = `translate3d(${safeX.toFixed(1)}px, ${safeY.toFixed(1)}px, 0) translate(-50%, -100%)`;
              }
            }
          },
          onContextLost: () => setWebglState('lost'),
          onContextRestored: () => setWebglState('ready'),
        },
      );
      engineRef.current = engine;
      setWebglState('ready');
    } catch {
      engine?.dispose();
      renderer?.dispose();
      mount.innerHTML = '';
      setWebglState('fallback');
      cbRef.current.onWebglFallback?.();
      return;
    }

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(240, Math.floor(entry.contentRect.width));
      const h = Math.max(240, Math.floor(entry.contentRect.height));
      if (w === lastW && h === lastH) return;
      lastW = w;
      lastH = h;
      engine.resize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      engine.dispose();
      renderer.dispose();
      engineRef.current = null;
      mount.innerHTML = '';
    };
  }, []);

  // Push React state changes into persistent Three.js engine without remounting
  useEffect(() => {
    labelStyleCacheRef.current = {};
    engineRef.current?.setActiveZone(activeZone);
  }, [activeZone]);

  useEffect(() => {
    engineRef.current?.setSelectedHotspotId(activeHotspotId);
  }, [activeHotspotId]);

  useEffect(() => {
    engineRef.current?.setActiveLayerIndex(activeLayerIndex);
  }, [activeLayerIndex]);

  const currentSpec = UNIVERSE_ZONES[activeZone];

  return (
    <div
      ref={containerRef}
      data-webgl={webglState}
      data-active-zone={activeZone}
      data-hovered-zone={hoveredZone ?? ''}
      aria-label="Interactive 3D Engineering Universe — Arpit Tagade"
      className="fixed inset-0 z-0 overflow-hidden bg-[#05070a]"
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={mountRef}
        className={`h-full w-full ${
          webglState === 'fallback' || webglState === 'lost' ? 'hidden' : 'block'
        }`}
      />

      {/* Fallback SVG visual if WebGL is unavailable or lost */}
      {(webglState === 'fallback' || webglState === 'lost') && (
        <div className="flex h-full w-full items-center justify-center bg-[#05070a] p-12">
          <div className="max-w-lg w-full">
            <FallbackVisual
              variant={
                activeZone === 'monika-ai'
                  ? 'monika-ai'
                  : activeZone === 'neosis'
                    ? 'neosis'
                    : activeZone === 'candyrobot'
                      ? 'candyrobot'
                      : activeZone === 'architecture'
                        ? 'layers'
                        : 'hero'
              }
            />
          </div>
        </div>
      )}

      {/* World-space projected floating architectural zone labels (hidden in Zen Mode) */}
      {webglState === 'ready' && !hudHidden && (
        <div
          aria-label="3D spatial zone markers"
          className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
        >
          {NAV_ZONE_ORDER.filter((id) => id !== 'overview').map((id) => {
            const z = UNIVERSE_ZONES[id];
            const isHovered = hoveredZone === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  zoneLabelRefs.current[id] = el;
                }}
                type="button"
                onClick={() => onSelectZone(id)}
                style={{ opacity: 0, transform: 'translate3d(-9999px, -9999px, 0)' }}
                className={`fixed top-0 left-0 inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono-tabular text-[11px] whitespace-nowrap transition-colors duration-150 ${
                  isHovered
                    ? 'border-[#2dd4bf] bg-[#0b121b] text-[#f2f5f8]'
                    : 'border-[#1f2a3a] bg-[#06090e]/92 text-[#cbd5e1] hover:border-[#2dd4bf] hover:text-[#f2f5f8]'
                }`}
              >
                <span className="text-[#2dd4bf]">{z.code}</span>
                <span>{z.shortLabel}</span>
              </button>
            );
          })}

          {/* Active zone interactive component hotspots */}
          {currentSpec.hotspots.map((hs) => {
            const isSelected = activeHotspotId === hs.id;
            return (
              <button
                key={hs.id}
                ref={(el) => {
                  hotspotLabelRefs.current[hs.id] = el;
                }}
                type="button"
                onClick={() => {
                  if (hs.navigateToZone) {
                    onSelectZone(hs.navigateToZone);
                  } else {
                    onSelectHotspot(hs.id, hs.layerIndex);
                  }
                }}
                style={{ opacity: 0, transform: 'translate3d(-9999px, -9999px, 0)' }}
                className={`fixed top-0 left-0 inline-flex min-h-[28px] items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tabular text-[11px] whitespace-nowrap transition-colors duration-150 ${
                  isSelected
                    ? 'border-[#2dd4bf] bg-[#061114]/95 font-semibold text-[#5eead4]'
                    : 'border-[#263242] bg-[#070b11]/90 text-[#e2e8f0] hover:border-[#2dd4bf] hover:text-[#2dd4bf]'
                }`}
              >
                <span>{hs.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

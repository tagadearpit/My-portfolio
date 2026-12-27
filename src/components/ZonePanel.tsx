import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  FileText,
  Layers,
  Mail,
  MessageSquare,
} from 'lucide-react';
import {
  capabilityLayers,
  identity,
  projects,
} from '../data/portfolio';
import {
  UNIVERSE_ZONES,
  type UniverseZoneId,
} from '../three/universeMath';

interface ZonePanelProps {
  activeZone: UniverseZoneId;
  activeHotspotId: string | null;
  activeLayerIndex: number;
  hudHidden: boolean;
  onSelectZone: (zoneId: UniverseZoneId) => void;
  onSelectHotspot: (hotspotId: string, layerIndex?: number) => void;
  onSelectLayer: (idx: number) => void;
  onOpenArchive: () => void;
  onOpenAbout: () => void;
  onOpenAssistant: () => void;
}

export function ZonePanel({
  activeZone,
  activeHotspotId,
  activeLayerIndex,
  hudHidden,
  onSelectZone,
  onSelectHotspot,
  onSelectLayer,
  onOpenArchive,
  onOpenAbout,
  onOpenAssistant,
}: ZonePanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  if (hudHidden) return null;

  const spec = UNIVERSE_ZONES[activeZone];
  const activeHotspot =
    spec.hotspots.find((h) => h.id === activeHotspotId) ?? spec.hotspots[0] ?? null;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // OVERVIEW: ultra-light top-left guide keeping full facility unobstructed
  if (activeZone === 'overview') {
    return (
      <aside
        aria-label="Facility overview guide"
        className="pointer-events-none fixed top-20 left-4 z-20 max-w-xs sm:left-6"
      >
        <div className="pointer-events-auto rounded-xl border border-[#1d2838] bg-[#06090e]/90 p-4">
          <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
            Facility Overview
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#cbd5e1]">
            Drag to orbit across all six connected engineering environments. Click any glowing
            marker or 3D structure to fly in.
          </p>
        </div>
      </aside>
    );
  }

  // ZONE A: ENTRY CORE — iconic editorial hero statement leaving right/center core wide open
  if (activeZone === 'entry') {
    return (
      <section
        aria-labelledby="universe-hero-title"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-20 px-4 sm:inset-auto sm:top-1/2 sm:left-8 sm:max-w-[460px] sm:-translate-y-1/2 sm:px-0 lg:left-10"
      >
        <div className="pointer-events-auto rounded-2xl border border-[#1a222e]/90 bg-[#05080d]/95 p-5 sm:p-6">
          <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#9aa6b5]">
            {identity.name} · {identity.role}
          </p>

          <h1
            id="universe-hero-title"
            className="mt-3 font-display text-[clamp(1.75rem,4.1vw,3.35rem)] font-semibold uppercase leading-[1.01] tracking-[-0.03em] text-[#f2f5f8]"
          >
            I build intelligent systems that move beyond the screen.
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
            Explore one connected 3D engineering facility—from AI memory architectures and realtime
            networks to ESP32 hardware.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectZone('monika-ai')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#2dd4bf] px-4 py-2 text-xs font-semibold text-[#05070a] whitespace-nowrap transition-colors hover:bg-[#5eead4]"
            >
              <span>Enter AI Lab</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onSelectZone('overview')}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#263242] bg-[#0a0f16]/94 px-3.5 py-2 text-xs font-medium text-[#f2f5f8] whitespace-nowrap transition-colors hover:border-[#2dd4bf]/70"
            >
              <Compass className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
              <span>Facility Map</span>
            </button>

            <a
              href={identity.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#1d2838] bg-[#080c12]/90 px-3.5 py-2 text-xs font-medium text-[#cbd5e1] whitespace-nowrap transition-colors hover:border-[#2dd4bf]/60 hover:text-[#f2f5f8]"
            >
              <FileText className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
              <span>Resume</span>
            </a>
          </div>

          <p className="mt-4 hidden font-mono-tabular text-[11px] uppercase tracking-[0.1em] text-[#687484] sm:block">
            Drag to orbit · Scroll or use dock to travel · Click 3D nodes
          </p>
        </div>
      </section>
    );
  }

  // ZONES B, C, D: FLAGSHIP 3D PROJECT EXPERIENCES
  if (
    activeZone === 'monika-ai' ||
    activeZone === 'neosis' ||
    activeZone === 'candyrobot'
  ) {
    const project = projects.find((p) => p.id === activeZone);
    if (!project) return null;

    return (
      <aside
        aria-label={`${project.title} 3D experience inspector`}
        className="pointer-events-none fixed inset-x-3 bottom-24 z-20 sm:inset-x-auto sm:top-20 sm:right-6 sm:bottom-auto sm:w-[390px]"
      >
        <div className="pointer-events-auto flex max-h-[60vh] flex-col overflow-hidden rounded-2xl border border-[#1f2b3c] bg-[#070b11]/94 shadow-[0_18px_48px_rgba(0,0,0,0.58)] sm:max-h-[calc(100vh-190px)]">
          <div className="flex items-start justify-between gap-3 border-b border-[#1a222e] p-4 sm:p-5">
            <div>
              <p className="font-mono-tabular text-[11px] text-[#2dd4bf]">
                {spec.code} · {spec.subtitle}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-[#f2f5f8]">
                {project.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#9aa6b5]">{project.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label={expanded ? 'Collapse case study details' : 'Expand case study details'}
              className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#263242] bg-[#0d131c] px-2.5 text-[11px] font-medium text-[#cbd5e1] transition-colors hover:border-[#2dd4bf] hover:text-[#f2f5f8]"
            >
              <span>{expanded ? 'Compact' : 'Case Study'}</span>
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>

          <div className="overflow-y-auto p-4 sm:p-5">
            <p className="text-xs leading-relaxed text-[#cbd5e1] sm:text-sm">
              {project.description}
            </p>

            {/* Interactive component hotspot switcher synced with 3D labels */}
            <div className="mt-4">
              <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#687484]">
                Inspect Components
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {spec.hotspots.map((hs) => {
                  const selected = activeHotspot?.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => onSelectHotspot(hs.id, hs.layerIndex)}
                      className={`rounded-md border px-2.5 py-1 font-mono-tabular text-[11px] transition-colors ${
                        selected
                          ? 'border-[#2dd4bf] bg-[#2dd4bf]/15 text-[#5eead4]'
                          : 'border-[#1d2838] bg-[#0a1018] text-[#9aa6b5] hover:border-[#2dd4bf]/50 hover:text-[#f2f5f8]'
                      }`}
                    >
                      {hs.label}
                    </button>
                  );
                })}
              </div>
              {activeHotspot && (
                <div className="mt-3 rounded-lg border border-[#1a222e] bg-[#0a0f16] p-3">
                  <p className="text-xs font-semibold text-[#f2f5f8]">
                    {activeHotspot.summary}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#9aa6b5]">
                    {activeHotspot.detail}
                  </p>
                </div>
              )}
            </div>

            {expanded && (
              <div className="mt-4 space-y-4 border-t border-[#1a222e] pt-4">
                <div>
                  <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#687484]">
                    Architecture
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">
                    {project.architecture}
                  </p>
                </div>
                <div>
                  <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#687484]">
                    Outcome
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#cbd5e1]">
                    {project.outcome}
                  </p>
                </div>
                <div>
                  <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#687484]">
                    Key Highlights
                  </p>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#9aa6b5]">
                    {project.highlights.map((item) => (
                      <li key={item}>· {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <p className="mt-4 font-mono-tabular text-[11px] leading-relaxed text-[#687484]">
              {project.stack.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-[#1a222e] bg-[#06090e] px-4 py-3 sm:px-5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-md bg-[#2dd4bf] px-3 py-1.5 text-xs font-semibold text-[#05070a] transition-colors hover:bg-[#5eead4]"
              >
                <span>Live App</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#263242] bg-[#0d131c] px-3 py-1.5 text-xs font-medium text-[#f2f5f8] transition-colors hover:border-[#2dd4bf]"
            >
              <span>GitHub Source</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
            </a>
            {project.repoNote && (
              <span className="text-[11px] text-[#687484]">{project.repoNote}</span>
            )}
          </div>
        </div>
      </aside>
    );
  }

  // ZONE E: SYSTEM ARCHITECTURE — synchronized with the 4 floating 3D slabs
  if (activeZone === 'architecture') {
    const layer = capabilityLayers[activeLayerIndex] ?? capabilityLayers[0];
    return (
      <aside
        aria-label="System Architecture layer controls"
        className="pointer-events-none fixed inset-x-3 bottom-24 z-20 sm:inset-x-auto sm:top-20 sm:left-6 sm:bottom-auto sm:w-[390px]"
      >
        <div className="pointer-events-auto flex max-h-[60vh] flex-col overflow-hidden rounded-2xl border border-[#1f2b3c] bg-[#070b11]/94 shadow-[0_18px_48px_rgba(0,0,0,0.58)] sm:max-h-[calc(100vh-190px)]">
          <div className="border-b border-[#1a222e] p-4 sm:p-5">
            <p className="font-mono-tabular text-[11px] text-[#38bdf8]">
              05 · System Architecture
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-[#f2f5f8]">
              Four connected layers.
            </h2>
          </div>

          <div className="overflow-y-auto p-4 sm:p-5">
            <div role="tablist" aria-label="Architecture layers" className="grid grid-cols-2 gap-2">
              {capabilityLayers.map((item, idx) => {
                const selected = idx === activeLayerIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectLayer(idx)}
                    className={`rounded-lg border p-2.5 text-left transition-colors ${
                      selected
                        ? 'border-[#2dd4bf] bg-[#101a26] text-[#f2f5f8]'
                        : 'border-[#1a222e] bg-[#0a1017] text-[#9aa6b5] hover:border-[#263242] hover:text-[#f2f5f8]'
                    }`}
                  >
                    <span className="block font-mono-tabular text-[10px] text-[#2dd4bf]">
                      {item.index} · {item.ownership}
                    </span>
                    <span className="mt-0.5 block font-display text-xs font-medium">
                      {item.title}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-xl border border-[#1a222e] bg-[#0a0f16] p-4">
              <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#2dd4bf]">
                {layer.index} · {layer.ownership}
              </p>
              <h3 className="mt-1 font-display text-lg font-semibold text-[#f2f5f8]">
                {layer.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#9aa6b5]">{layer.summary}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#cbd5e1]">
                {layer.deliverables.map((d) => (
                  <li key={d}>· {d}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#1a222e] pt-2.5 font-mono-tabular text-[11px] text-[#687484]">
                {layer.stack.join(' · ')}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-[#1a222e] bg-[#06090e] px-4 py-3 sm:px-5">
            <button
              type="button"
              onClick={onOpenArchive}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#2dd4bf] px-3.5 py-1.5 text-xs font-semibold text-[#05070a] transition-colors hover:bg-[#5eead4]"
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Archive & Tech Matrix</span>
            </button>
            <button
              type="button"
              onClick={onOpenAbout}
              className="inline-flex min-h-[36px] items-center text-xs font-medium text-[#9aa6b5] transition-colors hover:text-[#f2f5f8]"
            >
              About & Education
            </button>
          </div>
        </div>
      </aside>
    );
  }

  // ZONE F: CONTACT TERMINAL
  return (
    <section
      aria-labelledby="contact-terminal-title"
      className="pointer-events-none fixed inset-x-3 bottom-24 z-20 flex justify-center sm:inset-x-0 sm:bottom-28"
    >
      <div className="pointer-events-auto w-full max-w-xl rounded-2xl border border-[#1f2b3c] bg-[#070b11]/94 p-6 text-center shadow-[0_20px_50px_rgba(0,0,0,0.62)] sm:p-7">
        <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
          06 · Contact Terminal
        </p>
        <h2
          id="contact-terminal-title"
          className="mt-2 font-display text-2xl font-semibold leading-tight tracking-tight text-[#f2f5f8] sm:text-3xl"
        >
          Have a product, platform, or intelligent device worth building?
        </h2>
        <p className="mx-auto mt-2.5 max-w-md text-xs leading-relaxed text-[#9aa6b5] sm:text-sm">
          Open to full-stack engineering, AI integration, realtime systems, internships, and
          hardware-connected builds from {identity.location}.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <a
            href={`mailto:${identity.email}`}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2dd4bf] px-4 py-2 text-xs font-semibold text-[#05070a] transition-colors hover:bg-[#5eead4]"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Send Email</span>
          </a>

          <button
            type="button"
            onClick={() => void copyEmail()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#263242] bg-[#0d131c] px-3.5 py-2 text-xs font-medium text-[#f2f5f8] transition-colors hover:border-[#2dd4bf]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
                <span>{identity.email}</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-[#1a222e] pt-4 text-xs text-[#9aa6b5]">
          <a
            href={identity.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#2dd4bf]"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={identity.linkedin}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#2dd4bf]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={identity.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#2dd4bf]"
          >
            <span>Resume (PDF)</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onOpenAbout}
            className="transition-colors hover:text-[#2dd4bf]"
          >
            About & Education
          </button>
          <button
            type="button"
            onClick={onOpenAssistant}
            className="inline-flex items-center gap-1 text-[#2dd4bf] transition-colors hover:text-[#5eead4]"
          >
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            <span>Assistant</span>
          </button>
        </div>
      </div>
    </section>
  );
}

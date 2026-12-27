import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import {
  categoryFilters,
  engineeringPrinciples,
  identity,
  projects,
  stackMatrix,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { countProjectsByCategory, filterProjects } from '../utils/portfolioLogic';
import { ProjectVisual } from './ProjectVisual';

export type DrawerMode = 'archive' | 'about' | null;

interface FacilityDrawerProps {
  mode: DrawerMode;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onNavigateTo3DZone?: (zoneId: 'monika-ai' | 'neosis' | 'candyrobot') => void;
}

export function FacilityDrawer({
  mode,
  onClose,
  onSelectProject,
  onNavigateTo3DZone,
}: FacilityDrawerProps) {
  const [category, setCategory] = useState<ProjectCategory>('all');
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const counts = useMemo(() => countProjectsByCategory(projects), []);
  const filtered = useMemo(() => filterProjects(projects, category), [category]);

  useEffect(() => {
    if (!mode) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeBtnRef.current?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mode, onClose]);

  if (!mode) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'archive' ? 'Project Archive and Technology Matrix' : 'About Arpit Tagade'}
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#05070a]/78"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-3xl flex-col overflow-hidden border-l border-[#1f2b3c] bg-[#080c12] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1a222e] px-6 py-4">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
              {mode === 'archive' ? 'Verified Repository Index' : 'Identity & Principles'}
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#f2f5f8]">
              {mode === 'archive'
                ? 'All Projects & Technology Matrix'
                : 'About Arpit Tagade'}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#263242] bg-[#0d131c] text-[#cbd5e1] transition-colors hover:border-[#2dd4bf] hover:text-[#f2f5f8]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {mode === 'archive' ? (
            <div className="space-y-10">
              {/* Filter Tabs */}
              <div>
                <div
                  role="tablist"
                  aria-label="Filter projects by domain"
                  className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-[#1a222e] bg-[#0b0f14] p-1"
                >
                  {categoryFilters.map((f) => {
                    const selected = category === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setCategory(f.id)}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                          selected
                            ? 'bg-[#2dd4bf] text-[#05070a]'
                            : 'text-[#9aa6b5] hover:text-[#f2f5f8]'
                        }`}
                      >
                        <span>{f.label}</span>
                        <span
                          className={`font-mono-tabular text-[11px] ${
                            selected ? 'text-[#052e2b]' : 'text-[#687484]'
                          }`}
                        >
                          {counts[f.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filtered.map((project) => {
                    const is3DFlagship =
                      project.id === 'monika-ai' ||
                      project.id === 'neosis' ||
                      project.id === 'candyrobot';
                    return (
                      <article
                        key={project.id}
                        className="flex flex-col overflow-hidden rounded-xl border border-[#1a222e] bg-[#0b0f14]"
                      >
                        <div className="border-b border-[#1a222e]">
                          <ProjectVisual project={project} aspectClass="aspect-[16/7]" />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <p className="font-mono-tabular text-[11px] text-[#687484]">
                              <span className="text-[#2dd4bf]">{project.index}</span> ·{' '}
                              {project.categoryLabel}
                            </p>
                            <h3 className="mt-1 font-display text-lg font-semibold text-[#f2f5f8]">
                              {project.title}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#9aa6b5]">
                              {project.description}
                            </p>
                          </div>

                          <div className="mt-4">
                            <p className="font-mono-tabular text-[10px] text-[#687484]">
                              {project.stack.join(' · ')}
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-[#1a222e] pt-3">
                              {is3DFlagship && onNavigateTo3DZone ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onNavigateTo3DZone(
                                      project.id as 'monika-ai' | 'neosis' | 'candyrobot',
                                    );
                                  }}
                                  className="inline-flex min-h-[30px] items-center rounded-md bg-[#2dd4bf] px-2.5 py-1 text-xs font-semibold text-[#05070a] transition-colors hover:bg-[#5eead4]"
                                >
                                  Explore 3D Lab
                                </button>
                              ) : null}
                              <button
                                type="button"
                                onClick={() => onSelectProject(project)}
                                className="text-xs font-medium text-[#cbd5e1] hover:text-[#2dd4bf]"
                              >
                                {is3DFlagship ? 'Text Case Study' : 'Details'}
                              </button>
                              {project.liveUrl && (
                                <a
                                  href={project.liveUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-0.5 text-xs text-[#cbd5e1] hover:text-[#2dd4bf]"
                                >
                                  <span>Live</span>
                                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </a>
                              )}
                              <a
                                href={project.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-0.5 text-xs text-[#9aa6b5] hover:text-[#f2f5f8]"
                              >
                                <span>GitHub</span>
                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                              </a>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              {/* 5-Domain Technology Matrix */}
              <div className="border-t border-[#1a222e] pt-8">
                <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
                  Technology Matrix · No arbitrary percentages
                </p>
                <div className="mt-4 divide-y divide-[#1a222e] rounded-xl border border-[#1a222e] bg-[#0b0f14]">
                  {stackMatrix.map((row, idx) => (
                    <div key={row.layer} className="p-4 sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                      <div className="shrink-0 sm:w-40">
                        <span className="font-mono-tabular text-xs text-[#2dd4bf]">
                          0{idx + 1}.{' '}
                        </span>
                        <span className="font-display text-sm font-semibold text-[#f2f5f8]">
                          {row.layer}
                        </span>
                      </div>
                      <div className="mt-1 sm:mt-0 sm:flex-1">
                        <p className="font-mono-tabular text-xs text-[#cbd5e1]">
                          {row.technologies.join(' · ')}
                        </p>
                        <p className="mt-1 text-xs text-[#687484]">{row.focus}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#f2f5f8]">
                  Building deployable software and tangible hardware.
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#9aa6b5]">
                  I am an Artificial Intelligence and Data Science student in Nagpur focused on
                  turning ideas into reliable, production-oriented systems. My work spans
                  AI-powered applications, secure Java and Node.js backends, real-time
                  communication platforms, software architecture, and ESP32 hardware integration.
                </p>
              </div>

              <div className="rounded-xl border border-[#1a222e] bg-[#0b0f14] p-5">
                <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
                  Education
                </p>
                <p className="mt-2 font-display text-lg font-semibold text-[#f2f5f8]">
                  {identity.education.degree}
                </p>
                <p className="mt-1 text-sm text-[#cbd5e1]">
                  {identity.education.institution}
                </p>
                <p className="mt-1 font-mono-tabular text-xs text-[#687484]">
                  {identity.education.city} · Expected completion:{' '}
                  {identity.education.expectedGraduation}
                </p>
              </div>

              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
                  Engineering Principles
                </p>
                <div className="mt-3 space-y-3">
                  {engineeringPrinciples.map((p) => (
                    <div
                      key={p.index}
                      className="rounded-xl border border-[#1a222e] bg-[#0b0f14] p-4"
                    >
                      <p className="font-mono-tabular text-xs text-[#2dd4bf]">{p.index}.</p>
                      <h4 className="mt-1 font-display text-base font-semibold text-[#f2f5f8]">
                        {p.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#9aa6b5]">
                        {p.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-[#1a222e] pt-5">
                <a
                  href={identity.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2dd4bf] px-4 py-2 text-xs font-semibold text-[#05070a] hover:bg-[#5eead4]"
                >
                  <span>Download Resume (PDF)</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={identity.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#263242] bg-[#0b0f14] px-3.5 py-2 text-xs font-medium text-[#f2f5f8] hover:border-[#2dd4bf]"
                >
                  <span>GitHub (@{identity.handle})</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
                </a>
                <a
                  href={identity.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#263242] bg-[#0b0f14] px-3.5 py-2 text-xs font-medium text-[#f2f5f8] hover:border-[#2dd4bf]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

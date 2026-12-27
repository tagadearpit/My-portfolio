import { useEffect, useRef } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolio';
import { ProjectVisual } from './ProjectVisual';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onNavigateTo3DZone?: (zoneId: 'monika-ai' | 'neosis' | 'candyrobot') => void;
}

export function ProjectModal({ project, onClose, onNavigateTo3DZone }: ProjectModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => closeButtonRef.current?.focus(), 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#05070a]/88"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#263242] bg-[#0b0f14] shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#1a222e] px-6 py-5 sm:px-8">
          <div>
            <p className="font-mono-tabular text-xs text-[#2dd4bf]">
              <span>{project.index}</span>
              <span aria-hidden="true" className="mx-2 text-[#475569]">·</span>
              <span>{project.categoryLabel}</span>
              <span aria-hidden="true" className="mx-2 text-[#475569]">·</span>
              <span>{project.year}</span>
            </p>
            <h2
              id="project-modal-title"
              className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#f2f5f8] sm:text-3xl"
            >
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-[#9aa6b5]">{project.subtitle}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} case study`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#1a222e] text-[#cbd5e1] transition-colors hover:border-[#2dd4bf]/60 hover:text-[#f2f5f8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto">
          <div className="border-b border-[#1a222e]">
            <ProjectVisual
              project={project}
              aspectClass={project.imageUrl ? 'aspect-[16/9]' : 'aspect-[16/5]'}
            />
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            <div>
              <h3 className="font-display text-base font-semibold text-[#f2f5f8]">
                Overview
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9aa6b5]">
                {project.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 border-t border-[#1a222e] pt-8 sm:grid-cols-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#f2f5f8]">
                  System Architecture
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9aa6b5]">
                  {project.architecture}
                </p>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#f2f5f8]">
                  Engineering Outcome
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9aa6b5]">
                  {project.outcome}
                </p>
              </div>
            </div>

            <div className="border-t border-[#1a222e] pt-8">
              <h3 className="font-display text-base font-semibold text-[#f2f5f8]">
                Key Highlights
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[#cbd5e1]">
                {project.highlights.map((item, idx) => (
                  <li key={item} className="flex items-baseline gap-3">
                    <span className="font-mono-tabular text-xs text-[#2dd4bf]">
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[#1a222e] pt-6">
              <p className="font-mono-tabular text-xs text-[#687484]">
                Stack: {project.stack.join(' · ')}
              </p>
              {project.repoNote && (
                <p className="mt-2 text-xs text-[#687484]">{project.repoNote}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#1a222e] bg-[#070a0f] px-6 py-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            {onNavigateTo3DZone &&
              (project.id === 'monika-ai' ||
                project.id === 'neosis' ||
                project.id === 'candyrobot') && (
                <button
                  type="button"
                  onClick={() => {
                    const target = project.id as 'monika-ai' | 'neosis' | 'candyrobot';
                    onClose();
                    onNavigateTo3DZone(target);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2dd4bf] px-4 py-2 text-sm font-semibold text-[#05070a] whitespace-nowrap transition-colors hover:bg-[#5eead4]"
                >
                  <span>Explore in 3D Lab</span>
                </button>
              )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#2dd4bf]/50 bg-[#0d171a] px-4 py-2 text-sm font-semibold text-[#5eead4] whitespace-nowrap transition-colors hover:bg-[#142529]"
              >
                <span>Open Live App</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#263242] px-4 py-2 text-sm font-medium text-[#f2f5f8] whitespace-nowrap transition-colors hover:bg-[#121923]"
            >
              <span>View Source on GitHub</span>
              <ArrowUpRight className="h-4 w-4 text-[#9aa6b5]" aria-hidden="true" />
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-[#9aa6b5] hover:text-[#f2f5f8]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

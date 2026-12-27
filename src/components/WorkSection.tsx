import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  categoryFilters,
  projects,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { isProjectSceneId } from '../three/sceneMath';
import { buildProjectScene } from '../three/projectScenes';
import { countProjectsByCategory, filterProjects } from '../utils/portfolioLogic';
import { ThreeCanvas } from './ThreeCanvas';
import { ProjectVisual } from './ProjectVisual';

interface WorkSectionProps {
  onSelectProject: (project: ProjectItem) => void;
}

const sceneCaptions: Record<'monika-ai' | 'neosis' | 'candyrobot', string> = {
  'monika-ai': 'Memory core & multimodal node constellation',
  neosis: 'Bidirectional STOMP & WebRTC packet topology',
  candyrobot: 'Illustrative ESP32, OLED & servo assembly',
};

export function WorkSection({ onSelectProject }: WorkSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('all');
  const counts = useMemo(() => countProjectsByCategory(projects), []);
  const filtered = useMemo(
    () => filterProjects(projects, activeCategory),
    [activeCategory],
  );

  const flagshipItems = filtered.filter((p) => p.tier === 'flagship');
  const archiveItems = filtered.filter((p) => p.tier === 'archive');

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="border-b border-[#1a222e] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono-tabular text-xs text-[#2dd4bf]">01. Selected Projects</p>
            <h2
              id="work-heading"
              className="mt-3 font-display text-[clamp(1.9rem,3.3vw,2.9rem)] font-semibold leading-[1.08] tracking-tight text-[#f2f5f8]"
            >
              Three flagship systems, built end to end.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter projects by domain"
            className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-[#1a222e] bg-[#0b0f14] p-1 lg:shrink-0 lg:flex-nowrap"
          >
            {categoryFilters.map((filter) => {
              const selected = activeCategory === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(filter.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selected
                      ? 'bg-[#2dd4bf] text-[#05070a]'
                      : 'text-[#9aa6b5] hover:text-[#f2f5f8]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`font-mono-tabular text-[11px] ${
                      selected ? 'text-[#0b2a26]' : 'text-[#687484]'
                    }`}
                  >
                    {counts[filter.id]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Flagship 3D Showcases */}
        {flagshipItems.length > 0 && (
          <div className="mt-14 space-y-10">
            {flagshipItems.map((project, idx) => {
              const reversed = idx % 2 === 1;
              const sceneId = isProjectSceneId(project.id) ? project.id : null;

              return (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[#1a222e] bg-[#0b0f14] transition-colors duration-200 hover:border-[#263242] lg:grid-cols-12"
                >
                  {/* 3D Interactive Viewport */}
                  <div
                    className={`relative flex flex-col border-b border-[#1a222e] bg-[#090d13] lg:col-span-6 lg:border-b-0 ${
                      reversed
                        ? 'lg:order-2 lg:border-l'
                        : 'lg:border-r'
                    }`}
                  >
                    <div className="aspect-[16/10] w-full flex-1 lg:aspect-auto lg:min-h-[380px]">
                      {sceneId ? (
                        <ThreeCanvas
                          ariaLabel={`Interactive 3D visualization for ${project.title}`}
                          fallbackVariant={sceneId}
                          buildScene={(renderer) => buildProjectScene(sceneId, renderer)}
                          className="h-full w-full"
                        />
                      ) : (
                        <ProjectVisual project={project} aspectClass="h-full w-full" />
                      )}
                    </div>
                    {sceneId && (
                      <p className="shrink-0 border-t border-[#1a222e]/80 bg-[#070a0f] px-5 py-2.5 font-mono-tabular text-[11px] text-[#687484]">
                        {sceneCaptions[sceneId]}
                      </p>
                    )}
                  </div>

                  {/* Full Engineering Narrative */}
                  <div
                    className={`flex flex-col justify-between p-7 sm:p-9 lg:col-span-6 ${
                      reversed ? 'lg:order-1' : ''
                    }`}
                  >
                    <div>
                      <p className="font-mono-tabular text-xs text-[#687484]">
                        <span className="text-[#2dd4bf]">{project.index}</span>
                        <span aria-hidden="true" className="mx-2">·</span>
                        <span>{project.categoryLabel}</span>
                        <span aria-hidden="true" className="mx-2">·</span>
                        <span>{project.year}</span>
                      </p>

                      <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#f2f5f8] sm:text-4xl">
                        {project.title}
                      </h3>
                      <p className="mt-1.5 text-sm font-medium text-[#2dd4bf]">
                        {project.subtitle}
                      </p>

                      <p className="mt-4 text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
                        {project.description}
                      </p>

                      <div className="mt-6 grid grid-cols-1 gap-5 border-t border-[#1a222e] pt-6 sm:grid-cols-2">
                        <div>
                          <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#687484]">
                            Architecture
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-[#cbd5e1]">
                            {project.architecture}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#687484]">
                            Outcome
                          </p>
                          <p className="mt-2 text-xs leading-relaxed text-[#cbd5e1]">
                            {project.outcome}
                          </p>
                        </div>
                      </div>

                      <p className="mt-6 font-mono-tabular text-xs leading-relaxed text-[#687484]">
                        {project.stack.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-[#1a222e] pt-5">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        aria-label={`Inspect case study for ${project.title}`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#2dd4bf] px-4 py-2 text-xs font-semibold text-[#05070a] whitespace-nowrap transition-colors hover:bg-[#5eead4]"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[40px] items-center gap-1 text-sm text-[#f2f5f8] whitespace-nowrap transition-colors hover:text-[#2dd4bf]"
                        >
                          <span>Live Application</span>
                          <ArrowUpRight className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
                        </a>
                      )}

                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1 text-sm text-[#9aa6b5] whitespace-nowrap transition-colors hover:text-[#2dd4bf]"
                      >
                        <span>GitHub Source</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#687484]" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Secondary Archive Index: Additional Verified GitHub Repositories */}
        {archiveItems.length > 0 && (
          <div className="mt-20">
            <div className="mb-6 flex items-baseline justify-between border-b border-[#1a222e] pb-3">
              <h3 className="font-display text-lg font-medium text-[#f2f5f8]">
                Additional verified repositories on GitHub
              </h3>
              <span className="font-mono-tabular text-xs text-[#687484]">
                {archiveItems.length} {archiveItems.length === 1 ? 'project' : 'projects'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {archiveItems.map((project) => (
                <article
                  key={project.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#1a222e] bg-[#0b0f14] transition-colors duration-200 hover:border-[#263242]"
                >
                  <div className="border-b border-[#1a222e]">
                    <ProjectVisual project={project} aspectClass="aspect-[8/3]" />
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="font-mono-tabular text-xs text-[#687484]">
                        <span>{project.index}</span>
                        <span aria-hidden="true" className="mx-2">·</span>
                        <span>{project.categoryLabel}</span>
                      </p>

                      <h4 className="mt-2 font-display text-xl font-semibold text-[#f2f5f8]">
                        {project.title}
                      </h4>
                      <p className="mt-1 text-xs font-medium text-[#2dd4bf]">
                        {project.subtitle}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#9aa6b5]">
                        {project.description}
                      </p>
                    </div>

                    <div className="mt-6">
                      <p className="font-mono-tabular text-xs text-[#687484]">
                        {project.stack.join(' · ')}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#1a222e] pt-4">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          aria-label={`Inspect details for ${project.title}`}
                          className="inline-flex min-h-[32px] items-center gap-1 text-xs font-semibold text-[#2dd4bf] whitespace-nowrap hover:text-[#5eead4]"
                        >
                          <span>Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[32px] items-center gap-1 text-xs text-[#cbd5e1] whitespace-nowrap hover:text-[#f2f5f8]"
                          >
                            <span>Live</span>
                            <ArrowUpRight className="h-3 w-3 text-[#687484]" aria-hidden="true" />
                          </a>
                        )}

                        <a
                          href={project.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[32px] items-center gap-1 text-xs text-[#9aa6b5] whitespace-nowrap hover:text-[#f2f5f8]"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-3 w-3 text-[#687484]" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import {
  capabilityLayers,
  identity,
  projects,
  stackMatrix,
  type ProjectItem,
} from './data/portfolio';
import {
  UNIVERSE_ZONES,
  getNextZoneId,
  getPrevZoneId,
  isUniverseZoneId,
  type UniverseZoneId,
} from './three/universeMath';
import { UniverseStage } from './components/UniverseStage';
import { UniverseHeader } from './components/UniverseHeader';
import { SpatialDock } from './components/SpatialDock';
import { ZonePanel } from './components/ZonePanel';
import { FacilityDrawer, type DrawerMode } from './components/FacilityDrawer';
import { ProjectModal } from './components/ProjectModal';
import { AIAssistant } from './components/AIAssistant';

function getInitialZone(): UniverseZoneId {
  if (typeof window === 'undefined') return 'entry';
  const raw = window.location.hash.replace('#', '').trim();
  return isUniverseZoneId(raw) ? raw : 'entry';
}

export default function App() {
  const [activeZone, setActiveZone] = useState<UniverseZoneId>(getInitialZone);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    () => UNIVERSE_ZONES[getInitialZone()].hotspots[0]?.id ?? null,
  );
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [hudHidden, setHudHidden] = useState(false);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const lastWheelNavRef = useRef(0);

  const handleSelectZone = useCallback((zoneId: UniverseZoneId) => {
    setActiveZone(zoneId);
    const firstHs = UNIVERSE_ZONES[zoneId].hotspots[0]?.id ?? null;
    setActiveHotspotId(firstHs);
    if (typeof window !== 'undefined') {
      const nextHash = `#${zoneId}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    }
  }, []);

  const handleSelectHotspot = useCallback((hotspotId: string, layerIndex?: number) => {
    setActiveHotspotId(hotspotId);
    if (typeof layerIndex === 'number') {
      setActiveLayerIndex(layerIndex);
    }
  }, []);

  // Sync active zone on browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialZone();
      setActiveZone(next);
      setActiveHotspotId(UNIVERSE_ZONES[next].hotspots[0]?.id ?? null);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Keyboard shortcuts for smooth spatial exploration (H = Zen Mode, Left/Right = Zone travel)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (typing || drawerMode || assistantOpen || selectedProject) return;

      if (e.key === 'h' || e.key === 'H') {
        setHudHidden((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSelectZone(getNextZoneId(activeZone));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectZone(getPrevZoneId(activeZone));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeZone, assistantOpen, drawerMode, handleSelectZone, selectedProject]);

  // Smooth wheel/trackpad rail progression across zones when no overlay/drawer is open
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (drawerMode || assistantOpen || selectedProject || hudHidden) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[aria-label$="inspector"], [aria-label*="layer controls"], nav')) {
        return;
      }
      if (Math.abs(e.deltaY) < 28) return;
      const now = Date.now();
      if (now - lastWheelNavRef.current < 850) return;
      lastWheelNavRef.current = now;
      handleSelectZone(e.deltaY > 0 ? getNextZoneId(activeZone) : getPrevZoneId(activeZone));
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [activeZone, assistantOpen, drawerMode, handleSelectZone, hudHidden, selectedProject]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-screen w-screen overflow-hidden bg-[#05070a] text-[#f2f5f8]">
        <a
          href="#accessible-index"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-[#2dd4bf] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#05070a]"
        >
          Skip to accessible portfolio summary
        </a>

        {/* ONE Shared Persistent 3D Engineering Universe */}
        <UniverseStage
          activeZone={activeZone}
          activeLayerIndex={activeLayerIndex}
          activeHotspotId={activeHotspotId}
          hudHidden={hudHidden}
          onSelectZone={handleSelectZone}
          onSelectHotspot={handleSelectHotspot}
        />

        {/* Compact Top Bar */}
        <UniverseHeader
          activeZone={activeZone}
          onSelectZone={handleSelectZone}
          onOpenArchive={() => setDrawerMode('archive')}
          onOpenAbout={() => setDrawerMode('about')}
        />

        {/* Contextual Unobstructed Zone Overlay */}
        <ZonePanel
          activeZone={activeZone}
          activeHotspotId={activeHotspotId}
          activeLayerIndex={activeLayerIndex}
          hudHidden={hudHidden}
          onSelectZone={handleSelectZone}
          onSelectHotspot={handleSelectHotspot}
          onSelectLayer={setActiveLayerIndex}
          onOpenArchive={() => setDrawerMode('archive')}
          onOpenAbout={() => setDrawerMode('about')}
          onOpenAssistant={() => setAssistantOpen(true)}
        />

        {/* Collapsible Bottom Spatial Navigation Dock */}
        <SpatialDock
          activeZone={activeZone}
          hudHidden={hudHidden}
          onSelectZone={handleSelectZone}
          onToggleHud={() => setHudHidden((prev) => !prev)}
        />

        {/* Slide-over Archive / Tech Matrix / About & Education Drawer */}
        <FacilityDrawer
          mode={drawerMode}
          onClose={() => setDrawerMode(null)}
          onSelectProject={(project) => {
            setDrawerMode(null);
            setSelectedProject(project);
          }}
          onNavigateTo3DZone={(zoneId) => handleSelectZone(zoneId)}
        />

        {/* Detailed Project Case Study Modal (for archive repositories) */}
        <ProjectModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onNavigateTo3DZone={(zoneId) => handleSelectZone(zoneId)}
        />

        {/* Preserved Gemini-powered Portfolio Assistant (/api/chat) */}
        <AIAssistant open={assistantOpen} onOpenChange={setAssistantOpen} />

        {/* Semantic, searchable, screen-reader accessible HTML index of all verified content */}
        <main id="accessible-index" className="sr-only">
          <h1>{identity.name} — {identity.role}</h1>
          <p>{identity.lead}</p>
          <p>
            Education: {identity.education.degree}, {identity.education.institution},{' '}
            {identity.education.city} (Expected graduation: {identity.education.expectedGraduation}).
          </p>
          <section>
            <h2>Projects</h2>
            {projects.map((p) => (
              <article key={p.id}>
                <h3>{p.title} — {p.subtitle}</h3>
                <p>{p.description}</p>
                <p>{p.architecture}</p>
                <p>{p.outcome}</p>
                <p>Stack: {p.stack.join(', ')}</p>
                <a href={p.sourceUrl}>GitHub Source for {p.title}</a>
                {p.liveUrl && <a href={p.liveUrl}>Live App for {p.title}</a>}
              </article>
            ))}
          </section>
          <section>
            <h2>Capabilities</h2>
            {capabilityLayers.map((c) => (
              <div key={c.id}>
                <h3>{c.title}</h3>
                <p>{c.summary}</p>
              </div>
            ))}
          </section>
          <section>
            <h2>Technology Stack</h2>
            {stackMatrix.map((s) => (
              <p key={s.layer}>{s.layer}: {s.technologies.join(', ')}</p>
            ))}
          </section>
          <section>
            <h2>Contact</h2>
            <a href={`mailto:${identity.email}`}>{identity.email}</a>
            <a href={identity.github}>GitHub</a>
            <a href={identity.linkedin}>LinkedIn</a>
            <a href={identity.resumeUrl}>Resume PDF</a>
          </section>
        </main>
      </div>
    </MotionConfig>
  );
}

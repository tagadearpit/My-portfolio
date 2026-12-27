import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, FileText } from 'lucide-react';
import { identity } from '../data/portfolio';
import { buildHeroCoreScene } from '../three/heroCoreScene';
import { ThreeCanvas } from './ThreeCanvas';

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const updateScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const height = Math.max(1, section.offsetHeight);
      scrollProgressRef.current = Math.max(0, Math.min(1, window.scrollY / height));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="hero-atmosphere lab-grid-surface relative overflow-x-clip border-b border-[#1a222e] pt-16"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-6 py-12 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* Left: Editorial Identity & Choreographed Typography */}
        <div className="relative z-10 lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-xs tracking-[0.12em] text-[#9aa6b5] uppercase font-mono-tabular"
          >
            <span>{identity.name}</span>
            <span aria-hidden="true" className="mx-2 text-[#2dd4bf]">·</span>
            <span>Full-Stack AI Engineer &amp; Hardware Developer</span>
          </motion.div>

          <motion.h1
            id="hero-heading"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 font-display text-[clamp(2.35rem,4.6vw,4.15rem)] font-semibold uppercase leading-[1.03] tracking-[-0.03em] text-[#f2f5f8]"
          >
            I build intelligent systems that move beyond the screen.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#9aa6b5] sm:text-lg"
          >
            I design and ship production-focused software where intelligent interfaces,
            secure backends, realtime infrastructure, and physical hardware work as one
            system.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <a
              href="#work"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#2dd4bf] px-6 py-2.5 text-sm font-semibold text-[#05070a] whitespace-nowrap transition-colors hover:bg-[#5eead4]"
            >
              <span>Explore My Work</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href={identity.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-[#263242] bg-[#0b0f14] px-5 py-2.5 text-sm font-medium text-[#f2f5f8] whitespace-nowrap transition-colors hover:border-[#2dd4bf]/60 hover:bg-[#121923]"
            >
              <FileText className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
              <span>Download Resume</span>
            </a>

            <div className="flex items-center gap-4 pl-1">
              <a
                href={identity.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1 text-sm text-[#9aa6b5] whitespace-nowrap transition-colors hover:text-[#2dd4bf]"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <a
                href={identity.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1 text-sm text-[#9aa6b5] whitespace-nowrap transition-colors hover:text-[#2dd4bf]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Restrained technical domain strip */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.36, duration: 0.6 }}
            className="mt-10 font-mono-tabular text-[11px] tracking-[0.1em] text-[#687484] uppercase"
          >
            Software · AI Systems · Realtime · Hardware · Nagpur, India
          </motion.p>
        </div>

        {/* Right: Interactive Three.js Intelligent Engineering Core */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.12, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:col-span-6"
        >
          <div className="relative aspect-[4/3] w-full sm:aspect-[5/4] lg:aspect-square">
            <ThreeCanvas
              eager
              ariaLabel="Interactive 3D intelligent engineering core with orbital rings and connected UI, API, AI, and IoT nodes"
              fallbackVariant="hero"
              scrollProgressRef={scrollProgressRef}
              buildScene={buildHeroCoreScene}
              className="h-full w-full"
            />
          </div>

          <div
            aria-hidden="true"
            className="mt-2 flex items-center justify-between px-2 font-mono-tabular text-[11px] text-[#687484]"
          >
            <span>UI · API · AI · IoT Core</span>
            <span>Interactive WebGL</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

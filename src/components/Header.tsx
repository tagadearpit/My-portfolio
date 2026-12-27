import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { identity, navigationLinks } from '../data/portfolio';

interface HeaderProps {
  activeSection: string;
}

export function Header({ activeSection }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
          scrolled
            ? 'border-b border-[#1a222e] bg-[#05070a]/96 shadow-[0_8px_32px_rgba(0,0,0,0.45)]'
            : 'border-b border-transparent bg-[#05070a]/85'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-6 px-6">
          {/* Zone 1: AT identity wordmark */}
          <a
            href="#home"
            aria-label="Arpit Tagade — Home"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#f2f5f8] transition-colors hover:text-[#2dd4bf]"
          >
            <span className="font-mono-tabular flex h-7 w-7 items-center justify-center rounded border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 text-[11px] font-semibold text-[#2dd4bf]">
              AT
            </span>
            <span className="font-display text-base font-semibold tracking-tight">
              {identity.name}
            </span>
          </a>

          {/* Zone 2: Smooth active-indicator navigation */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
            {navigationLinks.map((link) => {
              const id = link.href.slice(1);
              const isActive = activeSection === id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative px-3.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#f2f5f8]'
                      : 'text-[#9aa6b5] hover:text-[#f2f5f8]'
                  }`}
                >
                  <span className="relative z-10">{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-0 h-[1.5px] bg-[#2dd4bf]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Resume CTA + mobile trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={identity.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md bg-[#2dd4bf] px-4 py-2 text-xs font-semibold text-[#05070a] whitespace-nowrap shrink-0 transition-colors hover:bg-[#5eead4]"
            >
              <span>Resume</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#1a222e] bg-[#0b0f14] text-[#f2f5f8] transition-colors hover:border-[#2dd4bf]/60 md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-[#05070a] px-6 py-5 md:hidden"
          >
            <div className="flex h-12 items-center justify-between border-b border-[#1a222e] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="font-mono-tabular flex h-7 w-7 items-center justify-center rounded border border-[#2dd4bf]/45 bg-[#2dd4bf]/10 text-[11px] font-semibold text-[#2dd4bf]">
                  AT
                </span>
                <span className="font-display text-base font-semibold text-[#f2f5f8]">
                  {identity.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  menuButtonRef.current?.focus();
                }}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#1a222e] text-[#f2f5f8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile links" className="mt-8 flex flex-col gap-1">
              {navigationLinks.map((link, idx) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.04, duration: 0.22 }}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[52px] items-center justify-between border-b border-[#1a222e]/70 py-3 font-display text-2xl font-medium text-[#f2f5f8] transition-colors hover:text-[#2dd4bf]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="h-5 w-5 text-[#687484]" aria-hidden="true" />
                </motion.a>
              ))}
            </nav>

            <div className="mt-auto border-t border-[#1a222e] pt-6">
              <a
                href={identity.resumeUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#2dd4bf] px-5 py-3 text-sm font-semibold text-[#05070a]"
              >
                <span>Download Resume</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

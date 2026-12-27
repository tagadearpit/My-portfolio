import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { identity } from '../data/portfolio';

interface ContactSectionProps {
  onOpenAssistant: () => void;
}

export function ContactSection({ onOpenAssistant }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${identity.email}`;
    }
  };

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="lab-grid-surface py-24 lg:py-32"
      >
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-8"
            >
              <p className="font-mono-tabular text-xs text-[#2dd4bf]">05. Contact</p>
              <h2
                id="contact-heading"
                className="mt-4 max-w-3xl font-display text-[clamp(2rem,4vw,3.6rem)] font-semibold uppercase leading-[1.06] tracking-tight text-[#f2f5f8]"
              >
                Have a product, platform, or intelligent device worth building?
              </h2>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
                I&apos;m open to engineering discussions, collaboration, internships, and
                opportunities involving full-stack engineering, AI integration, real-time
                platforms, and hardware-connected systems.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <a
                  href={`mailto:${identity.email}`}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#2dd4bf] px-6 py-2.5 text-sm font-semibold text-[#05070a] whitespace-nowrap transition-colors hover:bg-[#5eead4]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Send Email</span>
                </a>

                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-md border border-[#263242] bg-[#0b0f14] px-5 py-2.5 text-sm font-medium text-[#f2f5f8] whitespace-nowrap transition-colors hover:border-[#2dd4bf]/60"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
                      <span>Copied address</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-[#9aa6b5]" aria-hidden="true" />
                      <span>Copy {identity.email}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>

            <div className="flex flex-col border-t border-[#1a222e] pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
              <a
                href={identity.github}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[46px] items-center justify-between border-b border-[#1a222e] py-2 text-sm text-[#cbd5e1] transition-colors hover:text-[#2dd4bf]"
              >
                <span>GitHub (@{identity.handle})</span>
                <ArrowUpRight className="h-4 w-4 text-[#687484]" aria-hidden="true" />
              </a>
              <a
                href={identity.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[46px] items-center justify-between border-b border-[#1a222e] py-2 text-sm text-[#cbd5e1] transition-colors hover:text-[#2dd4bf]"
              >
                <span>LinkedIn</span>
                <ArrowUpRight className="h-4 w-4 text-[#687484]" aria-hidden="true" />
              </a>
              <a
                href={identity.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[46px] items-center justify-between border-b border-[#1a222e] py-2 text-sm text-[#cbd5e1] transition-colors hover:text-[#2dd4bf]"
              >
                <span>Resume (PDF)</span>
                <ArrowUpRight className="h-4 w-4 text-[#687484]" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={onOpenAssistant}
                className="flex min-h-[46px] items-center justify-between py-2 text-left text-sm text-[#cbd5e1] transition-colors hover:text-[#2dd4bf]"
              >
                <span>Ask Portfolio Assistant</span>
                <ArrowUpRight className="h-4 w-4 text-[#687484]" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1a222e] bg-[#05070a] py-8">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#687484] sm:flex-row sm:items-center">
          <p>
            © 2026 {identity.name} · Systems in Motion · {identity.location}
          </p>
          <p>
            Verified projects via GitHub ·{' '}
            <a
              href={identity.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#9aa6b5] underline underline-offset-4 hover:text-[#2dd4bf]"
            >
              Arpit-Tagade-Resume.pdf
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}

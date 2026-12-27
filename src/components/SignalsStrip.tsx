import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { engineeringFlow, verifiedMetrics } from '../data/portfolio';

export function SignalsStrip() {
  return (
    <section
      aria-label="Engineering signals"
      className="border-b border-[#1a222e] bg-[#070a0f]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-6 py-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-3 gap-6 sm:gap-12">
          {verifiedMetrics.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col"
            >
              <span className="font-display tabular-nums text-3xl font-semibold tracking-tight text-[#f2f5f8] sm:text-4xl">
                {metric.value}
              </span>
              <span className="mt-1 text-xs text-[#9aa6b5] sm:text-sm">
                {metric.label}
              </span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, x: 12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center gap-2.5 border-t border-[#1a222e] pt-6 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0"
        >
          {engineeringFlow.map((step, idx) => (
            <div key={step} className="flex items-center gap-2.5">
              <span className="font-mono-tabular text-xs font-medium tracking-[0.08em] text-[#2dd4bf]">
                {step}
              </span>
              {idx < engineeringFlow.length - 1 && (
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#475569]"
                  aria-hidden="true"
                />
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

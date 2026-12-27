import { motion } from 'framer-motion';
import { stackMatrix } from '../data/portfolio';

export function TechMatrixSection() {
  return (
    <section
      aria-labelledby="tech-matrix-heading"
      className="border-b border-[#1a222e] bg-[#070a0f] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono-tabular text-xs text-[#2dd4bf]">03. Technology Matrix</p>
            <h2
              id="tech-matrix-heading"
              className="mt-3 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-semibold tracking-tight text-[#f2f5f8]"
            >
              Core stack across five engineering domains.
            </h2>
          </div>
          <p className="text-xs text-[#687484]">
            No arbitrary percentages · Verified via active builds
          </p>
        </div>

        <div className="mt-12 divide-y divide-[#1a222e] border-y border-[#1a222e]">
          {stackMatrix.map((row, idx) => (
            <motion.div
              key={row.layer}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ delay: idx * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 gap-3 py-6 md:grid-cols-12 md:items-baseline md:gap-6"
            >
              <div className="flex items-baseline gap-3 md:col-span-3">
                <span className="font-mono-tabular text-xs text-[#2dd4bf]">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-lg font-medium text-[#f2f5f8]">
                  {row.layer}
                </h3>
              </div>

              <p className="font-mono-tabular text-xs leading-relaxed text-[#cbd5e1] md:col-span-5">
                {row.technologies.join(' · ')}
              </p>

              <p className="text-sm text-[#9aa6b5] md:col-span-4">{row.focus}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

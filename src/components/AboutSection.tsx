import { motion } from 'framer-motion';
import { engineeringPrinciples, identity } from '../data/portfolio';

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="border-b border-[#1a222e] py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12">
          {/* About & Education */}
          <div className="lg:col-span-5">
            <p className="font-mono-tabular text-xs text-[#2dd4bf]">04. About &amp; Education</p>
            <h2
              id="about-heading"
              className="mt-3 font-display text-[clamp(1.9rem,3.3vw,2.9rem)] font-semibold leading-[1.08] tracking-tight text-[#f2f5f8]"
            >
              Building deployable software and tangible hardware.
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
              I am an Artificial Intelligence and Data Science student in Nagpur focused on
              turning ideas into reliable, production-oriented systems. My work spans
              AI-powered applications, secure Java and Node.js backends, real-time
              communication platforms, software architecture, and ESP32 hardware
              integration.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#9aa6b5]">
              AI applications · Secure backend systems · Real-time communication ·
              Embedded devices · Software architecture · Hardware integration
            </p>

            {/* Education */}
            <div className="mt-10 rounded-xl border border-[#1a222e] bg-[#0b0f14] p-6">
              <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#2dd4bf]">
                Education
              </p>
              <p className="mt-2 font-display text-lg font-semibold text-[#f2f5f8]">
                {identity.education.degree}
              </p>
              <p className="mt-1 text-sm text-[#cbd5e1]">
                {identity.education.institution}
              </p>
              <p className="mt-1.5 font-mono-tabular text-xs text-[#687484]">
                {identity.education.city} · Expected completion: {identity.education.expectedGraduation}
              </p>
            </div>
          </div>

          {/* Engineering Principles */}
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-xs text-[#687484] uppercase tracking-wider">
              Engineering Principles
            </p>
            <div className="mt-5 divide-y divide-[#1a222e] border-y border-[#1a222e]">
              {engineeringPrinciples.map((principle, idx) => (
                <motion.div
                  key={principle.index}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={{ delay: idx * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="grid grid-cols-1 gap-3 py-8 sm:grid-cols-12"
                >
                  <span className="font-mono-tabular text-xs text-[#2dd4bf] sm:col-span-2 sm:pt-1">
                    {principle.index}.
                  </span>
                  <div className="sm:col-span-10">
                    <h3 className="font-display text-2xl font-semibold text-[#f2f5f8]">
                      {principle.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#9aa6b5] sm:text-base">
                      {principle.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

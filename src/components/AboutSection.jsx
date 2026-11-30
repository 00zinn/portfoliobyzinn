import React from 'react';
import {
  User,
  GraduationCap,
  MapPin,
  Sparkles,
  Code2,
  Cpu,
  Lightbulb,
} from 'lucide-react';
import { translations } from '../data/translations';
import { LangTypeText } from './LangTypeText';
import { ScrollReveal } from './ScrollReveal';
import { AuroraMascot } from './AuroraMascot';

const PROFILE_ICONS = [User, GraduationCap, MapPin, Sparkles];
const SKILL_ICONS = [Code2, Cpu, Lightbulb];

export function AboutSection({ t = translations.vi }) {
  return (
    <section
      id="about"
      className="relative overflow-x-clip py-24 sm:py-28 scroll-mt-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal className="mb-14 flex flex-col items-start sm:mb-16">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
            <LangTypeText text={t.about.heading} />
          </h2>

          <p className="mt-4 max-w-2xl font-sans text-sm leading-relaxed text-[#999999] sm:text-base">
            <LangTypeText text={t.about.subtitle} />
          </p>
        </ScrollReveal>

        {/* Profile Cards + AI Companion Aurora Mascot Spotlight */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Education & Profile Dark Grid Cards + AI Workflow Block */}
          <div className="flex flex-col gap-5 lg:col-span-7">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {t.about.profileCards.map((item, idx) => {
                const Icon = PROFILE_ICONS[idx % PROFILE_ICONS.length];
                return (
                  <ScrollReveal
                    key={item.id}
                    variant="bounce"
                    delay={idx * 0.08}
                    className="h-full"
                  >
                    <div className="group h-full rounded-2xl border border-white/[0.14] bg-[#141414] p-5 transition-colors duration-300 hover:border-white/30">
                      <div className="mb-3 flex items-center justify-between">
                        <span className="font-mono text-xs uppercase tracking-wider text-[#999999]">
                          <LangTypeText text={item.label} />
                        </span>
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.14] bg-[#0a0a0a] text-white transition-colors duration-300 group-hover:border-white/30">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </div>
                      </div>

                      <p className="font-sans text-sm font-medium leading-snug text-white sm:text-base">
                        <LangTypeText text={item.value} />
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>

            {/* AI Workflow Introduction Card */}
            <ScrollReveal
              variant="bounce"
              delay={t.about.profileCards.length * 0.08}
            >
              <div className="rounded-2xl border border-white/[0.14] bg-[#141414] p-6 sm:p-7">
                <h3 className="text-lg sm:text-xl md:text-2xl font-display font-semibold tracking-tight text-white hover:text-neutral-300 transition-colors duration-300">
                  <LangTypeText text={t.about.aiCard.title} />
                </h3>

                <p className="mt-3 font-sans text-sm leading-relaxed text-[#999999] sm:text-base">
                  <LangTypeText text={t.about.aiCard.description} />
                </p>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: AI Companion Aurora Mascot (clean, no caption) */}
          <ScrollReveal
            delay={0.1}
            className="relative flex flex-col items-center justify-center py-6 lg:col-span-5 lg:py-10"
          >
            <AuroraMascot />
          </ScrollReveal>
        </div>

        {/* 3 Core Skill Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3 lg:mt-16">
          {t.about.skills.map((card, idx) => {
            const Icon = SKILL_ICONS[idx % SKILL_ICONS.length];
            return (
              <ScrollReveal
                key={card.id}
                variant="bounce"
                delay={idx * 0.08}
                className="h-full"
              >
                <article className="group flex h-full flex-col rounded-2xl border border-white/[0.14] bg-[#141414] p-6 transition-colors duration-300 hover:border-white/30 sm:p-7">
                  <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.14] bg-[#0a0a0a] text-white transition-colors duration-300 group-hover:border-white/35">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>

                  <h3 className="text-xl sm:text-2xl font-display font-semibold tracking-tight text-white hover:text-neutral-300 transition-colors duration-300">
                    <LangTypeText text={card.title} />
                  </h3>

                  <div className="mt-2 font-mono text-xs text-[#888888]">
                    <LangTypeText text={card.subtitle} />
                  </div>

                  <p className="mt-4 font-sans text-sm leading-relaxed text-[#999999]">
                    <LangTypeText text={card.description} />
                  </p>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AboutSection;

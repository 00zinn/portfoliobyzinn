import React, { useEffect, useRef, useState } from 'react';
import { translations } from '../data/translations';
import { GradientBlinds } from './GradientBlinds';
import { GlowCTAButton } from './GlowCTAButton';
import { HandDrawnUnderline } from './HandDrawnUnderline';
import { TypingText } from './TypingText';
import { LangTypeText } from './LangTypeText';
import { LanyardIDCard } from './LanyardIDCard';

export function HeroSection({
  lang = 'vi',
  t = translations.vi,
  isRevealed = true,
  introDone = false,
}) {
  const sectionRef = useRef(null);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (e) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mq.matches);

    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  const hideBeforeIntro = !introDone && !prefersReducedMotion ? 'opacity-0' : '';

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center overflow-x-clip pt-36 pb-16 sm:pt-40 lg:pt-44"
    >
      {/* Full-bleed WebGL GradientBlinds Background */}
      <div
        className="pointer-events-none absolute inset-0 z-0 opacity-40"
        aria-hidden="true"
      >
        <GradientBlinds
          gradientColors={['#27272a', '#52525b', '#0a0a0a']}
          angle={-15}
          noise={0.2}
          blindCount={18}
          blindMinWidth={45}
          spotlightRadius={0.65}
          spotlightSoftness={0.9}
          spotlightOpacity={0.85}
          mouseDampening={0.12}
          distortAmount={1.5}
          shineDirection="left"
          mixBlendMode="lighten"
          paused={prefersReducedMotion}
        />
      </div>

      {/* Seamless Bottom Dissolve into #about */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-36 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center px-4 sm:px-6 lg:px-8">
        <div className="grid w-full grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-10">
          {/* Left Column: TypingText H1, Sub-label, Bio, Skills & CTAs */}
          <div className="flex flex-col items-start lg:col-span-7">
            {/* Main 2-Line H1: Line 1 TypingText + Line 2 LangTypeText mounted from start */}
            <h1 className="flex w-full flex-col items-start font-display text-[1.9rem] font-bold tracking-tight leading-[1.18] sm:text-5xl lg:text-[3.15rem] xl:text-[3.45rem]">
              <TypingText
                text="Nguyễn Tô Win"
                speed={50}
                startWhen={isRevealed}
                className="text-white"
              />
              <span
                data-intro-hero-sub
                className={`inline-block min-h-[1.1em] text-[#888888] ${hideBeforeIntro}`}
              >
                <LangTypeText text={t.hero.roleLine} />
              </span>
            </h1>

            {/* Secondary Monospace Sub-label mounted with LangTypeText from start */}
            <div
              data-intro-hero-sub
              className={`mt-4 inline-flex min-h-[1.5rem] items-center font-mono text-xs tracking-wider text-[#888888] sm:text-sm ${hideBeforeIntro}`}
            >
              <LangTypeText text={t.hero.subLabel} />
            </div>

            {/* Bio Paragraph: Normal inline <p> with seamless HandDrawnUnderline & GSAP Blur-In */}
            <p
              data-intro-bio
              className={`mt-6 max-w-xl font-sans text-base leading-relaxed text-[#999999] sm:text-lg ${hideBeforeIntro}`}
            >
              <LangTypeText text={t.hero.bioPart1} />
              <HandDrawnUnderline className="font-medium text-white">
                <LangTypeText text={t.hero.bioHighlight1} />
              </HandDrawnUnderline>
              <LangTypeText text={t.hero.bioPart2} />
              <HandDrawnUnderline className="font-medium text-white">
                <LangTypeText text={t.hero.bioHighlight2} />
              </HandDrawnUnderline>
              <LangTypeText text={t.hero.bioPart3} />
            </p>

            {/* Skill Tags Row */}
            <div
              aria-label={lang === 'en' ? 'Core skills' : 'Kỹ năng trọng tâm'}
              className="mt-7 flex flex-wrap items-center gap-2.5"
            >
              {t.hero.skills.map((tag, idx) => (
                <span
                  key={idx}
                  data-intro-skill
                  className={`rounded-lg border border-white/[0.14] bg-[#141414] px-3.5 py-1.5 font-mono text-xs font-medium text-[#e5e5e5] transition-colors duration-200 hover:border-white/30 hover:text-white ${hideBeforeIntro}`}
                >
                  <LangTypeText text={tag} />
                </span>
              ))}
            </div>

            {/* Action Buttons Row */}
            <div className="mt-8 flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
              <div
                data-intro-cta
                className={`flex sm:inline-flex will-change-transform ${hideBeforeIntro}`}
              >
                <GlowCTAButton
                  href="#portfolio"
                  variant="primary"
                  className="w-full sm:w-auto"
                >
                  <LangTypeText text={t.hero.primaryCta} />
                </GlowCTAButton>
              </div>
              <div
                data-intro-cta
                className={`flex sm:inline-flex will-change-transform ${hideBeforeIntro}`}
              >
                <GlowCTAButton
                  href="#contact"
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  <LangTypeText text={t.hero.secondaryCta} />
                </GlowCTAButton>
              </div>
            </div>
          </div>

          {/* Right Column: Step 3 Entrance 3D Hanging Lanyard ID Card */}
          <div className="relative flex w-full items-start justify-center lg:col-span-5 lg:justify-end">
            <LanyardIDCard
              revealReady={isRevealed}
              avatarSrc="/avatar.jpg"
              fallbackSrc="/avatar-placeholder.svg"
              name={t.lanyard.name}
              role={t.lanyard.role}
              subLabel={t.lanyard.subLabel}
              schoolLabel={t.lanyard.schoolLabel}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;

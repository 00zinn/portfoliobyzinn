import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { translations } from './data/translations';
import { LoadingScreen } from './components/LoadingScreen';
import { CascadingDotsCursor } from './components/CascadingDotsCursor';
import { PillNav } from './components/PillNav';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ContactSection } from './components/ContactSection';

export function App() {
  const [lang, setLang] = useState('vi');
  const [isLoaded, setIsLoaded] = useState(false);
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const appRef = useRef(null);
  const hasPlayedIntroRef = useRef(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Sequenced GSAP opening timeline immediately after LoadingScreen finishes
  useEffect(() => {
    const appEl = appRef.current;
    if (!appEl || !isLoaded || hasPlayedIntroRef.current) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    hasPlayedIntroRef.current = true;

    if (prefersReducedMotion) {
      setIntroDone(true);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const navCluster = appEl.querySelector('[data-intro-nav-cluster]');
      const navItems = appEl.querySelectorAll('[data-intro-nav-item]');
      const subItems = appEl.querySelectorAll('[data-intro-hero-sub]');
      const bioEl = appEl.querySelector('[data-intro-bio]');
      const skillTags = appEl.querySelectorAll('[data-intro-skill]');
      const ctaButtons = appEl.querySelectorAll('[data-intro-cta]');

      const tl = gsap.timeline({
        onComplete: () => {
          setIntroDone(true);
        },
      });

      // 1. PillNav + VI / EN cluster bounce-drop & menu items stagger
      if (navCluster) {
        tl.fromTo(
          navCluster,
          { y: -36, opacity: 0, scale: 0.94 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            ease: 'back.out(1.5)',
          },
          0
        );
      }

      if (navItems.length > 0) {
        tl.fromTo(
          navItems,
          { opacity: 0, y: -12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.06,
            ease: 'back.out(1.5)',
          },
          0.12
        );
      }

      // 2. Hero Subtitle & Sub-label smooth blur-in
      if (subItems.length > 0) {
        tl.fromTo(
          subItems,
          { opacity: 0, filter: 'blur(6px)', y: 10 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            duration: 0.55,
            stagger: 0.12,
            ease: 'power3.out',
          },
          0.42
        );
      }

      // 3. Hero Bio Paragraph smooth GSAP Blur-In (no flex splitting, natural inline flow)
      if (bioEl) {
        tl.fromTo(
          bioEl,
          { opacity: 0, filter: 'blur(8px)', y: 12 },
          {
            opacity: 1,
            filter: 'blur(0px)',
            y: 0,
            duration: 0.7,
            ease: 'power3.out',
          },
          '-=0.25'
        );
      }

      // 4. Hero Skill Tags & CTA Buttons
      if (skillTags.length > 0) {
        tl.fromTo(
          skillTags,
          { opacity: 0, scale: 0.8, y: 16 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: 'back.out(1.8)',
          },
          '-=0.35'
        );
      }

      if (ctaButtons.length > 0) {
        tl.fromTo(
          ctaButtons,
          { opacity: 0, y: 20, scale: 0.92 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'back.out(1.5)',
          },
          '-=0.25'
        );
      }
    }, appEl);

    return () => ctx.revert();
  }, [isLoaded]);

  // Clear inline animation styles cleanly after React removes initial opacity-0 classes
  useEffect(() => {
    const appEl = appRef.current;
    if (!introDone || !appEl) return;
    const targets = appEl.querySelectorAll(
      '[data-intro-nav-cluster], [data-intro-nav-item], [data-intro-hero-sub], [data-intro-bio], [data-intro-skill], [data-intro-cta]'
    );
    if (targets.length > 0) {
      gsap.set(targets, { clearProps: 'transform,opacity,filter' });
    }
    window.dispatchEvent(new Event('resize'));
  }, [introDone]);

  const handleToggleLang = () => {
    setLang((current) => (current === 'vi' ? 'en' : 'vi'));
  };

  const t = translations[lang] || translations.vi;

  return (
    <div
      ref={appRef}
      className="relative min-h-screen w-full overflow-x-clip bg-transparent text-white selection:bg-white/20 selection:text-white"
    >
      {/* Minimalist Dark Grid Loading Curtain (triggers opening timeline on completion) */}
      <LoadingScreen onComplete={() => setIsLoaded(true)} />

      {/* Additive Pure JS + CSS Cascading Dots Cursor */}
      <CascadingDotsCursor />

      {/* Step 1 Entrance: +20% Scaled Pill Navigation + VI/EN Switcher */}
      <PillNav
        items={t.nav}
        lang={lang}
        onToggleLang={handleToggleLang}
        revealReady={isLoaded}
        introDone={introDone}
        baseColor="#ffffff"
        pillColor="#141414"
        pillTextColor="#e5e5e5"
        hoveredPillTextColor="#0a0a0a"
      />

      {/* Main Single-Page Portfolio Sections */}
      <main className="relative z-10 overflow-x-clip">
        <HeroSection
          lang={lang}
          t={t}
          isRevealed={isLoaded}
          introDone={introDone}
        />
        <AboutSection t={t} />
        <ProjectsSection lang={lang} t={t} />
        <ContactSection t={t} />
      </main>
    </div>
  );
}

export default App;

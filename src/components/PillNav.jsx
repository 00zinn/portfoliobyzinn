import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Terminal } from 'lucide-react';
import gsap from 'gsap';
import { LangTypeText } from './LangTypeText';

const DEFAULT_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Portfolio', href: '#portfolio' },
  { label: 'Contact', href: '#contact' },
];

export function PillNav({
  items = DEFAULT_ITEMS,
  baseColor = '#ffffff',
  pillColor = '#141414',
  pillTextColor = '#e5e5e5',
  hoveredPillTextColor = '#0a0a0a',
  lang = 'vi',
  onToggleLang,
  revealReady = true,
  introDone = false,
  className = '',
}) {
  const [activeHref, setActiveHref] = useState(items[0]?.href || '#home');
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerRef = useRef(null);
  const barWrapRef = useRef(null);
  const logoLinkRef = useRef(null);
  const logoIconRef = useRef(null);
  const navShellRef = useRef(null);
  const langBtnRef = useRef(null);
  const langCircleRef = useRef(null);
  const langLabelRef = useRef(null);
  const langHoverLabelRef = useRef(null);
  const langTlRef = useRef(null);
  const isLangHoveredRef = useRef(false);
  const mobileBtnRef = useRef(null);
  const mobileMenuRef = useRef(null);
  const hamburgerTopRef = useRef(null);
  const hamburgerBottomRef = useRef(null);

  const pillRefs = useRef([]);
  const circleRefs = useRef([]);
  const labelRefs = useRef([]);
  const hoverLabelRefs = useRef([]);
  const dotRefs = useRef([]);
  const tlRefs = useRef([]);
  const reducedMotionRef = useRef(false);
  const hasRevealedRef = useRef(false);

  const measureAndBuildTimelines = useCallback(() => {
    const isReduced = reducedMotionRef.current;

    items.forEach((_, index) => {
      const pill = pillRefs.current[index];
      const circle = circleRefs.current[index];
      const label = labelRefs.current[index];
      const hoverLabel = hoverLabelRefs.current[index];
      const dot = dotRefs.current[index];

      if (!pill || !circle || !label || !hoverLabel) return;

      tlRefs.current[index]?.kill();

      const w = pill.offsetWidth;
      const h = pill.offsetHeight;
      if (w === 0 || h === 0) return;

      const R = ((w * w) / 4 + h * h) / (2 * h);
      const D = Math.ceil(2 * R) + 2;
      const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
      const originY = D - delta;

      circle.style.width = `${D}px`;
      circle.style.height = `${D}px`;
      circle.style.bottom = `-${delta}px`;

      gsap.set(circle, {
        xPercent: -50,
        scale: 0,
        transformOrigin: `50% ${originY}px`,
      });
      gsap.set(label, { y: 0, opacity: 1 });
      gsap.set(hoverLabel, { y: h + 12, opacity: 0 });
      if (dot) {
        gsap.set(dot, { backgroundColor: baseColor });
      }

      if (isReduced) {
        tlRefs.current[index] = null;
        return;
      }

      const tl = gsap.timeline({ paused: true });
      tl.to(
        circle,
        {
          scale: 1.22,
          xPercent: -50,
          duration: 0.38,
          ease: 'power3.out',
          overwrite: 'auto',
        },
        0
      )
        .to(
          label,
          {
            y: -(h + 8),
            duration: 0.38,
            ease: 'power3.out',
            overwrite: 'auto',
          },
          0
        )
        .fromTo(
          hoverLabel,
          { y: h + 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            ease: 'power3.out',
            overwrite: 'auto',
          },
          0
        );

      if (dot) {
        tl.to(
          dot,
          {
            backgroundColor: hoveredPillTextColor,
            duration: 0.25,
            ease: 'power2.out',
          },
          0.05
        );
      }

      tlRefs.current[index] = tl;
    });

    // Build identical white rising hover-circle timeline for the VI / EN button
    const langBtn = langBtnRef.current;
    const langCircle = langCircleRef.current;
    const langLabel = langLabelRef.current;
    const langHoverLabel = langHoverLabelRef.current;

    if (langBtn && langCircle && langLabel && langHoverLabel) {
      langTlRef.current?.kill();

      const lw = langBtn.offsetWidth;
      const lh = langBtn.offsetHeight;
      if (lw > 0 && lh > 0) {
        const lR = ((lw * lw) / 4 + lh * lh) / (2 * lh);
        const lD = Math.ceil(2 * lR) + 2;
        const lDelta =
          Math.ceil(lR - Math.sqrt(Math.max(0, lR * lR - (lw * lw) / 4))) + 1;
        const lOriginY = lD - lDelta;

        langCircle.style.width = `${lD}px`;
        langCircle.style.height = `${lD}px`;
        langCircle.style.bottom = `-${lDelta}px`;

        gsap.set(langCircle, {
          xPercent: -50,
          scale: 0,
          transformOrigin: `50% ${lOriginY}px`,
        });
        gsap.set(langLabel, { y: 0, opacity: 1 });
        gsap.set(langHoverLabel, { y: lh + 12, opacity: 0 });

        if (isReduced) {
          langTlRef.current = null;
        } else {
          const langTl = gsap.timeline({ paused: true });
          langTl
            .to(
              langCircle,
              {
                scale: 1.2,
                xPercent: -50,
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
              },
              0
            )
            .to(
              langLabel,
              {
                y: -(lh + 8),
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
              },
              0
            )
            .fromTo(
              langHoverLabel,
              { y: lh + 12, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.4,
                ease: 'power3.out',
                overwrite: 'auto',
              },
              0
            );
          langTlRef.current = langTl;
          if (isLangHoveredRef.current) {
            langTl.progress(1);
          }
        }
      }
    }
  }, [items, baseColor, hoveredPillTextColor]);

  // Layout measurement and resize handling
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
      if (e.matches && barWrapRef.current) {
        gsap.set(barWrapRef.current, { opacity: 1, y: 0 });
      }
      measureAndBuildTimelines();
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', handleMotionChange);
    } else {
      mq.addListener(handleMotionChange);
    }

    measureAndBuildTimelines();

    let fontReadyCancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!fontReadyCancelled) {
          measureAndBuildTimelines();
        }
      });
    }

    const handleResize = () => {
      measureAndBuildTimelines();
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      fontReadyCancelled = true;
      window.removeEventListener('resize', handleResize);
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleMotionChange);
      } else {
        mq.removeListener(handleMotionChange);
      }
      tlRefs.current.forEach((tl) => tl?.kill());
      tlRefs.current = [];
      langTlRef.current?.kill();
      langTlRef.current = null;
    };
  }, [measureAndBuildTimelines]);

  // Re-measure pill geometry once opening entrance completes
  useEffect(() => {
    if (!introDone) return undefined;
    const rafId = window.requestAnimationFrame(() => {
      measureAndBuildTimelines();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [introDone, measureAndBuildTimelines]);

  // Re-measure pill geometry whenever language or items change (and after LangTypeText finishes)
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      measureAndBuildTimelines();
    });
    const settleTimer = window.setTimeout(() => {
      measureAndBuildTimelines();
    }, 900);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
    };
  }, [lang, items, measureAndBuildTimelines]);

  // Track active section via IntersectionObserver + passive scroll fallback
  useEffect(() => {
    const sectionIds = items
      .map((item) => (item.href?.startsWith('#') ? item.href.slice(1) : null))
      .filter(Boolean);

    if (sectionIds.length === 0) return undefined;

    let observer = null;
    const visibleRatios = new Map();

    const attachObserver = () => {
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              visibleRatios.set(entry.target.id, entry.intersectionRatio);
            } else {
              visibleRatios.delete(entry.target.id);
            }
          });

          if (visibleRatios.size > 0) {
            let bestId = null;
            let bestRatio = -1;
            visibleRatios.forEach((ratio, id) => {
              if (ratio > bestRatio) {
                bestRatio = ratio;
                bestId = id;
              }
            });
            if (bestId) {
              setActiveHref(`#${bestId}`);
            }
          }
        },
        {
          rootMargin: '-20% 0px -45% 0px',
          threshold: [0, 0.15, 0.35, 0.6],
        }
      );

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    };

    attachObserver();
    const retryTimer = window.setTimeout(attachObserver, 350);

    const handleScroll = () => {
      if (window.scrollY < 80 && sectionIds[0]) {
        setActiveHref(`#${sectionIds[0]}`);
        return;
      }
      const viewportTrigger = window.scrollY + window.innerHeight * 0.35;
      let matched = null;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= viewportTrigger) {
          matched = `#${id}`;
        }
      }
      if (matched) {
        setActiveHref(matched);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.clearTimeout(retryTimer);
      window.removeEventListener('scroll', handleScroll);
      observer?.disconnect();
    };
  }, [items]);

  // Mobile menu GSAP animation + Escape key listener
  useEffect(() => {
    const menu = mobileMenuRef.current;
    const topBar = hamburgerTopRef.current;
    const bottomBar = hamburgerBottomRef.current;
    const isReduced = reducedMotionRef.current;

    if (topBar && bottomBar) {
      if (mobileOpen) {
        gsap.to(topBar, {
          y: 4,
          rotate: 45,
          duration: isReduced ? 0 : 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
        gsap.to(bottomBar, {
          y: -4,
          rotate: -45,
          duration: isReduced ? 0 : 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      } else {
        gsap.to(topBar, {
          y: 0,
          rotate: 0,
          duration: isReduced ? 0 : 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
        gsap.to(bottomBar, {
          y: 0,
          rotate: 0,
          duration: isReduced ? 0 : 0.25,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    }

    if (menu) {
      if (mobileOpen) {
        gsap.set(menu, { display: 'block', pointerEvents: 'auto' });
        if (isReduced) {
          gsap.set(menu, { opacity: 1, y: 0, scale: 1 });
        } else {
          gsap.fromTo(
            menu,
            { opacity: 0, y: -10, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.28,
              ease: 'power3.out',
              overwrite: 'auto',
            }
          );
        }
      } else if (isReduced) {
        gsap.set(menu, { opacity: 0, display: 'none', pointerEvents: 'none' });
      } else {
        gsap.to(menu, {
          opacity: 0,
          y: -8,
          scale: 0.97,
          duration: 0.2,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: () => {
            if (mobileMenuRef.current) {
              gsap.set(mobileMenuRef.current, {
                display: 'none',
                pointerEvents: 'none',
              });
            }
          },
        });
      }
    }

    if (!mobileOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleLogoEnter = () => {
    if (reducedMotionRef.current || !logoIconRef.current) return;
    gsap.fromTo(
      logoIconRef.current,
      { rotate: 0 },
      {
        rotate: 360,
        duration: 0.9,
        ease: 'elastic.out(1, 0.5)',
        overwrite: 'auto',
      }
    );
  };

  const handlePillEnter = (index) => {
    if (reducedMotionRef.current) {
      const circle = circleRefs.current[index];
      const label = labelRefs.current[index];
      const hoverLabel = hoverLabelRefs.current[index];
      if (circle) gsap.set(circle, { scale: 1.22, xPercent: -50 });
      if (label) gsap.set(label, { opacity: 0 });
      if (hoverLabel) gsap.set(hoverLabel, { y: 0, opacity: 1 });
      return;
    }
    tlRefs.current[index]?.play();
  };

  const handlePillLeave = (index) => {
    if (reducedMotionRef.current) {
      const circle = circleRefs.current[index];
      const label = labelRefs.current[index];
      const hoverLabel = hoverLabelRefs.current[index];
      if (circle) gsap.set(circle, { scale: 0, xPercent: -50 });
      if (label) gsap.set(label, { opacity: 1, y: 0 });
      if (hoverLabel) gsap.set(hoverLabel, { opacity: 0 });
      return;
    }
    tlRefs.current[index]?.reverse();
  };

  const handleLangEnter = () => {
    isLangHoveredRef.current = true;
    if (reducedMotionRef.current) {
      if (langCircleRef.current) {
        gsap.set(langCircleRef.current, { scale: 1.2, xPercent: -50 });
      }
      if (langLabelRef.current) gsap.set(langLabelRef.current, { opacity: 0 });
      if (langHoverLabelRef.current) {
        gsap.set(langHoverLabelRef.current, { y: 0, opacity: 1 });
      }
      return;
    }
    langTlRef.current?.play();
  };

  const handleLangLeave = () => {
    isLangHoveredRef.current = false;
    if (reducedMotionRef.current) {
      if (langCircleRef.current) {
        gsap.set(langCircleRef.current, { scale: 0, xPercent: -50 });
      }
      if (langLabelRef.current) {
        gsap.set(langLabelRef.current, { opacity: 1, y: 0 });
      }
      if (langHoverLabelRef.current) {
        gsap.set(langHoverLabelRef.current, { opacity: 0 });
      }
      return;
    }
    langTlRef.current?.reverse();
  };

  const handleNavClick = (href) => {
    setActiveHref(href);
    setMobileOpen(false);
  };

  const normalizedLang = String(lang || 'vi').toLowerCase();

  return (
    <header
      ref={headerRef}
      style={{
        '--nav-h': '58px',
        '--logo-size': '48px',
        '--pill-pad-x': '24px',
        '--pill-gap': '8px',
      }}
      className={`fixed top-4 left-0 right-0 z-[1000] px-4 pointer-events-none font-mono ${className}`}
    >
      <div
        ref={barWrapRef}
        data-intro-nav-cluster
        className={`mx-auto max-w-fit flex items-center justify-center gap-2.5 pointer-events-auto will-change-transform ${
          !introDone && !reducedMotionRef.current ? 'opacity-0' : ''
        }`}
      >
        {/* +20% Shell Container housing 48px Logo Icon Button & Desktop Nav Pills */}
        <div
          style={{
            height: 'var(--nav-h)',
            backgroundColor: pillColor,
          }}
          className="flex items-center gap-[8px] px-[5px] rounded-full border border-white/[0.14] shadow-[0_10px_34px_rgba(0,0,0,0.6)] backdrop-blur-md"
        >
          {/* 48px x 48px Terminal Home Button (no brand text) */}
          <a
            ref={logoLinkRef}
            href="#home"
            onClick={() => handleNavClick('#home')}
            onMouseEnter={handleLogoEnter}
            aria-label="Home"
            style={{
              width: 'var(--logo-size)',
              height: 'var(--logo-size)',
              color: baseColor,
            }}
            className="inline-flex items-center justify-center rounded-full bg-white/[0.06] border border-white/[0.12] transition-colors duration-200 hover:bg-white/[0.12] hover:border-white/30 shrink-0 outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          >
            <span
              ref={logoIconRef}
              style={{ color: baseColor }}
              className="inline-flex items-center justify-center will-change-transform"
            >
              <Terminal size={24} strokeWidth={2.1} />
            </span>
          </a>

          {/* Desktop Pill Links */}
          <nav
            ref={navShellRef}
            aria-label="Primary navigation"
            className="hidden md:flex items-center h-full pr-[2px]"
          >
            <ul
              style={{ gap: 'var(--pill-gap)' }}
              className="flex items-center list-none m-0 p-0"
            >
              {items.map((item, index) => {
                const isActive = activeHref === item.href;
                return (
                  <li
                    key={item.href || index}
                    data-intro-nav-item
                    className={`relative flex ${
                      !introDone && !reducedMotionRef.current ? 'opacity-0' : ''
                    }`}
                  >
                    <a
                      ref={(el) => {
                        pillRefs.current[index] = el;
                      }}
                      href={item.href}
                      onClick={() => handleNavClick(item.href)}
                      onMouseEnter={() => handlePillEnter(index)}
                      onMouseLeave={() => handlePillLeave(index)}
                      onFocus={() => handlePillEnter(index)}
                      onBlur={() => handlePillLeave(index)}
                      aria-current={isActive ? 'page' : undefined}
                      style={{
                        height: 'var(--logo-size)',
                        paddingLeft: 'var(--pill-pad-x)',
                        paddingRight: 'var(--pill-pad-x)',
                        color: pillTextColor,
                      }}
                      className="relative overflow-hidden inline-flex items-center justify-center rounded-full text-base font-medium tracking-wide select-none outline-none focus-visible:ring-1 focus-visible:ring-white/60"
                    >
                      <span
                        ref={(el) => {
                          circleRefs.current[index] = el;
                        }}
                        aria-hidden="true"
                        style={{ backgroundColor: baseColor }}
                        className="hover-circle pointer-events-none absolute left-1/2 rounded-full z-[1] will-change-transform"
                      />

                      <span className="relative z-[2] inline-flex items-center leading-none">
                        <span
                          ref={(el) => {
                            labelRefs.current[index] = el;
                          }}
                          className="pill-label inline-block whitespace-nowrap will-change-transform"
                        >
                          <LangTypeText text={item.label} />
                        </span>
                        <span
                          ref={(el) => {
                            hoverLabelRefs.current[index] = el;
                          }}
                          aria-hidden="true"
                          style={{ color: hoveredPillTextColor }}
                          className="pill-label-hover pointer-events-none absolute left-0 top-0 inline-block font-semibold whitespace-nowrap will-change-transform"
                        >
                          {item.label}
                        </span>
                      </span>

                      {isActive && (
                        <span
                          ref={(el) => {
                            dotRefs.current[index] = el;
                          }}
                          aria-hidden="true"
                          style={{ backgroundColor: baseColor }}
                          className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full z-[3]"
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Mobile Hamburger Button inside the 58px shell */}
          <button
            ref={mobileBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="pillnav-mobile-menu"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            style={{
              width: 'var(--logo-size)',
              height: 'var(--logo-size)',
              color: baseColor,
            }}
            className="md:hidden inline-flex flex-col items-center justify-center rounded-full bg-white/[0.04] border border-white/[0.1] transition-colors hover:border-white/30 shrink-0"
          >
            <span
              ref={hamburgerTopRef}
              style={{ backgroundColor: baseColor }}
              className="block w-5 h-[1.75px] rounded-full mb-[6px] origin-center will-change-transform"
            />
            <span
              ref={hamburgerBottomRef}
              style={{ backgroundColor: baseColor }}
              className="block w-5 h-[1.75px] rounded-full origin-center will-change-transform"
            />
          </button>
        </div>

        {/* +20% Scaled VI / EN Language Switcher Pill with Synchronized White Rising Hover Circle */}
        <button
          ref={langBtnRef}
          data-intro-nav-item
          type="button"
          onClick={() => onToggleLang?.()}
          onMouseEnter={handleLangEnter}
          onMouseLeave={handleLangLeave}
          onFocus={handleLangEnter}
          onBlur={handleLangLeave}
          aria-label={
            normalizedLang === 'vi'
              ? 'Switch language to English'
              : 'Chuyển ngôn ngữ sang Tiếng Việt'
          }
          style={{
            height: 'var(--nav-h)',
            backgroundColor: '#141414',
          }}
          className={`relative overflow-hidden inline-flex items-center justify-center px-5 rounded-full border border-white/[0.14] font-mono text-sm sm:text-base tracking-wide shadow-[0_10px_34px_rgba(0,0,0,0.6)] backdrop-blur-md transition-colors duration-200 hover:border-white/30 select-none outline-none focus-visible:ring-1 focus-visible:ring-white/60 cursor-pointer ${
            !introDone && !reducedMotionRef.current ? 'opacity-0' : ''
          }`}
        >
          <span
            ref={langCircleRef}
            aria-hidden="true"
            style={{ backgroundColor: '#ffffff' }}
            className="hover-circle pointer-events-none absolute left-1/2 rounded-full z-[1] will-change-transform"
          />

          <span className="relative z-[2] inline-flex items-center leading-none">
            {/* Default Light Text Layer */}
            <span
              ref={langLabelRef}
              className="pill-label inline-flex items-center whitespace-nowrap will-change-transform"
            >
              <span
                className={
                  normalizedLang === 'vi'
                    ? 'text-white font-bold'
                    : 'text-neutral-500 font-normal'
                }
              >
                VI
              </span>
              <span className="mx-1.5 text-white/25">/</span>
              <span
                className={
                  normalizedLang === 'en'
                    ? 'text-white font-bold'
                    : 'text-neutral-500 font-normal'
                }
              >
                EN
              </span>
            </span>

            {/* Hover Dark (#0a0a0a) Text Layer */}
            <span
              ref={langHoverLabelRef}
              aria-hidden="true"
              className="pill-label-hover pointer-events-none absolute left-0 top-0 inline-flex items-center whitespace-nowrap will-change-transform"
            >
              <span
                className={
                  normalizedLang === 'vi'
                    ? 'text-[#0a0a0a] font-bold'
                    : 'text-[#0a0a0a]/45 font-normal'
                }
              >
                VI
              </span>
              <span className="mx-1.5 text-[#0a0a0a]/30">/</span>
              <span
                className={
                  normalizedLang === 'en'
                    ? 'text-[#0a0a0a] font-bold'
                    : 'text-[#0a0a0a]/45 font-normal'
                }
              >
                EN
              </span>
            </span>
          </span>
        </button>
      </div>

      {/* Mobile Dropdown Panel */}
      <div
        id="pillnav-mobile-menu"
        ref={mobileMenuRef}
        style={{
          backgroundColor: pillColor,
          display: 'none',
          opacity: 0,
          pointerEvents: 'none',
        }}
        className="md:hidden mx-auto mt-3 max-w-xs rounded-2xl border border-white/[0.14] p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-xl"
      >
        <ul className="flex flex-col gap-1.5 list-none m-0 p-0">
          {items.map((item, idx) => {
            const isActive = activeHref === item.href;
            return (
              <li key={item.href || idx}>
                <a
                  href={item.href}
                  onClick={() => handleNavClick(item.href)}
                  style={{
                    backgroundColor: isActive ? baseColor : 'transparent',
                    color: isActive ? hoveredPillTextColor : pillTextColor,
                  }}
                  className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-medium tracking-wide transition-colors hover:bg-white/10"
                >
                  <span>
                    <LangTypeText text={item.label} />
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: isActive ? hoveredPillTextColor : baseColor,
                      opacity: isActive ? 1 : 0.25,
                    }}
                    className="w-1.5 h-1.5 rounded-full"
                  />
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}

export default PillNav;

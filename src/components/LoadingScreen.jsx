import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

const BRAND_CHARS = ['Z', 'i', 'n', 'n'];

export function LoadingScreen({
  duration = 4000,
  onRevealStart,
  onComplete,
}) {
  const [isMounted, setIsMounted] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const overlayRef = useRef(null);
  const brandAnchorRef = useRef(null);
  const canvasRef = useRef(null);
  const barFillRef = useRef(null);
  const counterRef = useRef(null);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  const engineRef = useRef({
    vw: 0,
    vh: 0,
    dpr: 1,
    fontSize: 60,
    fontSpec: '800 60px "Unbounded", "Syne", "Inter", sans-serif',
    hoveredChar: -1,
    chars: [],
  });
  const rafIdRef = useRef(null);

  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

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

  // Full-Screen HTML5 Canvas Per-Character ("Z", "i", "n", "n") Particle Shatter Engine
  useEffect(() => {
    if (!isMounted || prefersReducedMotion) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let cancelled = false;

    const clearAllCharTimers = () => {
      const { chars } = engineRef.current;
      for (let i = 0; i < chars.length; i += 1) {
        if (chars[i]?.timerId !== null && chars[i]?.timerId !== undefined) {
          window.clearTimeout(chars[i].timerId);
          chars[i].timerId = null;
        }
      }
    };

    const buildScene = () => {
      if (cancelled || !canvasRef.current) return;

      clearAllCharTimers();

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const isMobile = vw < 640;
      const fontSize = isMobile ? 48 : 62;
      const fontSpec = `800 ${fontSize}px "Unbounded", "Syne", "Inter", sans-serif`;

      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;

      // Determine exact anchor center right above the progress bar
      let centerX = vw * 0.5;
      let centerY = vh * 0.5 - 30;
      if (brandAnchorRef.current) {
        const rect = brandAnchorRef.current.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          centerX = rect.left + rect.width * 0.5;
          centerY = rect.top + rect.height * 0.5;
        }
      }

      const offCanvas = document.createElement('canvas');
      const padX = Math.ceil(fontSize * 3.6);
      const padY = Math.ceil(fontSize * 1.6);
      const sampleW = padX * 2;
      const sampleH = padY * 2;
      offCanvas.width = sampleW;
      offCanvas.height = sampleH;

      const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
      if (!offCtx) return;

      offCtx.font = fontSpec;
      offCtx.textAlign = 'left';
      offCtx.textBaseline = 'middle';

      const fullWord = BRAND_CHARS.join('');
      const totalWidth = offCtx.measureText(fullWord).width;
      const wordStartX = centerX - totalWidth * 0.5;

      // Measure natural kerned x-ranges for each character (0..3)
      const rawRanges = BRAND_CHARS.map((ch, idx) => {
        const prefix = BRAND_CHARS.slice(0, idx).join('');
        const prefixWithChar = BRAND_CHARS.slice(0, idx + 1).join('');
        const startOffset = idx === 0 ? 0 : offCtx.measureText(prefix).width;
        const endOffset = offCtx.measureText(prefixWithChar).width;
        const advanceWidth = Math.max(8, endOffset - startOffset);
        return {
          ch,
          charIndex: idx,
          drawX: wordStartX + startOffset,
          drawY: centerY,
          x0: wordStartX + startOffset,
          x1: wordStartX + startOffset + advanceWidth,
        };
      });

      const step = 3;
      const builtChars = rawRanges.map((info, idx) => {
        offCtx.clearRect(0, 0, sampleW, sampleH);
        offCtx.font = fontSpec;
        offCtx.textAlign = 'left';
        offCtx.textBaseline = 'middle';
        offCtx.fillStyle = '#FFFFFF';

        const localDrawX = sampleW * 0.5 - (centerX - info.drawX);
        const localDrawY = sampleH * 0.5;
        offCtx.fillText(info.ch, localDrawX, localDrawY);

        const imgData = offCtx.getImageData(0, 0, sampleW, sampleH).data;
        const particles = [];
        let minPx = Infinity;
        let maxPx = -Infinity;
        let minPy = Infinity;
        let maxPy = -Infinity;

        for (let sy = 0; sy < sampleH; sy += step) {
          for (let sx = 0; sx < sampleW; sx += step) {
            const alpha = imgData[(sy * sampleW + sx) * 4 + 3];
            if (alpha > 110) {
              const worldX = centerX + (sx - sampleW * 0.5);
              const worldY = centerY + (sy - sampleH * 0.5);
              if (worldX < minPx) minPx = worldX;
              if (worldX > maxPx) maxPx = worldX;
              if (worldY < minPy) minPy = worldY;
              if (worldY > maxPy) maxPy = worldY;

              particles.push({
                charIndex: idx,
                x: worldX,
                y: worldY,
                originX: worldX,
                originY: worldY,
                vx: 0,
                vy: 0,
                size: step * 0.84,
                alpha: alpha / 255,
              });
            }
          }
        }

        // Non-overlapping horizontal hit boundaries between adjacent characters
        const leftBound =
          idx === 0
            ? Math.min(info.x0, minPx) - 6
            : (rawRanges[idx - 1].x1 + info.x0) * 0.5;
        const rightBound =
          idx === rawRanges.length - 1
            ? Math.max(info.x1, maxPx) + 6
            : (info.x1 + rawRanges[idx + 1].x0) * 0.5;
        const topBound =
          (Number.isFinite(minPy) ? minPy : centerY - fontSize * 0.5) - 6;
        const bottomBound =
          (Number.isFinite(maxPy) ? maxPy : centerY + fontSize * 0.5) + 6;

        return {
          charIndex: idx,
          ch: info.ch,
          drawX: info.drawX,
          drawY: info.drawY,
          mode: 'assembled', // 'assembled' | 'exploded' | 'reassembling'
          timerId: null,
          particles,
          hitBox: {
            left: leftBound,
            right: rightBound,
            top: topBound,
            bottom: bottomBound,
            cx: (leftBound + rightBound) * 0.5,
            cy: (topBound + bottomBound) * 0.5,
          },
        };
      });

      engineRef.current = {
        vw,
        vh,
        dpr,
        fontSize,
        fontSpec,
        hoveredChar: -1,
        chars: builtChars,
      };
    };

    const shatterChar = (charObj) => {
      if (!charObj || !charObj.particles.length) return;

      if (charObj.timerId !== null) {
        window.clearTimeout(charObj.timerId);
        charObj.timerId = null;
      }

      const { cx, cy } = charObj.hitBox;

      for (let i = 0; i < charObj.particles.length; i += 1) {
        const p = charObj.particles[i];
        const baseAngle = Math.atan2(p.y - cy, p.x - cx);
        const jitterAngle = baseAngle + (Math.random() - 0.5) * 1.25;
        const speed = 4.2 + Math.random() * 9.5;
        p.vx = Math.cos(jitterAngle) * speed + (Math.random() - 0.5) * 3.2;
        p.vy = Math.sin(jitterAngle) * speed + (Math.random() - 0.5) * 3.2;
      }

      charObj.mode = 'exploded';

      // Independent 3-second auto-reassemble timer for THIS character
      charObj.timerId = window.setTimeout(() => {
        charObj.timerId = null;
        if (charObj.mode === 'exploded') {
          charObj.mode = 'reassembling';
        }
      }, 3000);
    };

    const reassembleCharImmediately = (charObj) => {
      if (!charObj) return;
      if (charObj.timerId !== null) {
        window.clearTimeout(charObj.timerId);
        charObj.timerId = null;
      }
      if (charObj.mode === 'exploded') {
        charObj.mode = 'reassembling';
      }
    };

    const handleMouseMove = (e) => {
      const state = engineRef.current;
      const mx = e.clientX;
      const my = e.clientY;

      let hitIndex = -1;
      for (let i = 0; i < state.chars.length; i += 1) {
        const b = state.chars[i].hitBox;
        if (mx >= b.left && mx <= b.right && my >= b.top && my <= b.bottom) {
          hitIndex = i;
          break;
        }
      }

      if (hitIndex === state.hoveredChar) return;

      const prevIndex = state.hoveredChar;
      state.hoveredChar = hitIndex;

      // Leaving previous character -> cancel its 3s timer & pull particles back immediately
      if (prevIndex >= 0 && state.chars[prevIndex]) {
        reassembleCharImmediately(state.chars[prevIndex]);
      }

      // Entering new character -> shatter ONLY this character's particles
      if (hitIndex >= 0 && state.chars[hitIndex]) {
        shatterChar(state.chars[hitIndex]);
      }
    };

    const handleWindowLeave = () => {
      const state = engineRef.current;
      if (state.hoveredChar >= 0 && state.chars[state.hoveredChar]) {
        reassembleCharImmediately(state.chars[state.hoveredChar]);
      }
      state.hoveredChar = -1;
    };

    buildScene();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (
          !cancelled &&
          engineRef.current.chars.every((c) => c.mode === 'assembled')
        ) {
          buildScene();
        }
      });
    }

    const handleResize = () => {
      buildScene();
    };

    const handleMouseOut = (e) => {
      if (!e.relatedTarget) handleWindowLeave();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseout', handleMouseOut);
    window.addEventListener('resize', handleResize);

    const renderLoop = () => {
      if (cancelled) return;

      const state = engineRef.current;
      const { vw, vh, dpr, fontSpec, chars } = state;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      ctx.font = fontSpec;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';

      for (let cIdx = 0; cIdx < chars.length; cIdx += 1) {
        const charObj = chars[cIdx];

        if (charObj.mode === 'assembled') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(charObj.ch, charObj.drawX, charObj.drawY);
        } else {
          let maxDispSq = 0;
          const pts = charObj.particles;

          for (let i = 0; i < pts.length; i += 1) {
            const p = pts[i];

            if (charObj.mode === 'exploded') {
              p.x += p.vx;
              p.y += p.vy;
              p.vx *= 0.94;
              p.vy *= 0.94;
            } else if (charObj.mode === 'reassembling') {
              const dx = p.originX - p.x;
              const dy = p.originY - p.y;
              p.vx = (p.vx + dx * 0.14) * 0.74;
              p.vy = (p.vy + dy * 0.14) * 0.74;
              p.x += p.vx;
              p.y += p.vy;

              const dispSq = dx * dx + dy * dy + p.vx * p.vx + p.vy * p.vy;
              if (dispSq > maxDispSq) {
                maxDispSq = dispSq;
              }
            }

            ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha.toFixed(2)})`;
            ctx.fillRect(
              p.x - p.size * 0.5,
              p.y - p.size * 0.5,
              p.size,
              p.size
            );
          }

          if (charObj.mode === 'reassembling' && maxDispSq < 0.08) {
            for (let i = 0; i < pts.length; i += 1) {
              pts[i].x = pts[i].originX;
              pts[i].y = pts[i].originY;
              pts[i].vx = 0;
              pts[i].vy = 0;
            }
            charObj.mode = 'assembled';
          }
        }
      }

      rafIdRef.current = window.requestAnimationFrame(renderLoop);
    };

    rafIdRef.current = window.requestAnimationFrame(renderLoop);

    return () => {
      cancelled = true;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseout', handleMouseOut);
      window.removeEventListener('resize', handleResize);
      clearAllCharTimers();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [isMounted, prefersReducedMotion]);

  // ~4-second progress counter & GSAP curtain-lift exit
  useEffect(() => {
    if (!isMounted) return undefined;

    const overlayEl = overlayRef.current;
    const barFillEl = barFillRef.current;
    const counterEl = counterRef.current;
    if (!overlayEl || !barFillEl || !counterEl) return undefined;

    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }

    const totalSec = Math.max(Number(duration) || 4000, 800) / 1000;
    const exitDuration = prefersReducedMotion ? 0.35 : 0.8;
    const countDuration = Math.max(totalSec - exitDuration, 0.5);

    const progressState = { value: 0 };
    let revealTriggered = false;
    let finished = false;

    const triggerRevealStart = () => {
      if (revealTriggered) return;
      revealTriggered = true;
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
      if (typeof onRevealStartRef.current === 'function') {
        onRevealStartRef.current();
      }
    };

    const finalize = () => {
      if (finished) return;
      finished = true;
      triggerRevealStart();
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
      setIsMounted(false);
      if (typeof onCompleteRef.current === 'function') {
        onCompleteRef.current();
      }
    };

    const ctx = gsap.context(() => {
      gsap.set(barFillEl, { scaleX: 0, transformOrigin: 'left center' });
      counterEl.textContent = '0%';

      const tl = gsap.timeline({
        onComplete: finalize,
      });

      tl.to(progressState, {
        value: 100,
        duration: countDuration,
        ease: 'power2.inOut',
        onUpdate: () => {
          const pct = Math.min(
            100,
            Math.max(0, Math.round(progressState.value))
          );
          if (counterRef.current) {
            counterRef.current.textContent = `${pct}%`;
          }
          if (barFillRef.current) {
            barFillRef.current.style.transform = `scaleX(${(
              progressState.value / 100
            ).toFixed(4)})`;
          }
        },
      });

      tl.call(triggerRevealStart);

      if (prefersReducedMotion) {
        tl.to(overlayEl, {
          opacity: 0,
          duration: exitDuration,
          ease: 'power2.out',
        });
      } else {
        tl.to(overlayEl, {
          yPercent: -100,
          duration: exitDuration,
          ease: 'power4.inOut',
        });
        tl.to(
          overlayEl,
          {
            opacity: 0,
            duration: 0.45,
            ease: 'power2.inOut',
          },
          '<0.35'
        );
      }
    }, overlayEl);

    return () => {
      ctx.revert();
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [duration, isMounted, prefersReducedMotion]);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      ref={overlayRef}
      role="status"
      aria-live="polite"
      aria-label="Loading Zinn"
      className="fixed inset-0 z-[2000] flex flex-col items-center justify-center overflow-hidden select-none will-change-transform"
      style={{
        backgroundColor: '#0a0a0a',
        backgroundImage:
          'linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }}
    >
      {/* Full-Screen Particle Canvas (zero rectangular clipping) */}
      {!prefersReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-10 block h-full w-full"
        />
      )}

      <div className="relative z-20 flex max-w-full flex-col items-center gap-5 px-6">
        {/* Anchor slot positioning "Zinn" right above the progress bar */}
        {prefersReducedMotion ? (
          <div className="py-2 font-display text-[48px] font-extrabold leading-none tracking-tight text-white sm:text-[62px]">
            Zinn
          </div>
        ) : (
          <div
            ref={brandAnchorRef}
            aria-label="Zinn"
            className="h-[64px] w-[240px] sm:h-[78px] sm:w-[300px]"
          />
        )}

        {/* +20% Scaled Minimalist Progress Bar */}
        <div className="h-[2.5px] w-[268px] max-w-[82vw] overflow-hidden rounded-full bg-white/[0.12] sm:w-[308px]">
          <div
            ref={barFillRef}
            className="h-full w-full origin-left bg-[#ffffff] will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>

        {/* +20% Scaled Monospace Percentage Counter */}
        <span
          ref={counterRef}
          className="font-mono text-[15px] text-[#999999] tabular-nums sm:text-base"
        >
          0%
        </span>
      </div>
    </div>
  );
}

export default LoadingScreen;

import { useEffect, useRef, useState } from 'react';

const NODE_COUNT = 14;
const CHAIN_EASE = 0.34;
const HEAD_SIZE = 24;
const HALF_HEAD = HEAD_SIZE / 2;
const TAPER = 0.8;
const DOT_COLOR = '#FFFFFF';
const INTERACTIVE_SELECTOR = 'a, button, input, textarea, [role="button"]';

export function CascadingDotsCursor() {
  const [isEnabled, setIsEnabled] = useState(false);
  const containerRef = useRef(null);
  const dotRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)');

    const evaluateEnabled = () => {
      setIsEnabled(!reducedMotionMq.matches && finePointerMq.matches);
    };

    evaluateEnabled();

    reducedMotionMq.addEventListener('change', evaluateEnabled);
    finePointerMq.addEventListener('change', evaluateEnabled);

    return () => {
      reducedMotionMq.removeEventListener('change', evaluateEnabled);
      finePointerMq.removeEventListener('change', evaluateEnabled);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) {
      return undefined;
    }

    const nodes = Array.from({ length: NODE_COUNT }, () => ({ x: 0, y: 0 }));
    const mouse = { x: 0, y: 0 };
    let hasMoved = false;
    let isHoveringInteractive = false;
    let currentHoverScale = 1;
    let rafId = null;

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;

      if (!hasMoved) {
        hasMoved = true;
        for (let i = 0; i < NODE_COUNT; i += 1) {
          nodes[i].x = mouse.x;
          nodes[i].y = mouse.y;
        }
        if (containerRef.current) {
          containerRef.current.style.opacity = '1';
        }
      }

      const matchedInteractive = e.target?.closest?.(INTERACTIVE_SELECTOR) ?? null;
      isHoveringInteractive = Boolean(matchedInteractive);
    };

    const handleMouseOutWindow = (e) => {
      if (!e.relatedTarget) {
        isHoveringInteractive = false;
        hasMoved = false;
        if (containerRef.current) {
          containerRef.current.style.opacity = '0';
        }
      }
    };

    const tick = () => {
      if (hasMoved) {
        nodes[0].x = mouse.x;
        nodes[0].y = mouse.y;

        for (let i = 1; i < NODE_COUNT; i += 1) {
          nodes[i].x += (nodes[i - 1].x - nodes[i].x) * CHAIN_EASE;
          nodes[i].y += (nodes[i - 1].y - nodes[i].y) * CHAIN_EASE;
        }

        const targetHoverScale = isHoveringInteractive ? 1.32 : 1;
        currentHoverScale += (targetHoverScale - currentHoverScale) * 0.22;

        const dots = dotRefs.current;
        for (let i = 0; i < NODE_COUNT; i += 1) {
          const el = dots[i];
          if (!el) continue;

          const baseScale = Math.pow(TAPER, i);
          const scale = i === 0 ? baseScale * currentHoverScale : baseScale;
          const x = nodes[i].x - HALF_HEAD;
          const y = nodes[i].y - HALF_HEAD;

          el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

          if (i === 0) {
            el.style.boxShadow = isHoveringInteractive
              ? '0 0 0 1.5px rgba(255, 255, 255, 0.9), 0 0 18px rgba(255, 255, 255, 0.35)'
              : '0 0 10px rgba(255, 255, 255, 0.18)';
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseout', handleMouseOutWindow, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseout', handleMouseOutWindow);
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 9999,
        opacity: 0,
        transition: 'opacity 180ms ease-out',
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: NODE_COUNT }, (_, i) => {
        const progress = i / (NODE_COUNT - 1);
        const dotOpacity = (1 - progress * 0.78) * 0.65;

        return (
          <div
            key={i}
            ref={(el) => {
              dotRefs.current[i] = el;
            }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: `${HEAD_SIZE}px`,
              height: `${HEAD_SIZE}px`,
              borderRadius: '9999px',
              backgroundColor: DOT_COLOR,
              opacity: Number(dotOpacity.toFixed(3)),
              mixBlendMode: 'difference',
              willChange: 'transform',
              transform: 'translate3d(-100px, -100px, 0) scale(0)',
              pointerEvents: 'none',
            }}
          />
        );
      })}
    </div>
  );
}

export default CascadingDotsCursor;

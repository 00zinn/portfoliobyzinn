import { useEffect, useMemo, useRef } from 'react';

const COMPRESSA_FONT_FACE_ID = 'compressa-vf-font-face';
const VARIABLE_FONT_WOFF2_URL =
  'https://fonts.gstatic.com/s/robotoflex/v31/NaNeepOXO_NexZs0b5QrzlOHb8wCikXpYqmZsWI-__OGbt8jZktqc2V3Zs0KvDLdBP8SBZtOs2IifRuUZQMsPJtUsR4DEK6cULNeUx9XgTnH37Ha_FIAp4Fm0PP1hw45DntW2x0wZGzhPmr1YNMYKYn9_1IQXGwJAiUJVUMdN5YUW4O8HtSoXjC1z3QSabshNFVe9-EmFw.woff2';

const COMPRESSA_FONT_FACE_CSS = `
@font-face {
  font-family: 'Compressa VF';
  src: url('${VARIABLE_FONT_WOFF2_URL}') format('woff2');
  font-weight: 100 900;
  font-stretch: 50% 100%;
  font-style: oblique 0deg 10deg;
  font-display: swap;
}
`;

function ensureCompressaFontFace() {
  if (typeof document === 'undefined') return;
  let styleEl = document.getElementById(COMPRESSA_FONT_FACE_ID);
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = COMPRESSA_FONT_FACE_ID;
    document.head.appendChild(styleEl);
  }
  if (styleEl.textContent !== COMPRESSA_FONT_FACE_CSS) {
    styleEl.textContent = COMPRESSA_FONT_FACE_CSS;
  }
}

ensureCompressaFontFace();

export function TextPressure({
  text = 'WIN.DEV',
  maxDistance,
  className = '',
  ...rest
}) {
  const containerRef = useRef(null);
  const spansRef = useRef([]);

  const chars = useMemo(() => Array.from(String(text ?? 'WIN.DEV')), [text]);

  useEffect(() => {
    ensureCompressaFontFace();
  }, []);

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || typeof window === 'undefined') return undefined;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      spansRef.current.forEach((span) => {
        if (span) {
          span.style.fontVariationSettings =
            "'wght' 700, 'wdth' 85, 'ital' 0, 'slnt' 0";
        }
      });
      return undefined;
    }

    const initialRect = containerEl.getBoundingClientRect();
    const target = {
      x: initialRect.left + initialRect.width * 0.5,
      y: initialRect.top + initialRect.height * 0.5,
    };
    const cursor = {
      x: target.x,
      y: target.y,
    };

    let rafId = null;

    const handleMouseMove = (e) => {
      target.x = e.clientX;
      target.y = e.clientY;
    };

    const tick = () => {
      cursor.x += (target.x - cursor.x) * 0.15;
      cursor.y += (target.y - cursor.y) * 0.15;

      const containerRect = containerEl.getBoundingClientRect();
      const radius =
        maxDistance ?? Math.max((containerRect.width || 600) * 0.5, 220);

      const spans = spansRef.current;
      for (let i = 0; i < spans.length; i += 1) {
        const span = spans[i];
        if (!span) continue;

        const rect = span.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const d = Math.hypot(cursor.x - cx, cursor.y - cy);
        const t = Math.max(0, Math.min(1, 1 - d / radius));

        const wght = 100 + 800 * t;
        const wdth = 50 + 50 * t;
        const ital = t;
        const slnt = -10 * ital;

        span.style.fontVariationSettings = `'wght' ${Math.round(wght)}, 'wdth' ${wdth.toFixed(1)}, 'ital' ${ital.toFixed(2)}, 'slnt' ${slnt.toFixed(2)}`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [chars, maxDistance]);

  const mergedClassName = [
    'relative w-full max-w-full overflow-hidden py-2 flex items-center justify-center leading-none tracking-tight text-white uppercase select-none',
    className.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={containerRef}
      aria-label={text}
      className={mergedClassName}
      style={{
        fontFamily: "'Compressa VF', sans-serif",
        fontSize: 'clamp(3.2rem, 13vw, 9.5rem)',
      }}
      {...rest}
    >
      <span aria-hidden="true" className="inline-flex items-baseline justify-center whitespace-nowrap">
        {chars.map((char, idx) => (
          <span
            key={`${idx}-${char}`}
            ref={(el) => {
              spansRef.current[idx] = el;
            }}
            aria-hidden="true"
            className="inline-block select-none will-change-[font-variation-settings]"
            style={{
              fontVariationSettings:
                "'wght' 700, 'wdth' 85.0, 'ital' 0.00, 'slnt' 0.00",
            }}
          >
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </span>
    </div>
  );
}

export default TextPressure;

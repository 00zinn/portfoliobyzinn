import { Fragment, useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';

const BASE_H3_CLASSES =
  'text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight text-white hover:text-neutral-300 transition-colors duration-300';

function extractPlainText(node) {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractPlainText).join('');
  }
  if (typeof node === 'object' && node.props?.children !== undefined) {
    return extractPlainText(node.props.children);
  }
  return '';
}

function splitIntoGraphemes(word) {
  const normalized = word.normalize('NFC');
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(normalized), (item) => item.segment);
  }
  return Array.from(normalized);
}

export function AnimatedH3({ children, text, className = '', ...rest }) {
  const headingRef = useRef(null);

  const resolvedText = useMemo(() => {
    const raw =
      text !== undefined && text !== null ? String(text) : extractPlainText(children);
    return raw.normalize('NFC').trim();
  }, [children, text]);

  const words = useMemo(() => {
    if (!resolvedText) return [];
    return resolvedText
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => splitIntoGraphemes(word));
  }, [resolvedText]);

  useEffect(() => {
    const el = headingRef.current;
    if (!el) return undefined;

    const charElements = el.querySelectorAll('[data-h3-char]');
    if (!charElements.length) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      gsap.set(charElements, {
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
      });
      return undefined;
    }

    let observer = null;

    const ctx = gsap.context(() => {
      gsap.set(charElements, {
        opacity: 0,
        y: 18,
        filter: 'blur(8px)',
      });

      const playReveal = () => {
        gsap.fromTo(
          charElements,
          {
            opacity: 0,
            y: 18,
            filter: 'blur(8px)',
          },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 0.65,
            ease: 'power3.out',
            stagger: 0.03,
            overwrite: 'auto',
          }
        );
      };

      if (typeof IntersectionObserver === 'undefined') {
        playReveal();
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry && entry.isIntersecting) {
            observer.disconnect();
            observer = null;
            ctx.add(playReveal);
          }
        },
        { threshold: 0.15 }
      );

      observer.observe(el);
    }, el);

    return () => {
      if (observer) {
        observer.disconnect();
      }
      ctx.revert();
    };
  }, [resolvedText]);

  const mergedClassName = [BASE_H3_CLASSES, className.trim()]
    .filter(Boolean)
    .join(' ');

  const ariaLabel = rest['aria-label'] || resolvedText || undefined;

  return (
    <h3
      ref={headingRef}
      aria-label={ariaLabel}
      className={mergedClassName}
      {...rest}
    >
      <span aria-hidden="true">
        {words.map((wordChars, wordIdx) => (
          <Fragment key={`${wordIdx}-${wordChars.join('')}`}>
            <span aria-hidden="true" className="inline-block whitespace-nowrap">
              {wordChars.map((char, charIdx) => (
                <span
                  key={charIdx}
                  data-h3-char=""
                  aria-hidden="true"
                  className="inline-block will-change-[transform,opacity,filter]"
                >
                  {char}
                </span>
              ))}
            </span>
            {wordIdx < words.length - 1 ? ' ' : null}
          </Fragment>
        ))}
      </span>
    </h3>
  );
}

export default AnimatedH3;

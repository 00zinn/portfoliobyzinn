import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export function ScrollReveal({
  children,
  as: Tag = 'div',
  variant = 'default',
  delay = 0,
  stagger = 0,
  y = 32,
  duration = 0.75,
  className = '',
  ...rest
}) {
  const wrapperRef = useRef(null);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return undefined;
    }

    const isStaggered = Number(stagger) > 0;
    const targets = isStaggered ? Array.from(el.children) : el;

    if (isStaggered && targets.length === 0) {
      return undefined;
    }

    const isBounce = variant === 'bounce';
    const fromVars = isBounce
      ? { opacity: 0, scale: 0.85, y: 24 }
      : { opacity: 0, y };
    const baseToVars = isBounce
      ? {
          opacity: 1,
          scale: 1,
          y: 0,
          duration,
          delay,
          ease: 'back.out(1.7)',
          clearProps: 'transform,opacity',
          overwrite: 'auto',
        }
      : {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          overwrite: 'auto',
        };

    let observer = null;

    const ctx = gsap.context(() => {
      gsap.set(targets, fromVars);

      const playReveal = () => {
        if (isStaggered) {
          gsap.fromTo(targets, fromVars, {
            ...baseToVars,
            stagger,
          });
        } else {
          gsap.fromTo(el, fromVars, baseToVars);
        }
      };

      if (typeof IntersectionObserver === 'undefined') {
        playReveal();
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (entry && entry.isIntersecting) {
            if (observer) {
              observer.disconnect();
              observer = null;
            }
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
  }, [variant, delay, stagger, y, duration]);

  return (
    <Tag ref={wrapperRef} className={className} {...rest}>
      {children}
    </Tag>
  );
}

export default ScrollReveal;

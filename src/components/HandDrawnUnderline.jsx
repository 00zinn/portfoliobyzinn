import { useEffect, useRef } from 'react';

export function HandDrawnUnderline({ children, className = '', ...rest }) {
  const wrapperRef = useRef(null);
  const pathRef = useRef(null);

  useEffect(() => {
    const wrapperEl = wrapperRef.current;
    const pathEl = pathRef.current;
    if (!wrapperEl || !pathEl) return undefined;

    const pathLength =
      typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 204;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    pathEl.style.strokeDasharray = `${pathLength}`;

    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      pathEl.style.transition = 'none';
      pathEl.style.strokeDashoffset = '0';
      return undefined;
    }

    pathEl.style.transition = 'none';
    pathEl.style.strokeDashoffset = `${pathLength}`;

    let rafId = null;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          observer.disconnect();
          rafId = window.requestAnimationFrame(() => {
            if (!pathRef.current) return;
            pathRef.current.getBoundingClientRect();
            pathRef.current.style.transition =
              'stroke-dashoffset 0.75s cubic-bezier(0.22, 1, 0.36, 1)';
            pathRef.current.style.strokeDashoffset = '0';
          });
        }
      },
      { threshold: 0.5 }
    );

    observer.observe(wrapperEl);

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  const mergedClassName = ['relative inline-block text-white', className.trim()]
    .filter(Boolean)
    .join(' ');

  return (
    <span ref={wrapperRef} className={mergedClassName} {...rest}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox="0 0 200 10"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-1 left-0 h-[8px] w-full overflow-visible"
      >
        <path
          ref={pathRef}
          d="M 3 6.8 C 48 2.6, 108 8.4, 156 4.5 C 174 3.2, 189 5.4, 197 4.8"
          fill="none"
          stroke="rgba(255, 255, 255, 0.85)"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
    </span>
  );
}

export default HandDrawnUnderline;

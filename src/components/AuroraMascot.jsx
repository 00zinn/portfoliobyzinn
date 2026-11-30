import React, { useEffect, useRef, useId } from 'react';
import gsap from 'gsap';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function AuroraMascot({ caption = '', className = '' }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');

  const rootRef = useRef(null);
  const floatRef = useRef(null);
  const auroraSpinRef = useRef(null);
  const auroraPulseRef = useRef(null);
  const faceGroupRef = useRef(null);
  const eyesGroupRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return undefined;

    let quickFaceX = null;
    let quickFaceY = null;
    let quickFaceRot = null;
    let quickEyeX = null;
    let quickEyeY = null;

    const ctx = gsap.context(() => {
      if (floatRef.current) {
        gsap.to(floatRef.current, {
          y: -8,
          duration: 2.6,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      if (auroraSpinRef.current) {
        gsap.to(auroraSpinRef.current, {
          rotate: 360,
          duration: 18,
          ease: 'none',
          repeat: -1,
        });
      }

      if (auroraPulseRef.current) {
        gsap.to(auroraPulseRef.current, {
          scale: 1.08,
          opacity: 0.92,
          duration: 3.4,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        });
      }

      if (faceGroupRef.current) {
        gsap.set(faceGroupRef.current, { transformOrigin: '120px 118px' });
        quickFaceX = gsap.quickTo(faceGroupRef.current, 'x', {
          duration: 0.45,
          ease: 'power3.out',
        });
        quickFaceY = gsap.quickTo(faceGroupRef.current, 'y', {
          duration: 0.45,
          ease: 'power3.out',
        });
        quickFaceRot = gsap.quickTo(faceGroupRef.current, 'rotation', {
          duration: 0.5,
          ease: 'power3.out',
        });
      }

      if (eyesGroupRef.current) {
        quickEyeX = gsap.quickTo(eyesGroupRef.current, 'x', {
          duration: 0.3,
          ease: 'power3.out',
        });
        quickEyeY = gsap.quickTo(eyesGroupRef.current, 'y', {
          duration: 0.3,
          ease: 'power3.out',
        });
      }
    }, rootRef);

    const handleMouseMove = (e) => {
      if (!floatRef.current) return;
      const rect = floatRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const normX = clamp(
        (e.clientX - centerX) / Math.max(240, window.innerWidth * 0.45),
        -1,
        1
      );
      const normY = clamp(
        (e.clientY - centerY) / Math.max(220, window.innerHeight * 0.45),
        -1,
        1
      );

      quickFaceX?.(normX * 11);
      quickFaceY?.(normY * 8.5);
      quickFaceRot?.(normX * 4.2);
      quickEyeX?.(normX * 3.5);
      quickEyeY?.(normY * 2.8);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const handleMotionChange = (e) => {
      if (e.matches) {
        window.removeEventListener('mousemove', handleMouseMove);
        ctx.revert();
      }
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', handleMotionChange);
    } else {
      mq.addListener(handleMotionChange);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleMotionChange);
      } else {
        mq.removeListener(handleMotionChange);
      }
      ctx.revert();
    };
  }, []);

  const blurFilterId = `aurora-blur-${uid}`;
  const cyanGradId = `aurora-cyan-${uid}`;
  const violetGradId = `aurora-violet-${uid}`;
  const blueGradId = `aurora-blue-${uid}`;

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex flex-col items-center justify-center bg-transparent select-none ${className}`}
    >
      <div
        ref={floatRef}
        className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 will-change-transform"
      >
        <div
          ref={auroraPulseRef}
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.34) 0%, rgba(34, 211, 238, 0.24) 28%, rgba(96, 165, 250, 0.14) 48%, rgba(10, 10, 10, 0) 70%)',
          }}
          className="pointer-events-none absolute inset-0 rounded-full blur-2xl opacity-80 will-change-transform"
        />

        <div
          ref={auroraSpinRef}
          aria-hidden="true"
          style={{
            background:
              'conic-gradient(from 35deg at 50% 50%, rgba(34, 211, 238, 0.72), rgba(96, 165, 250, 0.65), rgba(139, 92, 246, 0.78), rgba(34, 211, 238, 0.72))',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, #000 18%, rgba(0,0,0,0.55) 42%, transparent 66%)',
            maskImage:
              'radial-gradient(circle at 50% 50%, #000 18%, rgba(0,0,0,0.55) 42%, transparent 66%)',
          }}
          className="pointer-events-none absolute inset-6 rounded-full blur-xl opacity-85 will-change-transform"
        />

        <svg
          viewBox="0 0 240 240"
          role="img"
          aria-label="AI Companion Aurora Mascot"
          className="relative z-10 w-52 h-52 sm:w-56 sm:h-56 overflow-visible"
        >
          <defs>
            <filter
              id={blurFilterId}
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <feGaussianBlur stdDeviation="18" />
            </filter>

            <radialGradient id={cyanGradId} cx="38%" cy="36%" r="52%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#22d3ee" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={violetGradId} cx="64%" cy="58%" r="54%">
              <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.88" />
              <stop offset="58%" stopColor="#8b5cf6" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </radialGradient>

            <radialGradient id={blueGradId} cx="50%" cy="46%" r="50%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.78" />
              <stop offset="60%" stopColor="#60a5fa" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g filter={`url(#${blurFilterId})`} opacity="0.95">
            <circle cx="102" cy="104" r="58" fill={`url(#${cyanGradId})`} />
            <circle cx="140" cy="132" r="62" fill={`url(#${violetGradId})`} />
            <circle cx="120" cy="116" r="54" fill={`url(#${blueGradId})`} />
          </g>

          <circle
            cx="120"
            cy="118"
            r="56"
            fill="#0a0a0a"
            fillOpacity="0.18"
            filter={`url(#${blurFilterId})`}
          />

          <g ref={faceGroupRef}>
            <path
              d="M 80 94 Q 95 79 109 90"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M 133 90 Q 147 79 162 94"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />

            <g ref={eyesGroupRef}>
              <circle cx="95" cy="109" r="4.8" fill="#FFFFFF" />
              <circle cx="147" cy="109" r="4.8" fill="#FFFFFF" />
            </g>

            <path
              d="M 121 101 L 114 127 L 127 128"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M 109 144 Q 121 147.5 133 144"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </div>

      {caption && (
        <div className="-mt-2 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#141414]/80 border border-white/[0.12] font-mono text-xs tracking-wide text-neutral-300">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22d3ee] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22d3ee]" />
          </span>
          <span>{caption}</span>
        </div>
      )}
    </div>
  );
}

export default AuroraMascot;

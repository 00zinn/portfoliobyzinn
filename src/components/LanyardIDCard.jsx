import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { LangTypeText } from './LangTypeText';

const BARCODE_BARS = [
  2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1,
  1, 3, 2, 1, 2,
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function LanyardIDCard({
  avatarSrc = '/avatar.jpg',
  fallbackSrc = '/avatar-placeholder.svg',
  name = 'Nguyễn Tô Win',
  role = 'Basic Code & AI',
  subLabel = 'Lớp 9G, Đắk Lắk',
  schoolLabel = 'TH&THCS Nguyễn Tất Thành',
  revealReady = true,
  className = '',
}) {
  const [imgSrc, setImgSrc] = useState(avatarSrc);
  const [isDraggingUI, setIsDraggingUI] = useState(false);

  const stageRef = useRef(null);
  const dropWrapRef = useRef(null);
  const pendulumRef = useRef(null);
  const cardPivotRef = useRef(null);
  const sheenRef = useRef(null);
  const rafRef = useRef(null);
  const reducedMotionRef = useRef(false);
  const hasRevealedRef = useRef(false);

  const physicsRef = useRef({
    rz: 0,
    vrz: 0,
    rx: 0,
    vrx: 0,
    ry: 0,
    vry: 0,
    stretch: 0,
    vstretch: 0,
    targetRz: 0,
    targetRx: 0,
    targetRy: 0,
    targetStretch: 0,
    isDragging: false,
    isHovering: false,
    dragStartX: 0,
    dragStartY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastMoveTime: 0,
    lastFrameTime: 0,
  });

  useEffect(() => {
    setImgSrc(avatarSrc);
  }, [avatarSrc]);

  const applyTransforms = useCallback((state) => {
    if (pendulumRef.current) {
      pendulumRef.current.style.transform = `translate3d(0px, ${state.stretch.toFixed(
        2
      )}px, 0px) rotateZ(${state.rz.toFixed(2)}deg) rotateX(${(
        state.rx * 0.45
      ).toFixed(2)}deg) rotateY(${(state.ry * 0.45).toFixed(2)}deg)`;
    }

    if (cardPivotRef.current) {
      cardPivotRef.current.style.transform = `rotateZ(${(
        state.rz * 0.22
      ).toFixed(2)}deg) rotateX(${(state.rx * 0.65).toFixed(
        2
      )}deg) rotateY(${(state.ry * 0.65).toFixed(2)}deg)`;
    }

    if (sheenRef.current) {
      const sheenX = clamp(50 + state.ry * 2.1 - state.rz * 0.9, 5, 95);
      const sheenY = clamp(35 - state.rx * 2.1, 5, 95);
      const sheenOpacity = clamp(
        0.08 +
          (Math.abs(state.rx) + Math.abs(state.ry) + Math.abs(state.rz)) * 0.008,
        0.06,
        0.32
      );
      sheenRef.current.style.background = `radial-gradient(220px circle at ${sheenX.toFixed(
        1
      )}% ${sheenY.toFixed(1)}%, rgba(255,255,255,${sheenOpacity.toFixed(
        3
      )}), transparent 72%)`;
    }
  }, []);

  const stepPhysics = useCallback(
    (now) => {
      const p = physicsRef.current;

      if (reducedMotionRef.current) {
        p.rz = 0;
        p.vrz = 0;
        p.rx = 0;
        p.vrx = 0;
        p.ry = 0;
        p.vry = 0;
        p.stretch = 0;
        p.vstretch = 0;
        applyTransforms(p);
        rafRef.current = null;
        return;
      }

      const rawDt = p.lastFrameTime ? (now - p.lastFrameTime) / 1000 : 1 / 60;
      p.lastFrameTime = now;
      const dt = Math.min(rawDt, 0.032);

      if (p.isDragging) {
        const follow = 1 - Math.exp(-22 * dt);
        p.rz += (p.targetRz - p.rz) * follow;
        p.rx += (p.targetRx - p.rx) * follow;
        p.ry += (p.targetRy - p.ry) * follow;
        p.stretch += (p.targetStretch - p.stretch) * follow;
        applyTransforms(p);
        rafRef.current = window.requestAnimationFrame(stepPhysics);
        return;
      }

      const stiffnessZ = 28;
      const dampingZ = 2.85;
      const stiffnessTilt = 40;
      const dampingTilt = 5.2;
      const stiffnessStretch = 68;
      const dampingStretch = 8.8;

      const accRz = -stiffnessZ * (p.rz - p.targetRz) - dampingZ * p.vrz;
      const accRx = -stiffnessTilt * (p.rx - p.targetRx) - dampingTilt * p.vrx;
      const accRy = -stiffnessTilt * (p.ry - p.targetRy) - dampingTilt * p.vry;
      const accStretch =
        -stiffnessStretch * (p.stretch - p.targetStretch) -
        dampingStretch * p.vstretch;

      p.vrz += accRz * dt;
      p.rz += p.vrz * dt;

      p.vrx += accRx * dt;
      p.rx += p.vrx * dt;

      p.vry += accRy * dt;
      p.ry += p.vry * dt;

      p.vstretch += accStretch * dt;
      p.stretch += p.vstretch * dt;

      applyTransforms(p);

      const isSettled =
        !p.isHovering &&
        Math.abs(p.rz - p.targetRz) < 0.02 &&
        Math.abs(p.vrz) < 0.02 &&
        Math.abs(p.rx - p.targetRx) < 0.02 &&
        Math.abs(p.vrx) < 0.02 &&
        Math.abs(p.ry - p.targetRy) < 0.02 &&
        Math.abs(p.vry) < 0.02 &&
        Math.abs(p.stretch - p.targetStretch) < 0.04 &&
        Math.abs(p.vstretch) < 0.04;

      if (isSettled) {
        p.rz = p.targetRz;
        p.vrz = 0;
        p.rx = p.targetRx;
        p.vrx = 0;
        p.ry = p.targetRy;
        p.vry = 0;
        p.stretch = p.targetStretch;
        p.vstretch = 0;
        p.lastFrameTime = 0;
        applyTransforms(p);
        rafRef.current = null;
      } else {
        rafRef.current = window.requestAnimationFrame(stepPhysics);
      }
    },
    [applyTransforms]
  );

  const ensureRunning = useCallback(() => {
    if (reducedMotionRef.current) return;
    if (rafRef.current === null) {
      physicsRef.current.lastFrameTime = performance.now();
      rafRef.current = window.requestAnimationFrame(stepPhysics);
    }
  }, [stepPhysics]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
      if (e.matches && rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
        const p = physicsRef.current;
        p.rz = 0;
        p.rx = 0;
        p.ry = 0;
        p.stretch = 0;
        applyTransforms(p);
      }
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', handleMotionChange);
    } else {
      mq.addListener(handleMotionChange);
    }

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleMotionChange);
      } else {
        mq.removeListener(handleMotionChange);
      }
    };
  }, [applyTransforms]);

  // Synchronized drop-in entrance + natural pendulum swing impulse when revealReady turns true
  useEffect(() => {
    const dropEl = dropWrapRef.current;
    if (!dropEl) return undefined;

    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) {
      hasRevealedRef.current = true;
      gsap.set(dropEl, { opacity: 1, y: 0 });
      return undefined;
    }

    if (!revealReady && !hasRevealedRef.current) {
      gsap.set(dropEl, { opacity: 0, y: -48 });
      return undefined;
    }

    if (revealReady && !hasRevealedRef.current) {
      hasRevealedRef.current = true;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          dropEl,
          { opacity: 0, y: -48 },
          {
            opacity: 1,
            y: 0,
            duration: 0.85,
            delay: 0.18,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }, stageRef);

      const p = physicsRef.current;
      p.rz = -8.5;
      p.vrz = 19;
      p.ry = 10;
      p.vry = -12;
      ensureRunning();

      return () => ctx.revert();
    }

    return undefined;
  }, [revealReady, ensureRunning]);

  const handlePointerEnter = (e) => {
    if (reducedMotionRef.current) return;
    const p = physicsRef.current;
    p.isHovering = true;
    if (!p.isDragging) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      p.vrz += clamp(-relX * 16, -18, 18);
      p.vry += clamp(relX * 20, -22, 22);
      ensureRunning();
    }
  };

  const handlePointerDown = (e) => {
    if (reducedMotionRef.current) return;
    if (e.button !== undefined && e.button !== 0) return;

    e.preventDefault();

    const p = physicsRef.current;
    p.isDragging = true;
    p.dragStartX = e.clientX;
    p.dragStartY = e.clientY;
    p.lastPointerX = e.clientX;
    p.lastPointerY = e.clientY;
    p.lastMoveTime = performance.now();
    p.vrz = 0;
    p.vrx = 0;
    p.vry = 0;
    p.vstretch = 0;

    setIsDraggingUI(true);
    try {
      if (e.pointerId !== undefined) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if synthetic event lacks an active pointerId
    }
    ensureRunning();
  };

  const handlePointerMove = (e) => {
    if (reducedMotionRef.current) return;
    const p = physicsRef.current;
    const now = performance.now();

    if (p.isDragging) {
      const dx = e.clientX - p.dragStartX;
      const dy = e.clientY - p.dragStartY;
      const moveDt = Math.max(0.008, (now - p.lastMoveTime) / 1000);
      const vx = (e.clientX - p.lastPointerX) / moveDt;
      const vy = (e.clientY - p.lastPointerY) / moveDt;

      p.targetRz = clamp(-dx * 0.14, -36, 36);
      p.targetRy = clamp(dx * 0.12, -26, 26);
      p.targetRx = clamp(-dy * 0.09, -22, 22);
      p.targetStretch = clamp(dy * 0.18, -10, 30);

      p.vrz = clamp(-vx * 0.045, -95, 95);
      p.vry = clamp(vx * 0.04, -85, 85);
      p.vrx = clamp(-vy * 0.03, -65, 65);
      p.vstretch = clamp(vy * 0.04, -55, 55);

      p.lastPointerX = e.clientX;
      p.lastPointerY = e.clientY;
      p.lastMoveTime = now;
      ensureRunning();
      return;
    }

    if (p.isHovering) {
      const rect = e.currentTarget.getBoundingClientRect();
      const normX = clamp(
        (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2),
        -1,
        1
      );
      const normY = clamp(
        (e.clientY - (rect.top + rect.height * 0.5)) / (rect.height / 2),
        -1,
        1
      );

      p.targetRz = -normX * 4.5;
      p.targetRy = normX * 11;
      p.targetRx = -normY * 9;
      p.targetStretch = Math.max(0, normY * 3);
      ensureRunning();
    }
  };

  const releasePointer = (e) => {
    const p = physicsRef.current;
    if (p.isDragging) {
      p.isDragging = false;
      setIsDraggingUI(false);
      try {
        if (
          e?.pointerId !== undefined &&
          (!e.currentTarget.hasPointerCapture ||
            e.currentTarget.hasPointerCapture(e.pointerId))
        ) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore if capture was already released
      }
    }
    if (!p.isHovering) {
      p.targetRz = 0;
      p.targetRx = 0;
      p.targetRy = 0;
      p.targetStretch = 0;
    }
    ensureRunning();
  };

  const handlePointerLeave = () => {
    const p = physicsRef.current;
    p.isHovering = false;
    if (!p.isDragging) {
      p.targetRz = 0;
      p.targetRx = 0;
      p.targetRy = 0;
      p.targetStretch = 0;
      ensureRunning();
    }
  };

  return (
    <div
      ref={stageRef}
      style={{ perspective: '1100px' }}
      className={`relative z-20 flex flex-col items-center select-none ${className}`}
    >
      <div
        ref={dropWrapRef}
        style={
          !revealReady && !hasRevealedRef.current
            ? { opacity: 0, transform: 'translateY(-48px)' }
            : undefined
        }
        className="relative flex flex-col items-center [transform-style:preserve-3d] will-change-transform"
      >
        {/* Top Ceiling Anchor Bracket */}
        <div
          aria-hidden="true"
          className="relative z-20 w-12 h-2.5 rounded-b-md bg-gradient-to-b from-neutral-600 via-neutral-800 to-neutral-950 border-x border-b border-white/20 shadow-[0_4px_12px_rgba(0,0,0,0.8)] pointer-events-none"
        />

        {/* 3D Pendulum Assembly anchored at top center */}
        <div
          ref={pendulumRef}
          style={{ transformOrigin: '50% 0%' }}
          className="relative flex flex-col items-center [transform-style:preserve-3d] will-change-transform"
        >
          {/* Matte Black Woven Lanyard V-Strap Assembly */}
          <div
            aria-hidden="true"
            className="relative w-32 h-32 sm:h-36 flex justify-center overflow-visible pointer-events-none"
          >
            {/* Back angled woven strap */}
            <div
              style={{
                backgroundColor: '#111111',
                backgroundImage:
                  'repeating-linear-gradient(45deg, rgba(255,255,255,0.045) 0px, rgba(255,255,255,0.045) 2px, transparent 2px, transparent 5px)',
                transform: 'translateX(12px) rotate(9deg)',
                transformOrigin: '50% 100%',
              }}
              className="absolute -top-3 bottom-1 w-8 rounded-sm border-x border-white/[0.12] opacity-85 shadow-md overflow-hidden"
            />

            {/* Front primary woven strap with crisp ID CARD lettering */}
            <div
              style={{
                backgroundColor: '#111111',
                backgroundImage:
                  'repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0px, rgba(255,255,255,0.06) 2px, transparent 2px, transparent 5px)',
                transform: 'translateX(-8px) rotate(-7deg)',
                transformOrigin: '50% 100%',
              }}
              className="absolute -top-3 bottom-1 w-9 rounded-sm border-x border-white/[0.2] shadow-[0_8px_20px_rgba(0,0,0,0.85)] flex items-center justify-center overflow-hidden"
            >
              <span className="absolute inset-y-0 left-1 border-l border-dashed border-white/15" />
              <span className="absolute inset-y-0 right-1 border-r border-dashed border-white/15" />
              <span className="font-mono text-[10px] font-bold tracking-[0.3em] text-white/90 -rotate-90 whitespace-nowrap">
                ID CARD
              </span>
            </div>

            {/* Stitched Canvas Crimp Tab */}
            <div className="absolute bottom-0 w-10 h-4 rounded-[3px] bg-[#161616] border border-white/25 shadow-md flex items-center justify-center">
              <span className="w-6 h-[1px] bg-white/30" />
            </div>
          </div>

          {/* Metallic Silver / Chrome Clasp, Ring & Punch-Slot Clip */}
          <div
            aria-hidden="true"
            className="relative z-20 -mt-0.5 flex flex-col items-center pointer-events-none"
          >
            <div className="w-8 h-3.5 rounded-b-full border-[2.5px] border-neutral-300 bg-transparent shadow-[0_2px_6px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.8)]" />
            <div
              style={{
                background:
                  'linear-gradient(90deg, #52525b 0%, #f4f4f5 38%, #a1a1aa 65%, #3f3f46 100%)',
              }}
              className="-mt-1 w-3.5 h-3.5 rounded-[3px] border border-white/40 shadow"
            />
            <div
              style={{
                background:
                  'linear-gradient(135deg, #e4e4e7 0%, #71717a 48%, #f4f4f5 72%, #3f3f46 100%)',
              }}
              className="-mt-0.5 w-5 h-5 rounded-b-md border border-white/50 shadow-[0_4px_10px_rgba(0,0,0,0.75)] flex items-center justify-center"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-900 border border-white/60" />
            </div>
          </div>

          {/* Outermost Vertical ID Badge Frame (including 6px White Border) with Direct Pointer Capture */}
          {/* Static (non-rotating) hit area wrapping the card so any point of the card, edges and border included, grabs it */}
          <div
            onPointerEnter={handlePointerEnter}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={releasePointer}
            onPointerCancel={releasePointer}
            onPointerLeave={handlePointerLeave}
            draggable={false}
            className={`relative z-20 -mt-2.5 -mx-6 -mb-6 px-6 pb-6 select-none touch-none cursor-grab active:cursor-grabbing ${
              isDraggingUI ? 'cursor-grabbing' : ''
            }`}
          >
          <div
            ref={cardPivotRef}
            draggable={false}
            style={{ transformOrigin: '50% 0%' }}
            className="relative z-20 w-[262px] sm:w-[278px] rounded-[20px] border-[6px] border-white bg-[#0d0d0d] text-white shadow-[0_28px_65px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.12)] overflow-hidden [transform-style:preserve-3d] will-change-transform select-none"
          >
            {/* Interactive Specular Sheen */}
            <div
              ref={sheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-200"
            />

            {/* Minimalist Top White Bezel & Badge Punch Slot */}
            <div
              draggable={false}
              className="pointer-events-none select-none bg-white text-[#0a0a0a] px-4 pt-2.5 pb-2 flex flex-col items-center"
            >
              <div
                aria-hidden="true"
                className="w-14 h-2.5 rounded-full bg-[#0a0a0a] border border-neutral-300 shadow-inner pointer-events-none"
              />
            </div>

            {/* Monochrome Portrait & Identity Content */}
            <div
              draggable={false}
              className="pointer-events-none select-none p-3.5 pb-3 bg-[#121212]"
            >
              <div
                draggable={false}
                className="pointer-events-none select-none relative aspect-[4/4.3] w-full rounded-xl overflow-hidden bg-[#1a1a1a] border border-white/[0.16]"
              >
                <img
                  src={imgSrc}
                  onError={() => {
                    if (imgSrc !== fallbackSrc) {
                      setImgSrc(fallbackSrc);
                    }
                  }}
                  draggable={false}
                  alt={name}
                  className="w-full h-full grayscale contrast-125 object-cover object-center pointer-events-none select-none"
                />
              </div>

              {/* Ultra-Clean Minimalist Identity Typography */}
              <div
                draggable={false}
                className="pointer-events-none select-none mt-3.5 space-y-1"
              >
                <div className="pointer-events-none select-none font-display text-[15px] sm:text-base font-extrabold tracking-tight text-white uppercase leading-snug">
                  {name}
                </div>
                <div className="pointer-events-none select-none font-mono text-[11px] font-semibold tracking-[0.12em] text-neutral-300 uppercase">
                  <LangTypeText text={role} />
                </div>
              </div>

              <div
                draggable={false}
                className="pointer-events-none select-none mt-3 pt-2.5 border-t border-white/[0.12] font-mono text-[9.5px] text-neutral-400 tracking-wider uppercase truncate"
              >
                <LangTypeText text={schoolLabel} />
              </div>
              <div
                draggable={false}
                className="pointer-events-none select-none mt-1 font-mono text-[9px] text-neutral-500 tracking-[0.12em] uppercase truncate"
              >
                <LangTypeText text={subLabel} />
              </div>
            </div>

            {/* Minimalist Monochrome Barcode Strip */}
            <div
              draggable={false}
              className="pointer-events-none select-none bg-white text-[#0a0a0a] px-4 py-2.5 flex items-center justify-center"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 92 16"
                className="pointer-events-none h-3.5 w-36 fill-[#0a0a0a]"
              >
                {(() => {
                  let x = 0;
                  return BARCODE_BARS.map((barWidth, idx) => {
                    const rect = (
                      <rect
                        key={idx}
                        x={x}
                        y={0}
                        width={barWidth}
                        height={16}
                      />
                    );
                    x += barWidth + (idx % 2 === 0 ? 1.5 : 1);
                    return rect;
                  });
                })()}
              </svg>
            </div>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LanyardIDCard;

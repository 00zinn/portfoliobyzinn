import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from 'react';
import gsap from 'gsap';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export const Card = forwardRef(function Card(
  { className = '', style, children, ...rest },
  ref
) {
  const hasCustomBorderStyle = className.includes('border-dashed');
  const defaultBorderClasses = hasCustomBorderStyle
    ? ''
    : 'border border-white/[0.14]';

  return (
    <div
      ref={ref}
      style={style}
      className={`absolute rounded-2xl bg-[#141414] ${defaultBorderClasses} shadow-[0_22px_50px_rgba(0,0,0,0.72)] [transform-style:preserve-3d] [backface-visibility:hidden] will-change-transform select-none touch-none cursor-grab active:cursor-grabbing ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
});

const makeSlot = (i, cardDist, vertDist, total) => ({
  x: i * cardDist,
  y: -i * vertDist,
  z: -i * cardDist * 1.5,
  zIndex: total - i,
});

export function CardSwap({
  width = 420,
  height = 300,
  cardDistance = 40,
  verticalDistance = 40,
  delay = 4000,
  pauseOnHover = true,
  skewAmount = 4,
  easing = 'elastic',
  onCardClick,
  className = '',
  children,
}) {
  const childArr = useMemo(() => Children.toArray(children), [children]);
  const total = childArr.length;

  const padX = 12;
  const padY = 14;
  const fanOffsetX = Math.max(0, total - 1) * cardDistance;
  const fanOffsetY = Math.max(0, total - 1) * verticalDistance;
  const stageWidth = width + fanOffsetX + padX * 2;
  const stageHeight = height + fanOffsetY + padY * 2;

  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const orderRef = useRef(childArr.map((_, idx) => idx));
  const tlRef = useRef(null);
  const intervalRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isDraggingRef = useRef(false);
  const reducedMotionRef = useRef(false);
  const suppressSyntheticClickRef = useRef(false);
  const windowListenersCleanupRef = useRef(null);

  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    cardIndex: -1,
    baseSlot: null,
    startX: 0,
    startY: 0,
    dx: 0,
    dy: 0,
  });

  const [layoutMetrics, setLayoutMetrics] = useState(() => {
    if (typeof window === 'undefined') {
      return { scale: 1, containerWidth: stageWidth };
    }
    const estAvail = Math.max(260, window.innerWidth - 40);
    return {
      scale: Math.min(1, estAvail / stageWidth),
      containerWidth: Math.min(stageWidth, estAvail),
    };
  });

  const scaleRef = useRef(layoutMetrics.scale);
  scaleRef.current = layoutMetrics.scale;

  // Responsive proportional scaling so width={420} + cardDistance never overflows 375px/390px mobile
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const updateScale = () => {
      const availWidth = el.clientWidth || window.innerWidth - 32;
      const nextScale = Math.min(1, Math.max(0.45, availWidth / stageWidth));
      setLayoutMetrics((prev) => {
        if (
          Math.abs(prev.scale - nextScale) < 0.005 &&
          Math.abs(prev.containerWidth - availWidth) < 1
        ) {
          return prev;
        }
        return { scale: nextScale, containerWidth: availWidth };
      });
    };

    updateScale();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateScale);
      ro.observe(el);
    }
    window.addEventListener('resize', updateScale);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, [stageWidth]);

  const moveEase =
    easing === 'linear' ? 'power2.inOut' : 'elastic.out(0.65, 0.9)';
  const dropDur = easing === 'linear' ? 0.45 : 0.72;
  const promoteDur = easing === 'linear' ? 0.55 : 0.95;
  const returnDur = easing === 'linear' ? 0.5 : 0.85;

  const placeCardsImmediately = useCallback(() => {
    orderRef.current.forEach((cardIdx, slotIdx) => {
      const el = cardRefs.current[cardIdx];
      if (!el) return;
      const slot = makeSlot(slotIdx, cardDistance, verticalDistance, total);
      gsap.set(el, {
        x: slot.x,
        y: slot.y,
        z: slot.z,
        zIndex: slot.zIndex,
        skewY: skewAmount,
        rotationZ: 0,
        opacity: 1,
        force3D: true,
        transformOrigin: 'center center',
      });
    });
  }, [cardDistance, verticalDistance, total, skewAmount]);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const detachWindowDragListeners = useCallback(() => {
    if (windowListenersCleanupRef.current) {
      windowListenersCleanupRef.current();
      windowListenersCleanupRef.current = null;
    }
  }, []);

  const swapNext = useCallback(() => {
    if (
      total < 2 ||
      isDraggingRef.current ||
      (pauseOnHover && isHoveredRef.current) ||
      reducedMotionRef.current ||
      tlRef.current?.isActive()
    ) {
      return;
    }

    const [frontIdx, ...restIndices] = orderRef.current;
    const elFront = cardRefs.current[frontIdx];
    if (!elFront) return;

    const nextOrder = [...restIndices, frontIdx];
    orderRef.current = nextOrder;

    const tl = gsap.timeline();
    tlRef.current = tl;

    tl.to(elFront, {
      y: `+=${height + 80}`,
      rotationZ: -3,
      opacity: 0.35,
      duration: dropDur,
      ease: 'power2.in',
      force3D: true,
    });

    tl.addLabel('promote', `-=${dropDur * 0.48}`);
    restIndices.forEach((cardIdx, idx) => {
      const el = cardRefs.current[cardIdx];
      if (!el) return;
      const slot = makeSlot(idx, cardDistance, verticalDistance, total);
      tl.set(el, { zIndex: slot.zIndex }, 'promote');
      tl.to(
        el,
        {
          x: slot.x,
          y: slot.y,
          z: slot.z,
          skewY: skewAmount,
          rotationZ: 0,
          opacity: 1,
          duration: promoteDur,
          ease: moveEase,
          force3D: true,
        },
        `promote+=${idx * 0.09}`
      );
    });

    const backSlot = makeSlot(
      total - 1,
      cardDistance,
      verticalDistance,
      total
    );
    tl.addLabel('return', `promote+=${promoteDur * 0.28}`);
    tl.set(
      elFront,
      {
        zIndex: backSlot.zIndex,
        x: backSlot.x,
        z: backSlot.z,
      },
      'return'
    );
    tl.to(
      elFront,
      {
        y: backSlot.y,
        rotationZ: 0,
        opacity: 1,
        skewY: skewAmount,
        duration: returnDur,
        ease: moveEase,
        force3D: true,
      },
      'return'
    );
  }, [
    total,
    pauseOnHover,
    height,
    dropDur,
    cardDistance,
    verticalDistance,
    skewAmount,
    promoteDur,
    moveEase,
    returnDur,
  ]);

  const startTimer = useCallback(() => {
    stopTimer();
    if (
      total < 2 ||
      reducedMotionRef.current ||
      isDraggingRef.current ||
      (pauseOnHover && isHoveredRef.current)
    ) {
      return;
    }
    intervalRef.current = window.setInterval(swapNext, delay);
  }, [delay, pauseOnHover, stopTimer, swapNext, total]);

  // Initialize card positions & interval cycle
  useEffect(() => {
    if (orderRef.current.length !== total) {
      orderRef.current = Array.from({ length: total }, (_, idx) => idx);
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    placeCardsImmediately();
    startTimer();

    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        tlRef.current?.kill();
        stopTimer();
        placeCardsImmediately();
      } else {
        startTimer();
      }
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', handleMotionChange);
    } else {
      mq.addListener(handleMotionChange);
    }

    return () => {
      detachWindowDragListeners();
      stopTimer();
      tlRef.current?.kill();
      tlRef.current = null;
      cardRefs.current.forEach((el) => {
        if (el) gsap.killTweensOf(el);
      });
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleMotionChange);
      } else {
        mq.removeListener(handleMotionChange);
      }
    };
  }, [
    total,
    placeCardsImmediately,
    startTimer,
    stopTimer,
    detachWindowDragListeners,
  ]);

  const handleMouseEnter = () => {
    if (!pauseOnHover) return;
    isHoveredRef.current = true;
    if (!isDraggingRef.current) {
      tlRef.current?.pause();
    }
    stopTimer();
  };

  const handleMouseLeave = () => {
    if (!pauseOnHover) return;
    isHoveredRef.current = false;
    if (!isDraggingRef.current) {
      tlRef.current?.play();
      startTimer();
    }
  };

  const focusAndInspectCard = useCallback(
    (cardIndex) => {
      const currentPos = orderRef.current.indexOf(cardIndex);
      if (currentPos > 0 && total >= 2) {
        tlRef.current?.kill();
        const nextOrder = [
          cardIndex,
          ...orderRef.current.filter((idx) => idx !== cardIndex),
        ];
        orderRef.current = nextOrder;

        if (reducedMotionRef.current) {
          placeCardsImmediately();
        } else {
          const tl = gsap.timeline();
          tlRef.current = tl;
          nextOrder.forEach((cIdx, slotIdx) => {
            const el = cardRefs.current[cIdx];
            if (!el) return;
            const slot = makeSlot(
              slotIdx,
              cardDistance,
              verticalDistance,
              total
            );
            tl.set(el, { zIndex: slot.zIndex }, 0);
            tl.to(
              el,
              {
                x: slot.x,
                y: slot.y,
                z: slot.z,
                skewY: skewAmount,
                rotationZ: 0,
                opacity: 1,
                duration: 0.62,
                ease: 'power3.out',
                force3D: true,
              },
              slotIdx * 0.05
            );
          });
        }
        startTimer();
      }

      onCardClick?.(cardIndex);
    },
    [
      cardDistance,
      onCardClick,
      placeCardsImmediately,
      skewAmount,
      startTimer,
      total,
      verticalDistance,
    ]
  );

  // Keep latest handlers in a ref so window-level pointer listeners always see fresh props/callbacks
  const pointerHandlersRef = useRef({ move: null, finish: null });

  pointerHandlersRef.current.move = (e) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    if (
      st.pointerId != null &&
      e?.pointerId != null &&
      e.pointerId !== st.pointerId
    ) {
      return;
    }

    const dx = e.clientX - st.startX;
    const dy = e.clientY - st.startY;
    st.dx = dx;
    st.dy = dy;

    const dist = Math.hypot(dx, dy);
    if (dist < 6) return;

    suppressSyntheticClickRef.current = true;

    const el = cardRefs.current[st.cardIndex];
    if (!el || !st.baseSlot) return;

    const invScale = 1 / (scaleRef.current || 1);
    const localDx = dx * invScale;
    const localDy = dy * invScale;
    const dynamicRot = clamp(dx * 0.045, -15, 15);
    const dynamicSkew = skewAmount * (1 - Math.min(1, dist / 140));

    gsap.set(el, {
      x: st.baseSlot.x + localDx,
      y: st.baseSlot.y + localDy,
      z: st.baseSlot.z + 24,
      zIndex: total + 5,
      rotationZ: dynamicRot,
      skewY: dynamicSkew,
      opacity: 1,
      force3D: true,
    });
  };

  pointerHandlersRef.current.finish = (e, isCancelled = false) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    if (
      st.pointerId != null &&
      e?.pointerId != null &&
      e.pointerId !== st.pointerId
    ) {
      return;
    }

    const cardIndex = st.cardIndex;
    const dx = e?.clientX !== undefined ? e.clientX - st.startX : st.dx;
    const dy = e?.clientY !== undefined ? e.clientY - st.startY : st.dy;
    const dist = Math.hypot(dx, dy);
    const baseSlot =
      st.baseSlot ||
      makeSlot(
        Math.max(0, orderRef.current.indexOf(cardIndex)),
        cardDistance,
        verticalDistance,
        total
      );

    st.active = false;
    isDraggingRef.current = false;
    detachWindowDragListeners();

    const el = cardRefs.current[cardIndex];
    try {
      if (el && st.pointerId != null) {
        el.releasePointerCapture?.(st.pointerId);
      }
    } catch {
      // Ignore if pointer capture was not active
    }

    // 1. Click (< 6px pointer movement): focus card & open modal
    if (!isCancelled && dist < 6) {
      suppressSyntheticClickRef.current = true;
      if (el) {
        gsap.set(el, {
          x: baseSlot.x,
          y: baseSlot.y,
          z: baseSlot.z,
          zIndex: baseSlot.zIndex,
          rotationZ: 0,
          skewY: skewAmount,
        });
      }
      focusAndInspectCard(cardIndex);
      startTimer();
      return;
    }

    suppressSyntheticClickRef.current = true;

    // 2. Dragged > 100px: slide card out and transition next card forward, sending pulled card to back slot
    if (!isCancelled && dist > 100 && total >= 2 && el) {
      const restIndices = orderRef.current.filter((idx) => idx !== cardIndex);
      const nextOrder = [...restIndices, cardIndex];
      orderRef.current = nextOrder;

      if (reducedMotionRef.current) {
        placeCardsImmediately();
        startTimer();
        return;
      }

      const invScale = 1 / (scaleRef.current || 1);
      const outX = baseSlot.x + dx * invScale * 1.3;
      const outY = baseSlot.y + dy * invScale * 1.3 + 36;
      const backSlot = makeSlot(
        total - 1,
        cardDistance,
        verticalDistance,
        total
      );

      const tl = gsap.timeline({
        onComplete: () => {
          startTimer();
        },
      });
      tlRef.current = tl;

      tl.to(
        el,
        {
          x: outX,
          y: outY,
          rotationZ: clamp(dx * 0.06, -18, 18),
          opacity: 0.25,
          duration: 0.22,
          ease: 'power2.out',
          force3D: true,
        },
        0
      );

      restIndices.forEach((cIdx, idx) => {
        const restEl = cardRefs.current[cIdx];
        if (!restEl) return;
        const slot = makeSlot(idx, cardDistance, verticalDistance, total);
        tl.set(restEl, { zIndex: slot.zIndex }, 0.04);
        tl.to(
          restEl,
          {
            x: slot.x,
            y: slot.y,
            z: slot.z,
            skewY: skewAmount,
            rotationZ: 0,
            opacity: 1,
            duration: promoteDur * 0.85,
            ease: moveEase,
            force3D: true,
          },
          0.04 + idx * 0.07
        );
      });

      tl.set(el, { zIndex: backSlot.zIndex }, 0.22);
      tl.to(
        el,
        {
          x: backSlot.x,
          y: backSlot.y,
          z: backSlot.z,
          rotationZ: 0,
          opacity: 1,
          skewY: skewAmount,
          duration: returnDur * 0.9,
          ease: moveEase,
          force3D: true,
        },
        0.22
      );
      return;
    }

    // 3. Dragged <= 100px (or cancelled): spring smoothly back to original slot
    if (el) {
      gsap.set(el, { zIndex: baseSlot.zIndex });
      if (reducedMotionRef.current) {
        placeCardsImmediately();
      } else {
        gsap.to(el, {
          x: baseSlot.x,
          y: baseSlot.y,
          z: baseSlot.z,
          rotationZ: 0,
          opacity: 1,
          skewY: skewAmount,
          duration: 0.65,
          ease: 'elastic.out(1, 0.65)',
          force3D: true,
        });
      }
    }
    startTimer();
  };

  const handleCardPointerDown = (e, cardIndex) => {
    if (e.button !== undefined && e.button !== 0) return;

    const el = cardRefs.current[cardIndex];
    if (!el) return;

    detachWindowDragListeners();

    if (tlRef.current?.isActive()) {
      tlRef.current.kill();
      placeCardsImmediately();
    }
    gsap.killTweensOf(el);

    stopTimer();
    isDraggingRef.current = true;
    suppressSyntheticClickRef.current = false;

    const slotIdx = Math.max(0, orderRef.current.indexOf(cardIndex));
    const baseSlot = makeSlot(slotIdx, cardDistance, verticalDistance, total);

    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId ?? null,
      cardIndex,
      baseSlot,
      startX: e.clientX,
      startY: e.clientY,
      dx: 0,
      dy: 0,
    };

    try {
      if (e.pointerId !== undefined) {
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }
    } catch {
      // Window listeners below ensure full tracking even without pointer capture
    }

    const onWinMove = (ev) => pointerHandlersRef.current.move?.(ev);
    const onWinUp = (ev) => pointerHandlersRef.current.finish?.(ev, false);
    const onWinCancel = (ev) => pointerHandlersRef.current.finish?.(ev, true);

    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinCancel);
    window.addEventListener('mousemove', onWinMove);
    window.addEventListener('mouseup', onWinUp);

    windowListenersCleanupRef.current = () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinCancel);
      window.removeEventListener('mousemove', onWinMove);
      window.removeEventListener('mouseup', onWinUp);
    };
  };

  const { scale, containerWidth } = layoutMetrics;
  const scaledWidth = stageWidth * scale;
  const scaledHeight = stageHeight * scale;
  const offsetLeft = Math.max(0, (containerWidth - scaledWidth) / 2);

  return (
    <div
      ref={wrapperRef}
      style={{ height: `${Math.ceil(scaledHeight)}px` }}
      className={`relative w-full max-w-full ${className}`}
    >
      {/* Zero-footprint anchor so scaled 3D stage never inflates mobile scrollWidth */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: `${offsetLeft}px`,
          width: 0,
          height: 0,
        }}
      >
        <div
          ref={stageRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            width: `${stageWidth}px`,
            height: `${stageHeight}px`,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="relative perspective-[1200px] [perspective:1200px] [transform-style:preserve-3d]"
        >
          {childArr.map((child, index) => {
            const cardBaseStyle = {
              width: `${width}px`,
              height: `${height}px`,
              left: `${padX}px`,
              top: `${fanOffsetY + padY}px`,
            };

            const interactionProps = {
              tabIndex: 0,
              role: 'button',
              onPointerDown: (e) => {
                if (isValidElement(child)) child.props.onPointerDown?.(e);
                handleCardPointerDown(e, index);
              },
              onClick: (e) => {
                if (suppressSyntheticClickRef.current) {
                  suppressSyntheticClickRef.current = false;
                  return;
                }
                if (isValidElement(child)) child.props.onClick?.(e);
                focusAndInspectCard(index);
              },
              onKeyDown: (e) => {
                if (isValidElement(child)) child.props.onKeyDown?.(e);
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  focusAndInspectCard(index);
                }
              },
            };

            if (isValidElement(child)) {
              return cloneElement(child, {
                key: child.key ?? index,
                ref: (el) => {
                  cardRefs.current[index] = el;
                },
                style: {
                  ...cardBaseStyle,
                  ...(child.props.style || {}),
                },
                ...interactionProps,
              });
            }

            return (
              <Card
                key={index}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                style={cardBaseStyle}
                {...interactionProps}
              >
                {child}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CardSwap;

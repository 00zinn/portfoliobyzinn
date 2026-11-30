import { useEffect, useMemo, useRef, useState } from 'react';

const CURSOR_STYLE_ID = 'typing-text-cursor-keyframes';
const CURSOR_KEYFRAMES_CSS = `
@keyframes typingCursorBlink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
`;

function ensureCursorKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(CURSOR_STYLE_ID)) return;
  const styleEl = document.createElement('style');
  styleEl.id = CURSOR_STYLE_ID;
  styleEl.textContent = CURSOR_KEYFRAMES_CSS;
  document.head.appendChild(styleEl);
}

export function TypingText({
  text = '',
  as: Tag = 'span',
  speed = 50,
  startDelay = 0,
  startWhen = true,
  triggerOnScroll = false,
  threshold = 0.2,
  hideCursorOnComplete = true,
  className = '',
  cursorClassName = '',
  onComplete,
  ...rest
}) {
  const containerRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const normalizedText = useMemo(
    () => String(text ?? '').normalize('NFC'),
    [text]
  );
  const chars = useMemo(() => Array.from(normalizedText), [normalizedText]);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const [hasScrolledIntoView, setHasScrolledIntoView] = useState(!triggerOnScroll);
  const [typedCount, setTypedCount] = useState(() =>
    prefersReducedMotion ? chars.length : 0
  );
  const [cursorPhase, setCursorPhase] = useState('hidden'); // 'hidden' | 'blinking' | 'fading'

  useEffect(() => {
    ensureCursorKeyframes();
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    if (!triggerOnScroll) {
      setHasScrolledIntoView(true);
      return undefined;
    }

    if (prefersReducedMotion) {
      setHasScrolledIntoView(true);
      return undefined;
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setHasScrolledIntoView(true);
      return undefined;
    }

    let observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry && entry.isIntersecting) {
          setHasScrolledIntoView(true);
          if (observer) {
            observer.disconnect();
            observer = null;
          }
        }
      },
      { threshold }
    );

    observer.observe(el);

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [triggerOnScroll, threshold, prefersReducedMotion]);

  const shouldStart = Boolean(startWhen) && hasScrolledIntoView;

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedCount(chars.length);
      setCursorPhase('hidden');
      if (shouldStart && typeof onCompleteRef.current === 'function') {
        onCompleteRef.current();
      }
      return undefined;
    }

    if (!shouldStart) {
      setTypedCount(0);
      setCursorPhase('hidden');
      return undefined;
    }

    setTypedCount(0);
    setCursorPhase(chars.length > 0 ? 'blinking' : 'hidden');

    if (chars.length === 0) {
      if (typeof onCompleteRef.current === 'function') {
        onCompleteRef.current();
      }
      return undefined;
    }

    let delayTimeoutId = null;
    let intervalId = null;
    let fadeTimeoutId = null;
    let hideTimeoutId = null;

    const charDelayMs = Math.max(10, Number(speed) || 50);
    const initialDelayMs = Math.max(0, Number(startDelay) || 0);

    const beginTyping = () => {
      let currentIndex = 0;

      intervalId = window.setInterval(() => {
        currentIndex += 1;
        setTypedCount(currentIndex);

        if (currentIndex >= chars.length) {
          window.clearInterval(intervalId);
          intervalId = null;

          if (typeof onCompleteRef.current === 'function') {
            onCompleteRef.current();
          }

          if (hideCursorOnComplete) {
            fadeTimeoutId = window.setTimeout(() => {
              setCursorPhase('fading');
            }, 220);

            hideTimeoutId = window.setTimeout(() => {
              setCursorPhase('hidden');
            }, 460);
          }
        }
      }, charDelayMs);
    };

    if (initialDelayMs > 0) {
      delayTimeoutId = window.setTimeout(beginTyping, initialDelayMs);
    } else {
      beginTyping();
    }

    return () => {
      if (delayTimeoutId !== null) window.clearTimeout(delayTimeoutId);
      if (intervalId !== null) window.clearInterval(intervalId);
      if (fadeTimeoutId !== null) window.clearTimeout(fadeTimeoutId);
      if (hideTimeoutId !== null) window.clearTimeout(hideTimeoutId);
    };
  }, [
    chars,
    speed,
    startDelay,
    shouldStart,
    hideCursorOnComplete,
    prefersReducedMotion,
  ]);

  const visibleSlice = prefersReducedMotion
    ? normalizedText
    : chars.slice(0, typedCount).join('');

  const hasDisplayUtility = /\b(?:block|inline-block|flex|inline-flex|grid)\b/.test(
    className
  );
  const mergedClassName = [
    !hasDisplayUtility ? 'inline-block' : '',
    'min-h-[1.1em]',
    className.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  const mergedCursorClassName = [
    'ml-[1px] inline-block select-none font-normal text-current transition-opacity duration-200',
    cursorPhase === 'fading' ? 'opacity-0' : 'opacity-100',
    cursorClassName.trim(),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      ref={containerRef}
      aria-label={normalizedText}
      className={mergedClassName}
      {...rest}
    >
      <span aria-hidden="true">{visibleSlice}</span>
      {!prefersReducedMotion && cursorPhase !== 'hidden' ? (
        <span
          aria-hidden="true"
          className={mergedCursorClassName}
          style={
            cursorPhase === 'blinking'
              ? { animation: 'typingCursorBlink 0.85s step-end infinite' }
              : undefined
          }
        >
          |
        </span>
      ) : null}
    </Tag>
  );
}

export default TypingText;

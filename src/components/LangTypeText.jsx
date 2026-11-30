import React, { useEffect, useRef, useState } from 'react';

const LANG_CURSOR_STYLE_ID = 'lang-type-text-cursor-keyframes';
const LANG_CURSOR_CSS = `
@keyframes langTypeCursorBlink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0; }
}
`;

function ensureLangCursorKeyframes() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(LANG_CURSOR_STYLE_ID)) return;
  const styleEl = document.createElement('style');
  styleEl.id = LANG_CURSOR_STYLE_ID;
  styleEl.textContent = LANG_CURSOR_CSS;
  document.head.appendChild(styleEl);
}

export function LangTypeText({
  text = '',
  as: Tag = 'span',
  className = '',
  ...rest
}) {
  const targetText = String(text ?? '').normalize('NFC');

  const [displayText, setDisplayText] = useState(targetText);
  const [isTyping, setIsTyping] = useState(false);

  const displayedRef = useRef(targetText);

  useEffect(() => {
    ensureLangCursorKeyframes();
  }, []);

  useEffect(() => {
    if (targetText === displayedRef.current) {
      setIsTyping(false);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      displayedRef.current = targetText;
      setDisplayText(targetText);
      setIsTyping(false);
      return undefined;
    }

    let cancelled = false;
    let timeoutId = null;

    const oldChars = Array.from(displayedRef.current);
    const newChars = Array.from(targetText);

    // Phase 1 timing: ~15ms/char, capped at ~300ms total even for long paragraphs
    const deleteTickMs =
      oldChars.length > 0
        ? Math.max(10, Math.min(15, Math.floor(300 / oldChars.length)))
        : 12;
    const maxDeleteSteps = Math.max(1, Math.floor(300 / deleteTickMs));
    const deleteStepSize = Math.max(1, Math.ceil(oldChars.length / maxDeleteSteps));

    // Phase 2 timing: ~20ms/char, capped at ~500ms total even for long paragraphs
    const typeTickMs =
      newChars.length > 0
        ? Math.max(10, Math.min(20, Math.floor(500 / newChars.length)))
        : 15;
    const maxTypeSteps = Math.max(1, Math.floor(500 / typeTickMs));
    const typeStepSize = Math.max(1, Math.ceil(newChars.length / maxTypeSteps));

    setIsTyping(true);

    let currentLen = oldChars.length;
    let typedLen = 0;

    const runTypePhase = () => {
      if (cancelled) return;

      if (typedLen < newChars.length) {
        typedLen = Math.min(newChars.length, typedLen + typeStepSize);
        const nextStr = newChars.slice(0, typedLen).join('');
        displayedRef.current = nextStr;
        setDisplayText(nextStr);

        if (typedLen < newChars.length) {
          timeoutId = window.setTimeout(runTypePhase, typeTickMs);
        } else {
          displayedRef.current = targetText;
          setDisplayText(targetText);
          setIsTyping(false);
        }
      } else {
        displayedRef.current = targetText;
        setDisplayText(targetText);
        setIsTyping(false);
      }
    };

    const runDeletePhase = () => {
      if (cancelled) return;

      if (currentLen > 0) {
        currentLen = Math.max(0, currentLen - deleteStepSize);
        const nextStr = oldChars.slice(0, currentLen).join('');
        displayedRef.current = nextStr;
        setDisplayText(nextStr);
        timeoutId = window.setTimeout(runDeletePhase, deleteTickMs);
      } else {
        timeoutId = window.setTimeout(runTypePhase, typeTickMs);
      }
    };

    timeoutId = window.setTimeout(runDeletePhase, deleteTickMs);

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [targetText]);

  return (
    <Tag aria-label={targetText} className={className} {...rest}>
      <span aria-hidden="true">{displayText}</span>
      {isTyping ? (
        <span
          aria-hidden="true"
          className="ml-[1px] inline-block select-none font-normal text-current"
          style={{ animation: 'langTypeCursorBlink 0.65s step-end infinite' }}
        >
          |
        </span>
      ) : null}
    </Tag>
  );
}

export default LangTypeText;

import { TextEngine } from 'spring-text-engine';

const VALID_HEADING_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'div',
  'span',
  'p',
]);

const WORD_OUT = {
  opacity: 0,
  scale: 1.4,
  filter: 'blur(6px)',
};

const WORD_IN = {
  opacity: 1,
  scale: 1,
  filter: 'blur(0px)',
};

const WORD_CONFIG = {
  tension: 98,
  friction: 10,
};

const WORD_STAGGER = 79;

const TEXT_ALIGN_CLASS_RE =
  /^(?:[a-z0-9-]+:)?text-(?:left|center|right|justify|start|end)$/;
const TRANSITION_CLASS_RE = /^(?:[a-z0-9-]+:)?(?:transition(?:-[a-z0-9-]+)?|duration-\d+|ease-[a-z0-9-]+)$/;
const JUSTIFY_CLASS_RE = /^(?:[a-z0-9-]+:)?justify-(?:start|center|end|between|around|evenly)$/;
const FONT_FAMILY_CLASS_RE = /^(?:[a-z0-9-]+:)?font-(?:display|heading|mono|sans|serif)$/;

function sanitizeTokens(className = '') {
  return String(className)
    .split(/\s+/)
    .filter(
      (token) =>
        Boolean(token) &&
        !TEXT_ALIGN_CLASS_RE.test(token) &&
        !TRANSITION_CLASS_RE.test(token)
    );
}

function buildSingleLineClasses(className, justifyClass) {
  const tokens = sanitizeTokens(className).filter(
    (token) => !JUSTIFY_CLASS_RE.test(token)
  );

  if (!tokens.some((token) => FONT_FAMILY_CLASS_RE.test(token))) {
    tokens.unshift('font-display');
  }

  tokens.push(justifyClass);

  if (!tokens.includes('flex-wrap')) {
    tokens.push('flex-wrap');
  }

  if (!tokens.includes('max-w-full')) {
    tokens.push('max-w-full');
  }

  return tokens.join(' ');
}

function buildMultiLineWrapperClasses(className, itemsClass) {
  const tokens = sanitizeTokens(className).filter(
    (token) => !JUSTIFY_CLASS_RE.test(token)
  );

  if (!tokens.some((token) => FONT_FAMILY_CLASS_RE.test(token))) {
    tokens.unshift('font-display');
  }

  if (!tokens.includes('flex')) {
    tokens.push('flex');
  }

  if (!tokens.includes('flex-col')) {
    tokens.push('flex-col');
  }

  tokens.push(itemsClass);

  if (!tokens.includes('max-w-full')) {
    tokens.push('max-w-full');
  }

  return tokens.join(' ');
}

export function ZoomBlurHeading({
  as,
  tag = 'h2',
  text,
  secondaryText,
  secondaryClassName = 'text-[#888888]',
  align = 'start',
  className = '',
  style,
  children,
  ...rest
}) {
  const candidateTag = as || tag || 'h2';
  const resolvedTag = VALID_HEADING_TAGS.has(candidateTag) ? candidateTag : 'h2';

  const isCenter = align === 'center';
  const justifyClass = isCenter ? 'justify-center' : 'justify-start';
  const itemsClass = isCenter ? 'items-center' : 'items-start';

  const resolvedStyle = style ? { ...style } : undefined;
  if (resolvedStyle && 'textAlign' in resolvedStyle) {
    delete resolvedStyle.textAlign;
  }
  if (resolvedStyle && 'transition' in resolvedStyle) {
    delete resolvedStyle.transition;
  }

  const primaryContent =
    children !== undefined && children !== null ? children : (text ?? '');

  if (secondaryText) {
    const Tag = resolvedTag;
    const sanitizedSecondaryClasses = sanitizeTokens(secondaryClassName)
      .filter((token) => !JUSTIFY_CLASS_RE.test(token))
      .join(' ');

    const primaryWordCount =
      typeof primaryContent === 'string'
        ? primaryContent.trim().split(/\s+/).filter(Boolean).length
        : 0;

    return (
      <Tag
        className={buildMultiLineWrapperClasses(className, itemsClass)}
        style={resolvedStyle}
        {...rest}
      >
        <TextEngine
          tag="span"
          mode="once"
          wordOut={WORD_OUT}
          wordIn={WORD_IN}
          wordConfig={WORD_CONFIG}
          wordStagger={WORD_STAGGER}
          className={`text-white ${justifyClass} flex-wrap max-w-full`}
        >
          {primaryContent}
        </TextEngine>
        <TextEngine
          tag="span"
          mode="once"
          wordOut={WORD_OUT}
          wordIn={WORD_IN}
          wordConfig={WORD_CONFIG}
          wordStagger={WORD_STAGGER}
          delayIn={primaryWordCount * WORD_STAGGER}
          className={`${sanitizedSecondaryClasses} ${justifyClass} flex-wrap max-w-full`.trim()}
        >
          {secondaryText}
        </TextEngine>
      </Tag>
    );
  }

  return (
    <TextEngine
      tag={resolvedTag}
      mode="once"
      wordOut={WORD_OUT}
      wordIn={WORD_IN}
      wordConfig={WORD_CONFIG}
      wordStagger={WORD_STAGGER}
      className={buildSingleLineClasses(className, justifyClass)}
      style={resolvedStyle}
      {...rest}
    >
      {primaryContent}
    </TextEngine>
  );
}

export default ZoomBlurHeading;

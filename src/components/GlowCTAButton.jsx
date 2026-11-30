export function GlowCTAButton({
  children,
  href,
  type = 'button',
  variant = 'primary',
  onClick,
  onMouseMove,
  className = '',
  style,
  ...rest
}) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);

    if (typeof onMouseMove === 'function') {
      onMouseMove(e);
    }
  };

  const baseClasses =
    'group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-lg px-6 py-3 font-mono text-xs sm:text-sm font-medium tracking-wide transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]';

  const variantClasses =
    variant === 'secondary'
      ? 'bg-[#141414] text-[#e5e5e5] hover:text-white border border-[rgba(255,255,255,0.14)] hover:border-white/35'
      : 'bg-[#1a1a1a] text-white border border-white/50 hover:border-white hover:bg-[#222222] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_24px_rgba(255,255,255,0.06)]';

  const mergedClassName = [baseClasses, variantClasses, className.trim()]
    .filter(Boolean)
    .join(' ');

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(140px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.2), transparent 80%)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        <span>{children}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
        >
          <path
            d="M3.333 8h9.334M8.667 4l4 4-4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        className={mergedClassName}
        style={style}
        {...rest}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      className={mergedClassName}
      style={style}
      {...rest}
    >
      {innerContent}
    </button>
  );
}

export default GlowCTAButton;

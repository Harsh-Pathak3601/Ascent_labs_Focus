import { forwardRef } from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--text-graphite)] text-[var(--control-fg)] border border-[var(--text-graphite)] hover:opacity-90 active:scale-[0.98]',
  secondary:
    'bg-[var(--bg-surface)] text-[var(--text-graphite)] border border-[var(--border-strong)] hover:bg-[var(--bg-muted)] active:scale-[0.98]',
  ghost:
    'bg-transparent text-[var(--text-olive)] border border-transparent hover:text-[var(--text-graphite)] hover:bg-[var(--bg-muted)]',
  danger:
    'bg-transparent text-[var(--accent-pink)] border border-[var(--accent-pink)]/40 hover:bg-[var(--accent-pink)]/10',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-2.5 text-sm',
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',
    type = 'button',
    className = '',
    disabled = false,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-tight transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

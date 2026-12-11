import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, id, className = '', helperText, ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold text-[var(--text-graphite)]"
        >
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-graphite)] placeholder:text-[var(--text-olive)]/70 transition-colors focus:outline-none focus:border-[var(--text-graphite)] ${
          error ? 'border-[var(--accent-pink)]' : 'border-[var(--border-subtle)]'
        } ${className}`}
        {...props}
      />
      {error && (
        <p className="text-xs text-[var(--accent-pink)] font-medium">{error}</p>
      )}
      {!error && helperText && (
        <p className="text-xs text-[var(--text-olive)]">{helperText}</p>
      )}
    </div>
  );
});

import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Dropdown = forwardRef(function Dropdown(
  { label, error, id, options = [], placeholder, className = '', ...props },
  ref
) {
  const selectId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="text-xs font-semibold text-[var(--text-graphite)]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={selectId}
          className={`w-full appearance-none rounded-xl border bg-[var(--bg-surface)] px-3.5 py-2.5 pr-9 text-sm text-[var(--text-graphite)] transition-colors focus:outline-none focus:border-[var(--text-graphite)] cursor-pointer ${
            error ? 'border-[var(--accent-pink)]' : 'border-[var(--border-subtle)]'
          } ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-olive)]" />
      </div>
      {error && (
        <p className="text-xs text-[var(--accent-pink)] font-medium">{error}</p>
      )}
    </div>
  );
});

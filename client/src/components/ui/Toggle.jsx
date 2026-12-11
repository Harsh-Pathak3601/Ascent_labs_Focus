export function Toggle({ checked, onChange, label, description, id }) {
  const toggleId = id || 'toggle-switch';

  return (
    <div className="flex items-center justify-between gap-4">
      {(label || description) && (
        <label htmlFor={toggleId} className="flex flex-col gap-0.5 cursor-pointer">
          {label && (
            <span className="text-sm font-medium text-[var(--text-graphite)]">
              {label}
            </span>
          )}
          {description && (
            <span className="text-xs text-[var(--text-olive)]">{description}</span>
          )}
        </label>
      )}
      <button
        id={toggleId}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer ${
          checked
            ? 'bg-[var(--text-graphite)] border-[var(--text-graphite)]'
            : 'bg-[var(--bg-muted)] border-[var(--border-strong)]'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full transition-transform duration-200 ${
            checked
              ? 'translate-x-5.5 bg-[var(--control-fg)]'
              : 'translate-x-1 bg-[var(--text-olive)]'
          }`}
        />
      </button>
    </div>
  );
}

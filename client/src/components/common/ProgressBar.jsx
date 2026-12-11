export function ProgressBar({ value = 0, max = 100, label, sublabel, className = '' }) {
  const percentage = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {(label || sublabel) && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-[var(--text-graphite)]">{label}</span>
          {sublabel && <span className="text-[var(--text-olive)]">{sublabel}</span>}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
        <div
          className="h-full rounded-full bg-[var(--accent-pink)] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

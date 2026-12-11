export function StatDisplay({ label, value, caption }) {
  return (
    <div className="flex flex-col gap-1 py-2">
      <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-olive)]">
        {label}
      </span>
      <span className="font-mono-timer text-2xl font-bold tracking-tight text-[var(--text-graphite)]">
        {value}
      </span>
      {caption && <span className="text-xs text-[var(--text-olive)]">{caption}</span>}
    </div>
  );
}

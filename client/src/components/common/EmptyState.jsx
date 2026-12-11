export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 border border-dashed border-[var(--border-subtle)] rounded-xl">
      {Icon && (
        <div className="mb-3 rounded-full bg-[var(--bg-muted)] p-3 text-[var(--text-olive)]">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="font-serif-display text-base font-semibold text-[var(--text-graphite)]">
        {title}
      </h3>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-[var(--text-olive)]">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

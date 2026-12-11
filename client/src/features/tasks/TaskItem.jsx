import { Check, Pencil, Trash2 } from 'lucide-react';

const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export function TaskItem({
  task,
  subjectName,
  onToggleComplete,
  onEdit,
  onDelete,
  compact = false,
}) {
  return (
    <div
      className={`group flex items-start justify-between gap-3 transition-colors hover:bg-[var(--bg-surface)]/70 ${
        compact ? 'px-2 py-3' : 'px-3 py-4'
      }`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <button
          type="button"
          onClick={() => onToggleComplete(task)}
          aria-label={task.completed ? 'Mark task pending' : 'Mark task complete'}
          className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[4px] border transition-colors cursor-pointer ${
            task.completed
              ? 'bg-[var(--text-olive)] border-[var(--text-olive)] text-[var(--control-fg)]'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--text-graphite)]'
          }`}
        >
          {task.completed && <Check className="w-3 h-3" />}
        </button>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`text-sm font-medium ${
                task.completed
                  ? 'line-through text-[var(--text-olive)]'
                  : 'text-[var(--text-graphite)]'
              }`}
            >
              {task.title}
            </span>
            {task.priority === 'high' && !task.completed && (
              <span
                className="inline-block h-1.5 w-1.5 rounded-full"
                title="High priority"
                style={{ backgroundColor: 'var(--accent-pink)' }}
              />
            )}
          </div>

          {!compact && task.description && (
            <p className="mt-1 text-xs text-[var(--text-olive)] leading-relaxed">
              {task.description}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-2.5 text-[11px] text-[var(--text-olive)]">
            {subjectName && (
              <span className="font-medium text-[var(--text-graphite)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] rounded px-1.5 py-0.5">
                {subjectName}
              </span>
            )}
            {task.priority && (
              <span className="font-mono-timer uppercase tracking-wider text-[10px]">
                {PRIORITY_LABELS[task.priority] || task.priority}
              </span>
            )}
          </div>
        </div>
      </div>

      {(onEdit || onDelete) && (
        <div className="flex items-center gap-1 shrink-0 opacity-75 group-hover:opacity-100">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label="Edit task"
              className="p-1.5 rounded-md text-[var(--text-olive)] hover:text-[var(--text-graphite)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label="Delete task"
              className="p-1.5 rounded-md text-[var(--text-olive)] hover:text-[var(--accent-pink)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

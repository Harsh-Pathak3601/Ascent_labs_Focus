import { BookOpen } from 'lucide-react';
import { ProgressBar } from '../../components/common/ProgressBar';
import { EmptyState } from '../../components/common/EmptyState';
import { formatDurationMinutes } from '../../utils/time';

export function SubjectBreakdown({ items = [] }) {
  return (
    <div className="rounded-2xl atelier-surface p-6">
      <div className="mb-5 pb-3 border-b border-[var(--border-subtle)]">
        <h2 className="text-base font-bold tracking-tight text-[var(--text-graphite)]">
          Subject Breakdown
        </h2>
        <p className="text-xs text-[var(--text-olive)] mt-0.5">
          Distribution of completed focus sessions by subject
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No recorded sessions yet"
          description="Complete a focus session on the timer page to see your subject breakdown."
        />
      ) : (
        <div className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => (
            <div key={item.subjectId} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-semibold text-[var(--text-graphite)] truncate">
                    {item.name}
                  </span>
                  {item.code && (
                    <span className="font-mono-timer text-[11px] text-[var(--text-olive)]">
                      {item.code}
                    </span>
                  )}
                </div>
                <span className="font-mono-timer text-xs text-[var(--text-olive)] shrink-0">
                  {formatDurationMinutes(item.minutes)} · {item.percentage}%
                </span>
              </div>
              <ProgressBar value={item.percentage} max={100} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

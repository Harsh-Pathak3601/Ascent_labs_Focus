import { PageHeader } from '../components/common/PageHeader';
import { ProgressBar } from '../components/common/ProgressBar';
import { StatDisplay } from '../components/common/StatDisplay';
import { AppLayout } from '../components/layout/AppLayout';
import { SubjectBreakdown } from '../features/analytics/SubjectBreakdown';
import { WeeklyStudyChart } from '../features/analytics/WeeklyStudyChart';
import { useAnalytics } from '../hooks/useAnalytics';
import { formatDurationMinutes } from '../utils/time';

export function ProgressPage() {
  const { analytics, loading, error } = useAnalytics();

  return (
    <AppLayout>
      <PageHeader
        title="Study Progress"
        subtitle="Real study metrics calculated from your completed focus sessions."
      />

      {error && (
        <div className="mb-6 rounded-xl border border-[var(--accent-pink)] px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading || !analytics ? (
        <div className="py-12 text-center text-sm text-[var(--text-olive)]">
          Calculating study records...
        </div>
      ) : (
        <div className="space-y-6">
          {/* 4-Card KPI Row */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl atelier-surface p-5">
              <StatDisplay
                label="Studied Today"
                value={formatDurationMinutes(analytics.totalMinutesToday)}
                caption="Total focus time today"
                accent
              />
            </div>
            <div className="rounded-2xl atelier-surface p-5">
              <StatDisplay
                label="Focus Sessions"
                value={analytics.completedSessionsToday}
                caption={`${analytics.totalFocusSessions} total recorded`}
              />
            </div>
            <div className="rounded-2xl atelier-surface p-5">
              <StatDisplay
                label="Average Session"
                value={`${analytics.averageSessionDuration}m`}
                caption="Per focus block"
              />
            </div>
            <div className="rounded-2xl atelier-surface p-5 flex flex-col justify-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-[var(--text-olive)]">
                Daily Goal
              </span>
              <span className="font-mono-timer text-2xl font-bold text-[var(--text-graphite)]">
                {analytics.dailyGoalPercentage}%
              </span>
              <ProgressBar
                value={analytics.totalMinutesToday}
                max={analytics.dailyGoalMinutes}
              />
            </div>
          </section>

          {/* Charts & Breakdown */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <WeeklyStudyChart data={analytics.weeklyChart} />
            </div>
            <div className="lg:col-span-5">
              <SubjectBreakdown items={analytics.subjectBreakdown} />
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}

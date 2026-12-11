import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckSquare, Flame } from 'lucide-react';
import { AppLayout } from '../components/layout/AppLayout';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import { StatDisplay } from '../components/common/StatDisplay';
import { SubjectSelector } from '../features/subjects/SubjectSelector';
import { TaskItem } from '../features/tasks/TaskItem';
import { CircularTimer } from '../features/timer/CircularTimer';
import { SoundscapeSelector } from '../features/timer/SoundscapeSelector';
import { TimerControls } from '../features/timer/TimerControls';
import { useAnalytics } from '../hooks/useAnalytics';
import { useAuth } from '../hooks/useAuth';
import { useSettings } from '../hooks/useSettings';
import { useSubjects } from '../hooks/useSubjects';
import { useTasks } from '../hooks/useTasks';
import { useTimer } from '../hooks/useTimer';
import { useToast } from '../hooks/useToast';
import { formatDurationMinutes } from '../utils/time';

const MOTIVATIONAL_NOTES = {
  focusIdle: 'Pick one task, clear the noise, and give it one full block.',
  focusRunning: 'Deep work in progress. Stay with the problem in front of you.',
  focusPaused: 'Paused. Take a breath and resume when you are ready.',
  shortBreak: 'Step away from the screen for a few minutes.',
  longBreak: 'Recharge properly before your next cycle begins.',
};

export function TimerPage() {
  const { user } = useAuth();
  const { settings } = useSettings();
  const { subjects, addSubject } = useSubjects();
  const { tasks, loading: tasksLoading, toggleTaskComplete } = useTasks();
  const { analytics, refetch: refetchAnalytics } = useAnalytics();
  const { showToast } = useToast();

  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  const handleSessionComplete = (completedMode) => {
    if (completedMode === 'focus') {
      if (user) {
        showToast('Focus session saved to your progress.', 'accent');
        refetchAnalytics();
      } else {
        showToast('Focus block complete! Sign in to save your history.', 'accent');
      }
    } else {
      showToast('Break complete. Ready for the next block.');
    }
  };

  const handleSessionError = (message) => {
    showToast(message || 'Could not save session. Queued for retry.');
  };

  const timer = useTimer({
    settings,
    selectedSubjectId,
    isAuthenticated: Boolean(user),
    onSessionComplete: handleSessionComplete,
    onSessionError: handleSessionError,
  });

  // Keyboard shortcuts: Space (Start/Pause/Resume), R (Reset)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (timer.status === 'idle') timer.start();
        else if (timer.status === 'running') timer.pause();
        else if (timer.status === 'paused') timer.resume();
      } else if (e.key === 'r' || e.key === 'R') {
        if (timer.status !== 'idle') {
          e.preventDefault();
          timer.reset();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [timer]);

  const subjectMap = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );

  const selectedSubject = subjectMap.get(selectedSubjectId);

  const motivationalMessage = useMemo(() => {
    if (timer.mode === 'shortBreak') return MOTIVATIONAL_NOTES.shortBreak;
    if (timer.mode === 'longBreak') return MOTIVATIONAL_NOTES.longBreak;
    if (timer.status === 'running') return MOTIVATIONAL_NOTES.focusRunning;
    if (timer.status === 'paused') return MOTIVATIONAL_NOTES.focusPaused;
    return MOTIVATIONAL_NOTES.focusIdle;
  }, [timer.mode, timer.status]);

  const todaysTasks = useMemo(() => {
    const pending = tasks.filter((t) => !t.completed);
    const completed = tasks.filter((t) => t.completed);
    return [...pending, ...completed].slice(0, 5);
  }, [tasks]);

  const totalMinutesToday = analytics?.totalMinutesToday ?? 0;
  const completedSessionsToday = analytics?.completedSessionsToday ?? 0;
  const dailyGoalMinutes = analytics?.dailyGoalMinutes ?? settings.dailyGoalMinutes ?? 120;
  const dailyGoalPercentage = analytics?.dailyGoalPercentage ?? 0;

  const todayDateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const cycleProgress = completedSessionsToday % 4;

  return (
    <AppLayout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Primary Timer Studio Panel */}
        <section className="lg:col-span-7 h-full rounded-2xl atelier-surface p-6 sm:p-8 flex flex-col items-center justify-between text-center">
          <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-6 border-b border-[var(--border-subtle)] text-left">
            <div>
              <span className="font-mono-timer text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-olive)]">
                {todayDateLabel}
              </span>
              <h1 className="text-xl font-bold tracking-tight text-[var(--text-graphite)]">
                Study Session
              </h1>
            </div>

            {user && (
              <div className="w-full sm:w-56">
                <SubjectSelector
                  subjects={subjects}
                  selectedSubjectId={selectedSubjectId}
                  onSelectSubject={setSelectedSubjectId}
                  onAddSubject={addSubject}
                />
              </div>
            )}
          </div>

          <div className="flex flex-col items-center py-6">
            <CircularTimer
              secondsLeft={timer.secondsLeft}
              progress={timer.progress}
              mode={timer.mode}
              status={timer.status}
              subjectName={selectedSubject?.name}
            />

            <div className="mt-7">
              <TimerControls
                mode={timer.mode}
                status={timer.status}
                onSwitchMode={timer.switchMode}
                onStart={timer.start}
                onPause={timer.pause}
                onResume={timer.resume}
                onReset={timer.reset}
              />
            </div>

            {/* 4-Block Cycle Indicator */}
            <div
              className="mt-6 flex items-center gap-2"
              aria-label="Pomodoro cycle progress"
              title={`${completedSessionsToday} focus sessions completed today`}
            >
              {[0, 1, 2, 3].map((idx) => (
                <span
                  key={idx}
                  className="h-1.5 w-6 rounded-full transition-colors"
                  style={{
                    backgroundColor:
                      idx < cycleProgress
                        ? 'var(--accent-pink)'
                        : 'var(--bg-muted)',
                  }}
                />
              ))}
            </div>
          </div>

          <div className="w-full pt-5 border-t border-[var(--border-subtle)] flex flex-col items-center">
            <p className="max-w-md text-sm text-[var(--text-olive)]">
              {motivationalMessage}
            </p>

            <div className="mt-3 hidden sm:flex items-center gap-3 text-[11px] text-[var(--text-olive)]">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono-timer text-[10px] font-semibold text-[var(--text-graphite)]">
                  Space
                </kbd>
                <span>Start / Pause</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 font-mono-timer text-[10px] font-semibold text-[var(--text-graphite)]">
                  R
                </kbd>
                <span>Reset</span>
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Today's Snapshot + Soundscape + Desk Tasks */}
        <aside className="lg:col-span-5 flex flex-col gap-6">
          {/* Today's Snapshot */}
          <div className="rounded-2xl atelier-surface p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[var(--accent-pink)]" />
                <h2 className="text-base font-bold tracking-tight text-[var(--text-graphite)]">
                  Today’s Focus
                </h2>
              </div>
              <Link
                to="/progress"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-olive)] hover:text-[var(--text-graphite)] transition-colors"
              >
                <span>Analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-xl bg-[var(--bg-muted)]/70 p-4">
              <StatDisplay
                label="Focus Time"
                value={formatDurationMinutes(totalMinutesToday)}
                caption="Logged today"
                accent
              />
              <StatDisplay
                label="Sessions"
                value={completedSessionsToday}
                caption="Completed blocks"
              />
            </div>

            <ProgressBar
              value={totalMinutesToday}
              max={dailyGoalMinutes}
              label="Daily Study Goal"
              sublabel={`${formatDurationMinutes(totalMinutesToday)} / ${formatDurationMinutes(dailyGoalMinutes)} (${dailyGoalPercentage}%)`}
            />
          </div>

          {/* Mood Soundscapes */}
          <SoundscapeSelector />

          {/* Desk Tasks */}
          <div className="flex-1 rounded-2xl atelier-surface p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold tracking-tight text-[var(--text-graphite)]">
                Today’s Tasks
              </h2>
              <Link
                to="/tasks"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-olive)] hover:text-[var(--text-graphite)] transition-colors"
              >
                <span>All tasks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {!user ? (
              <div className="rounded-xl bg-[var(--bg-muted)]/70 p-5 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-graphite)]">
                    Save your study progress
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-olive)] leading-relaxed">
                    Sign in to organize tasks by subject, record completed focus sessions, and track your weekly study chart.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    to="/login"
                    className="flex-1 text-center px-4 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-graphite)] hover:bg-[var(--bg-muted)] transition-colors"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center px-4 py-2 rounded-xl bg-[var(--text-graphite)] text-[var(--control-fg)] text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            ) : tasksLoading ? (
              <div className="py-8 text-center text-sm text-[var(--text-olive)]">
                Loading tasks...
              </div>
            ) : todaysTasks.length === 0 ? (
              <EmptyState
                icon={CheckSquare}
                title="No tasks yet"
                description="Add study tasks to keep your focus blocks intentional."
                action={
                  <Link
                    to="/tasks"
                    className="text-xs font-semibold underline underline-offset-4 text-[var(--text-graphite)]"
                  >
                    Go to Tasks
                  </Link>
                }
              />
            ) : (
              <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                {todaysTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    compact
                    subjectName={subjectMap.get(task.subjectId)?.name}
                    onToggleComplete={toggleTaskComplete}
                  />
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </AppLayout>
  );
}

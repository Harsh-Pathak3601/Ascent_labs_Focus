import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { TIMER_MODES } from '../../hooks/useTimer';

export function TimerControls({
  mode,
  status,
  onSwitchMode,
  onStart,
  onPause,
  onResume,
  onReset,
}) {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Mode Selector */}
      <div
        role="tablist"
        aria-label="Timer mode"
        className="inline-flex items-center rounded-xl bg-[var(--bg-muted)] p-1"
      >
        {Object.values(TIMER_MODES).map((item) => {
          const active = mode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSwitchMode(item.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--bg-surface)] text-[var(--text-graphite)] shadow-xs'
                  : 'text-[var(--text-olive)] hover:text-[var(--text-graphite)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {status === 'idle' && (
          <Button size="lg" onClick={onStart} className="min-w-[156px]">
            <Play className="w-4 h-4" />
            <span>Start Session</span>
          </Button>
        )}

        {status === 'running' && (
          <Button size="lg" onClick={onPause} className="min-w-[156px]">
            <Pause className="w-4 h-4" />
            <span>Pause</span>
          </Button>
        )}

        {status === 'paused' && (
          <Button size="lg" onClick={onResume} className="min-w-[156px]">
            <Play className="w-4 h-4" />
            <span>Resume</span>
          </Button>
        )}

        <Button
          variant="secondary"
          size="lg"
          onClick={onReset}
          disabled={status === 'idle'}
          aria-label="Reset timer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset</span>
        </Button>
      </div>
    </div>
  );
}

import { formatTimerDisplay } from '../../utils/time';

const MODE_LABELS = {
  focus: 'Focus',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const TICKS = Array.from({ length: 60 }, (_, idx) => idx);

export function CircularTimer({
  secondsLeft,
  progress,
  mode,
  status,
  subjectName,
}) {
  const size = 328;
  const center = size / 2;
  const strokeWidth = 6.5;
  const radius = 128;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const angleRad = progress * 2 * Math.PI - Math.PI / 2;
  const dotX = center + radius * Math.cos(angleRad);
  const dotY = center + radius * Math.sin(angleRad);

  const activeStroke =
    mode === 'focus' ? 'var(--accent-pink)' : 'var(--text-graphite)';
  const remainingPct = Math.max(0, Math.round((1 - progress) * 100));

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-full h-auto select-none"
        role="img"
        aria-label={`${MODE_LABELS[mode] || 'Timer'}: ${formatTimerDisplay(secondsLeft)} remaining`}
      >
        <defs>
          <filter id="timer-arc-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="3"
              floodColor="var(--accent-pink)"
              floodOpacity="0.45"
            />
          </filter>
        </defs>

        {/* Outer Instrument Ring */}
        <circle
          cx={center}
          cy={center}
          r={158}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="1"
        />

        {/* 60-Tick Perimeter */}
        {TICKS.map((tick) => {
          const isMajor = tick % 5 === 0;
          const angle = (tick / 60) * 2 * Math.PI - Math.PI / 2;
          const outerR = 152;
          const innerR = isMajor ? 142 : 147;
          const x1 = center + innerR * Math.cos(angle);
          const y1 = center + innerR * Math.sin(angle);
          const x2 = center + outerR * Math.cos(angle);
          const y2 = center + outerR * Math.sin(angle);

          return (
            <line
              key={tick}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isMajor ? 'var(--border-strong)' : 'var(--border-subtle)'}
              strokeWidth={isMajor ? 1.75 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Track Ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="var(--bg-parchment)"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />

        {/* Active Progress Arc */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={activeStroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${center} ${center})`}
          filter={status === 'running' && mode === 'focus' ? 'url(#timer-arc-glow)' : undefined}
          style={{ transition: 'stroke-dashoffset 0.35s linear' }}
        />

        {/* Active Indicator */}
        {status !== 'idle' && (
          <circle
            cx={dotX}
            cy={dotY}
            r={6}
            fill={activeStroke}
            stroke="var(--bg-surface)"
            strokeWidth={2.5}
          />
        )}
      </svg>

      {/* Center Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
        <span className="rounded-full bg-[var(--bg-muted)] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-olive)]">
          {MODE_LABELS[mode]}
        </span>

        <div className="font-mono-timer mt-3 text-5xl sm:text-[3.5rem] font-bold tracking-tight text-[var(--text-graphite)]">
          {formatTimerDisplay(secondsLeft)}
        </div>

        <span className="mt-2 text-xs font-semibold text-[var(--text-olive)] max-w-[180px] truncate">
          {subjectName || 'General Study'}
        </span>

        <span className="mt-1 font-mono-timer text-[10px] text-[var(--text-olive)]/80">
          {remainingPct}% LEFT
        </span>
      </div>
    </div>
  );
}

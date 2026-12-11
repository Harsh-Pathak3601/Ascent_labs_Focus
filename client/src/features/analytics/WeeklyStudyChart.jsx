import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDurationMinutes } from '../../utils/time';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const minutes = payload[0].value;
  return (
    <div className="rounded-xl atelier-surface px-3.5 py-2 text-xs">
      <div className="font-semibold text-[var(--text-graphite)]">{label}</div>
      <div className="font-mono-timer text-[var(--accent-pink)] mt-0.5">
        {formatDurationMinutes(minutes)} ({minutes} min)
      </div>
    </div>
  );
}

export function WeeklyStudyChart({ data = [] }) {
  return (
    <div className="rounded-2xl atelier-surface p-6">
      <div className="mb-5 pb-3 border-b border-[var(--border-subtle)]">
        <h2 className="text-base font-bold tracking-tight text-[var(--text-graphite)]">
          Weekly Study Time
        </h2>
        <p className="text-xs text-[var(--text-olive)] mt-0.5">
          Recorded focus minutes over the past 7 days
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid
              stroke="var(--border-subtle)"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="day"
              tick={{ fill: 'var(--text-olive)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={{ stroke: 'var(--border-subtle)' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: 'var(--text-olive)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
              axisLine={false}
              tickLine={false}
              unit="m"
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: 'var(--bg-muted)', opacity: 0.5 }}
            />
            <Bar
              dataKey="minutes"
              fill="var(--accent-pink)"
              radius={[6, 6, 0, 0]}
              maxBarSize={36}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

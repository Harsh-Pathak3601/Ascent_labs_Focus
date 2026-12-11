const MOTES = [
  { left: '12%', top: '78%', size: 4, delay: '0s', duration: '14s' },
  { left: '24%', top: '65%', size: 3, delay: '2s', duration: '18s' },
  { left: '38%', top: '85%', size: 5, delay: '4s', duration: '16s' },
  { left: '62%', top: '80%', size: 4, delay: '1s', duration: '15s' },
  { left: '76%', top: '72%', size: 3, delay: '3s', duration: '19s' },
  { left: '88%', top: '84%', size: 5, delay: '5s', duration: '17s' },
];

export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Top-left warm Vermilion atmospheric glow */}
      <div
        className="ambient-orb-1 absolute -top-24 -left-24 h-[520px] w-[520px] rounded-full blur-[110px]"
        style={{ backgroundColor: 'var(--ambient-warm)' }}
      />

      {/* Bottom-right cool indigo/slate atmospheric glow */}
      <div
        className="ambient-orb-2 absolute -bottom-28 -right-24 h-[560px] w-[560px] rounded-full blur-[120px]"
        style={{ backgroundColor: 'var(--ambient-cool)' }}
      />

      {/* Center-right subtle amber accent glow */}
      <div
        className="ambient-orb-1 absolute top-1/3 right-1/4 h-[340px] w-[340px] rounded-full blur-[120px] opacity-70"
        style={{ backgroundColor: 'var(--ambient-warm)' }}
      />

      {/* Counter-rotating orbital astrolabe rings */}
      <svg
        className="ambient-rings absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        width="1040"
        height="1040"
        viewBox="0 0 1040 1040"
        fill="none"
      >
        <circle
          cx="520"
          cy="520"
          r="290"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="8 14"
          opacity="0.45"
        />
        <circle
          cx="520"
          cy="520"
          r="400"
          stroke="var(--border-strong)"
          strokeWidth="1"
          strokeDasharray="3 18"
          opacity="0.35"
        />
        <circle
          cx="520"
          cy="520"
          r="500"
          stroke="var(--border-subtle)"
          strokeWidth="1"
          opacity="0.4"
        />
        {/* Orbiting focal marker */}
        <circle
          cx="520"
          cy="120"
          r="4"
          fill="var(--accent-pink)"
          opacity="0.55"
        />
      </svg>

      {/* Gentle rising light motes */}
      {MOTES.map((mote, idx) => (
        <span
          key={idx}
          className="ambient-mote absolute rounded-full"
          style={{
            left: mote.left,
            top: mote.top,
            width: `${mote.size}px`,
            height: `${mote.size}px`,
            backgroundColor: idx % 2 === 0 ? 'var(--accent-pink)' : 'var(--text-olive)',
            animationDelay: mote.delay,
            animationDuration: mote.duration,
          }}
        />
      ))}
    </div>
  );
}

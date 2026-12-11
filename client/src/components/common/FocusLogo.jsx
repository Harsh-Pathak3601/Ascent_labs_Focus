export function FocusLogo({ size = 30, showWordmark = true }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer Studio Badge */}
        <rect
          width="32"
          height="32"
          rx="8"
          fill="var(--text-graphite)"
        />
        {/* Stopwatch Top Crown */}
        <path
          d="M13.5 6.5H18.5"
          stroke="var(--control-fg)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Timer Dial */}
        <circle
          cx="16"
          cy="17"
          r="8"
          stroke="var(--control-fg)"
          strokeWidth="2"
        />
        {/* Vermilion Active Countdown Arc (12 to 4 o'clock) */}
        <path
          d="M16 9A8 8 0 0 1 22.93 21"
          stroke="var(--accent-pink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Timer Hand */}
        <path
          d="M16 17L19.5 13.5"
          stroke="var(--control-fg)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>

      {showWordmark && (
        <span className="text-lg font-extrabold tracking-[-0.03em] text-[var(--text-graphite)]">
          Focus
        </span>
      )}
    </span>
  );
}

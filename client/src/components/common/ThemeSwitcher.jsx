import { useEffect, useRef, useState } from 'react';
import { Check, Monitor, Moon, Sun } from 'lucide-react';
import { THEME_OPTIONS, useTheme } from '../../hooks/useTheme';

const ICONS = {
  dark: Moon,
  light: Sun,
  system: Monitor,
};

export function ThemeSwitcher() {
  const { themePreference, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  const ActiveIcon = ICONS[themePreference] || Moon;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Select theme"
        title="Theme: Dark, Light, or Device"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-parchment)] px-3 text-xs font-semibold text-[var(--text-graphite)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
      >
        <ActiveIcon className="w-3.5 h-3.5" />
        <span className="hidden lg:inline capitalize">
          {themePreference === 'system' ? 'Device' : themePreference}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-40 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 shadow-xl z-50"
        >
          {THEME_OPTIONS.map((opt) => {
            const Icon = ICONS[opt.id];
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                onClick={() => {
                  setTheme(opt.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-muted)] text-[var(--text-graphite)]'
                    : 'text-[var(--text-olive)] hover:bg-[var(--bg-muted)]/60 hover:text-[var(--text-graphite)]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{opt.label}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[var(--accent-pink)]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

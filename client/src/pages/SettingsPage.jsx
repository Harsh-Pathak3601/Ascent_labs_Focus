import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '../components/common/PageHeader';
import { AppLayout } from '../components/layout/AppLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Toggle } from '../components/ui/Toggle';
import { useSettings } from '../hooks/useSettings';
import { THEME_OPTIONS, useTheme } from '../hooks/useTheme';
import { useToast } from '../hooks/useToast';

const settingsSchema = z.object({
  focusDuration: z.coerce
    .number()
    .int()
    .min(1, 'Minimum 1 minute')
    .max(120, 'Maximum 120 minutes'),
  shortBreakDuration: z.coerce
    .number()
    .int()
    .min(1, 'Minimum 1 minute')
    .max(30, 'Maximum 30 minutes'),
  longBreakDuration: z.coerce
    .number()
    .int()
    .min(5, 'Minimum 5 minutes')
    .max(60, 'Maximum 60 minutes'),
  dailyGoalMinutes: z.coerce
    .number()
    .int()
    .min(15, 'Minimum 15 minutes')
    .max(600, 'Maximum 600 minutes'),
  soundEnabled: z.boolean(),
});

export function SettingsPage() {
  const { settings, loading, saving, updateSettings } = useSettings();
  const { themePreference, setTheme } = useTheme();
  const { showToast } = useToast();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(settingsSchema),
    defaultValues: settings,
  });

  useEffect(() => {
    reset(settings);
  }, [settings, reset]);

  const onSubmit = async (values) => {
    try {
      await updateSettings(values);
      showToast('Desk settings saved.', 'accent');
    } catch (err) {
      showToast(err.message || 'Failed to save settings.');
    }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Desk Settings"
        subtitle="Calibrate your timer intervals, daily study target, and sound."
      />

      {loading ? (
        <div className="py-12 text-sm text-[var(--text-olive)]">
          Loading preferences...
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-8">
          {/* Timer Durations */}
          <section className="space-y-4">
            <h2 className="font-serif-display text-lg font-semibold text-[var(--text-graphite)]">
              Timer Intervals
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                label="Focus (min)"
                type="number"
                min={1}
                max={120}
                error={errors.focusDuration?.message}
                {...register('focusDuration')}
              />
              <Input
                label="Short Break (min)"
                type="number"
                min={1}
                max={30}
                error={errors.shortBreakDuration?.message}
                {...register('shortBreakDuration')}
              />
              <Input
                label="Long Break (min)"
                type="number"
                min={5}
                max={60}
                error={errors.longBreakDuration?.message}
                {...register('longBreakDuration')}
              />
            </div>
          </section>

          {/* Daily Goal */}
          <section className="atelier-divider pt-6 space-y-4">
            <h2 className="font-serif-display text-lg font-semibold text-[var(--text-graphite)]">
              Daily Target
            </h2>
            <div className="max-w-xs">
              <Input
                label="Daily Study Goal (minutes)"
                type="number"
                min={15}
                max={600}
                helperText="Recommended: 90–180 minutes of focused study."
                error={errors.dailyGoalMinutes?.message}
                {...register('dailyGoalMinutes')}
              />
            </div>
          </section>

          {/* Sound & Theme */}
          <section className="atelier-divider pt-6 space-y-5">
            <h2 className="font-serif-display text-lg font-semibold text-[var(--text-graphite)]">
              Environment
            </h2>

            <Controller
              name="soundEnabled"
              control={control}
              render={({ field }) => (
                <Toggle
                  id="completion-sound-toggle"
                  label="Completion Chime"
                  description="Play a gentle analog tone when a timer block finishes."
                  checked={Boolean(field.value)}
                  onChange={field.onChange}
                />
              )}
            />

            <div className="space-y-2">
              <div className="text-sm font-medium text-[var(--text-graphite)]">
                Appearance Theme
              </div>
              <p className="text-xs text-[var(--text-olive)]">
                Choose Dark (default), Light, or match your device setting.
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {THEME_OPTIONS.map((opt) => {
                  const active = themePreference === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setTheme(opt.id)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'border-[var(--accent-pink)] bg-[var(--bg-muted)] text-[var(--text-graphite)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-olive)] hover:text-[var(--text-graphite)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <div className="pt-2 flex items-center gap-3">
            <Button type="submit" disabled={saving || !isDirty}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </Button>
          </div>
        </form>
      )}
    </AppLayout>
  );
}

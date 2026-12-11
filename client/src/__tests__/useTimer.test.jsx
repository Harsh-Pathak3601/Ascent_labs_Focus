import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTimer } from '../hooks/useTimer';
import { sessionService } from '../services/sessionService';
import { DEFAULT_SETTINGS } from '../utils/constants';

vi.mock('../services/sessionService', () => ({
  sessionService: {
    createSession: vi.fn(),
  },
}));

vi.mock('../utils/sound', () => ({
  playCompletionChime: vi.fn(),
}));

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('initializes with default 25m focus, 5m short break, and 15m long break', () => {
    const { result } = renderHook(() =>
      useTimer({ settings: DEFAULT_SETTINGS, selectedSubjectId: 'subj_1' })
    );

    expect(result.current.mode).toBe('focus');
    expect(result.current.secondsLeft).toBe(25 * 60);

    act(() => result.current.switchMode('shortBreak'));
    expect(result.current.secondsLeft).toBe(5 * 60);

    act(() => result.current.switchMode('longBreak'));
    expect(result.current.secondsLeft).toBe(15 * 60);
  });

  it('supports start, pause, resume, and reset without recording unfinished sessions', () => {
    const { result } = renderHook(() =>
      useTimer({ settings: DEFAULT_SETTINGS, selectedSubjectId: 'subj_1' })
    );

    act(() => result.current.start());
    expect(result.current.status).toBe('running');

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.secondsLeft).toBe(25 * 60 - 5);

    act(() => result.current.pause());
    expect(result.current.status).toBe('paused');

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.secondsLeft).toBe(25 * 60 - 5);

    act(() => result.current.resume());
    expect(result.current.status).toBe('running');

    act(() => result.current.reset());
    expect(result.current.status).toBe('idle');
    expect(result.current.secondsLeft).toBe(25 * 60);
    expect(sessionService.createSession).not.toHaveBeenCalled();
  });

  it('records a focus session once on completion and ignores break completions', async () => {
    sessionService.createSession.mockResolvedValue({ id: 'sess_1' });
    const onComplete = vi.fn();

    const shortSettings = { ...DEFAULT_SETTINGS, focusDuration: 1, shortBreakDuration: 1 };
    const { result } = renderHook(() =>
      useTimer({
        settings: shortSettings,
        selectedSubjectId: 'subj_1',
        onSessionComplete: onComplete,
      })
    );

    act(() => result.current.start());
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });

    expect(sessionService.createSession).toHaveBeenCalledTimes(1);
    expect(sessionService.createSession).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: 'focus',
        subjectId: 'subj_1',
        durationMinutes: 1,
        clientSessionKey: expect.any(String),
      })
    );

    // Switch to shortBreak and complete it -> should NOT call createSession
    act(() => result.current.switchMode('shortBreak'));
    act(() => result.current.start());
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });

    expect(sessionService.createSession).toHaveBeenCalledTimes(1);
  });

  it('queues failed focus session saves in localStorage for automatic retry', async () => {
    sessionService.createSession.mockRejectedValueOnce(new Error('Network offline'));
    const onError = vi.fn();

    const shortSettings = { ...DEFAULT_SETTINGS, focusDuration: 1 };
    const { result } = renderHook(() =>
      useTimer({
        settings: shortSettings,
        selectedSubjectId: 'subj_2',
        onSessionError: onError,
      })
    );

    act(() => result.current.start());
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });

    expect(onError).toHaveBeenCalledWith('Network offline');
    const queued = JSON.parse(localStorage.getItem('focus_pending_sessions') || '[]');
    expect(queued).toHaveLength(1);
    expect(queued[0].subjectId).toBe('subj_2');
  });
});

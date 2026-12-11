import { useCallback, useEffect, useRef, useState } from 'react';
import { sessionService } from '../services/sessionService';
import { playCompletionChime } from '../utils/sound';

export const TIMER_MODES = {
  focus: { id: 'focus', label: 'Focus' },
  shortBreak: { id: 'shortBreak', label: 'Short Break' },
  longBreak: { id: 'longBreak', label: 'Long Break' },
};

const TIMER_STORAGE_KEY = 'focus_timer_state';
const PENDING_SESSIONS_KEY = 'focus_pending_sessions';

function getDurationSeconds(mode, settings) {
  if (mode === 'shortBreak') return (settings.shortBreakDuration || 5) * 60;
  if (mode === 'longBreak') return (settings.longBreakDuration || 15) * 60;
  return (settings.focusDuration || 25) * 60;
}

function readStoredTimerState() {
  try {
    const raw = localStorage.getItem(TIMER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredTimerState(state) {
  try {
    if (!state) {
      localStorage.removeItem(TIMER_STORAGE_KEY);
    } else {
      localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore storage errors
  }
}

function readPendingSessions() {
  try {
    const raw = localStorage.getItem(PENDING_SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writePendingSessions(list) {
  try {
    if (!list || list.length === 0) {
      localStorage.removeItem(PENDING_SESSIONS_KEY);
    } else {
      localStorage.setItem(PENDING_SESSIONS_KEY, JSON.stringify(list));
    }
  } catch {
    // ignore storage errors
  }
}

export function useTimer({
  settings,
  selectedSubjectId,
  isAuthenticated = true,
  onSessionComplete,
  onSessionError,
}) {
  const initialStored = useRef(readStoredTimerState());

  const [mode, setMode] = useState(() => initialStored.current?.mode || 'focus');
  const [status, setStatus] = useState(() => {
    const saved = initialStored.current;
    if (!saved) return 'idle';
    if (saved.status === 'running' || saved.status === 'paused') {
      return saved.status;
    }
    return 'idle';
  });
  const [secondsLeft, setSecondsLeft] = useState(() => {
    const saved = initialStored.current;
    if (saved?.status === 'running' && saved.endTimeMs) {
      return Math.max(0, Math.ceil((saved.endTimeMs - Date.now()) / 1000));
    }
    if (saved?.status === 'paused' && typeof saved.pausedSecondsLeft === 'number') {
      return Math.max(0, saved.pausedSecondsLeft);
    }
    return getDurationSeconds('focus', settings);
  });

  const endTimeRef = useRef(initialStored.current?.endTimeMs || null);
  const startedAtRef = useRef(initialStored.current?.startedAt || null);
  const sessionKeyRef = useRef(initialStored.current?.clientSessionKey || null);
  const finishingRef = useRef(false);

  const onCompleteRef = useRef(onSessionComplete);
  onCompleteRef.current = onSessionComplete;
  const onErrorRef = useRef(onSessionError);
  onErrorRef.current = onSessionError;

  const totalSeconds = getDurationSeconds(mode, settings);

  // Retry any queued completed sessions that previously failed due to network errors
  const flushPendingSessions = useCallback(async () => {
    const pending = readPendingSessions();
    if (pending.length === 0) return;

    const remaining = [];
    let syncedAny = false;

    for (const payload of pending) {
      try {
        await sessionService.createSession(payload);
        syncedAny = true;
      } catch {
        remaining.push(payload);
      }
    }

    writePendingSessions(remaining);
    if (syncedAny && onCompleteRef.current) {
      onCompleteRef.current('focus');
    }
  }, []);

  useEffect(() => {
    flushPendingSessions();
    const handleOnline = () => flushPendingSessions();
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [flushPendingSessions]);

  // Keep idle timer synchronized when settings change
  useEffect(() => {
    if (status === 'idle') {
      setSecondsLeft(getDurationSeconds(mode, settings));
    }
  }, [mode, settings, status]);

  const handleTimerFinish = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;

    setStatus('idle');
    endTimeRef.current = null;
    writeStoredTimerState(null);

    if (settings.soundEnabled) {
      playCompletionChime();
    }

    const completedAt = new Date().toISOString();
    const startedAt = startedAtRef.current || completedAt;
    const clientSessionKey =
      sessionKeyRef.current ||
      `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    startedAtRef.current = null;
    sessionKeyRef.current = null;

    if (mode === 'focus') {
      if (!isAuthenticated) {
        if (onCompleteRef.current) {
          onCompleteRef.current('focus');
        }
        setSecondsLeft(getDurationSeconds(mode, settings));
        finishingRef.current = false;
        return;
      }

      const payload = {
        mode: 'focus',
        subjectId: selectedSubjectId,
        durationMinutes: settings.focusDuration || 25,
        startedAt,
        completedAt,
        clientSessionKey,
      };

      try {
        await sessionService.createSession(payload);
        if (onCompleteRef.current) {
          onCompleteRef.current('focus');
        }
      } catch (err) {
        // Queue locally so the completed session is never silently lost
        const pending = readPendingSessions();
        if (!pending.some((item) => item.clientSessionKey === clientSessionKey)) {
          writePendingSessions([...pending, payload]);
        }
        if (onErrorRef.current) {
          onErrorRef.current(
            err?.message || 'Could not save session. Queued for automatic retry.'
          );
        }
      }
    } else if (onCompleteRef.current) {
      onCompleteRef.current(mode);
    }

    setSecondsLeft(getDurationSeconds(mode, settings));
    finishingRef.current = false;
  }, [isAuthenticated, mode, selectedSubjectId, settings]);

  useEffect(() => {
    if (status !== 'running') return undefined;

    if (!endTimeRef.current) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
    }

    writeStoredTimerState({
      mode,
      status: 'running',
      endTimeMs: endTimeRef.current,
      startedAt: startedAtRef.current,
      clientSessionKey: sessionKeyRef.current,
    });

    const syncRemaining = () => {
      if (!endTimeRef.current) return;
      const remainingMs = endTimeRef.current - Date.now();
      const remainingSec = Math.max(0, Math.ceil(remainingMs / 1000));
      setSecondsLeft(remainingSec);

      if (remainingSec <= 0) {
        handleTimerFinish();
      }
    };

    syncRemaining();
    const interval = setInterval(syncRemaining, 250);
    const handleVisibility = () => {
      if (!document.hidden) syncRemaining();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, handleTimerFinish]);

  const start = useCallback(() => {
    const durationSec = secondsLeft > 0 ? secondsLeft : totalSeconds;
    if (secondsLeft <= 0) {
      setSecondsLeft(totalSeconds);
    }
    const nowIso = new Date().toISOString();
    if (!startedAtRef.current) {
      startedAtRef.current = nowIso;
    }
    if (!sessionKeyRef.current) {
      sessionKeyRef.current = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    }
    endTimeRef.current = Date.now() + durationSec * 1000;
    finishingRef.current = false;
    setStatus('running');
  }, [secondsLeft, totalSeconds]);

  const pause = useCallback(() => {
    const remainingSec = endTimeRef.current
      ? Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      : secondsLeft;
    endTimeRef.current = null;
    setSecondsLeft(remainingSec);
    setStatus('paused');
    writeStoredTimerState({
      mode,
      status: 'paused',
      pausedSecondsLeft: remainingSec,
      startedAt: startedAtRef.current,
      clientSessionKey: sessionKeyRef.current,
    });
  }, [mode, secondsLeft]);

  const resume = useCallback(() => {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setStatus('running');
  }, [secondsLeft]);

  const reset = useCallback(() => {
    setStatus('idle');
    endTimeRef.current = null;
    startedAtRef.current = null;
    sessionKeyRef.current = null;
    finishingRef.current = false;
    writeStoredTimerState(null);
    setSecondsLeft(getDurationSeconds(mode, settings));
  }, [mode, settings]);

  const switchMode = useCallback(
    (nextMode) => {
      setMode(nextMode);
      setStatus('idle');
      endTimeRef.current = null;
      startedAtRef.current = null;
      sessionKeyRef.current = null;
      finishingRef.current = false;
      writeStoredTimerState(null);
      setSecondsLeft(getDurationSeconds(nextMode, settings));
    },
    [settings]
  );

  const progress =
    totalSeconds > 0 ? Math.min(1, Math.max(0, 1 - secondsLeft / totalSeconds)) : 0;

  return {
    mode,
    status,
    secondsLeft,
    totalSeconds,
    progress,
    start,
    pause,
    resume,
    reset,
    switchMode,
  };
}

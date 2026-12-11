import { useEffect, useState } from 'react';
import { Headphones, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ambientAudio, SOUNDSCAPES } from '../../utils/ambientAudio';

export function SoundscapeSelector() {
  const [selectedId, setSelectedId] = useState('lofi');
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(45);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  const handleSelectMood = (id) => {
    if (selectedId === id && isPlaying) {
      ambientAudio.stop();
      setIsPlaying(false);
      return;
    }
    setSelectedId(id);
    ambientAudio.setVolume(volume / 100);
    ambientAudio.play(id);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      ambientAudio.stop();
      setIsPlaying(false);
    } else {
      ambientAudio.setVolume(volume / 100);
      ambientAudio.play(selectedId);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (e) => {
    const next = Number(e.target.value);
    setVolume(next);
    ambientAudio.setVolume(next / 100);
  };

  return (
    <div className="rounded-2xl atelier-surface p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Headphones className="w-4 h-4 text-[var(--accent-pink)]" />
          <h2 className="text-base font-bold tracking-tight text-[var(--text-graphite)]">
            Study Soundscape
          </h2>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause soundscape' : 'Play soundscape'}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            isPlaying
              ? 'bg-[var(--text-graphite)] text-[var(--control-fg)]'
              : 'border border-[var(--border-strong)] bg-[var(--bg-parchment)] text-[var(--text-graphite)] hover:bg-[var(--bg-muted)]'
          }`}
        >
          {isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>Playing</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>Play</span>
            </>
          )}
        </button>
      </div>

      {/* 4 Mood Theme Buttons */}
      <div className="grid grid-cols-2 gap-2">
        {SOUNDSCAPES.map((item) => {
          const active = selectedId === item.id;
          const activeAndPlaying = active && isPlaying;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectMood(item.id)}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                activeAndPlaying
                  ? 'border-[var(--accent-pink)] bg-[var(--bg-muted)] text-[var(--text-graphite)]'
                  : active
                    ? 'border-[var(--border-strong)] bg-[var(--bg-muted)]/60 text-[var(--text-graphite)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-parchment)]/50 text-[var(--text-olive)] hover:border-[var(--border-strong)] hover:text-[var(--text-graphite)]'
              }`}
            >
              <span className="text-xs font-semibold text-[var(--text-graphite)]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Volume Control */}
      <div className="flex items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() => {
            const next = volume === 0 ? 45 : 0;
            setVolume(next);
            ambientAudio.setVolume(next / 100);
          }}
          aria-label={volume === 0 ? 'Unmute soundscape' : 'Mute soundscape'}
          className="text-[var(--text-olive)] hover:text-[var(--text-graphite)] cursor-pointer"
        >
          {volume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={handleVolumeChange}
          aria-label="Soundscape volume"
          className="w-full accent-[var(--accent-pink)] cursor-pointer h-1.5"
        />
        <span className="font-mono-timer text-[11px] text-[var(--text-olive)] w-8 text-right">
          {volume}%
        </span>
      </div>
    </div>
  );
}

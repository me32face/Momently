'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

/**
 * Optional tap-only audio button.
 * Renders NOTHING when no licensed audio track is provided.
 * Never autoplays before a user tap.
 */
export function ThemeAudioToggle({ audioTrack }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      if (audio) {
        audio.pause();
      }
    };
  }, []);

  if (!audioTrack?.src) {
    return null;
  }

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {
        setPlaying(false);
      }
    }
  }

  return (
    <>
      <audio ref={audioRef} src={audioTrack.src} loop preload="none" />
      <button
        type="button"
        onClick={toggleAudio}
        aria-label={playing ? 'Mute background music' : 'Play background music'}
        title={audioTrack.title || 'Music'}
        className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
        style={{
          borderColor: 'var(--theme-border, #3b2e25)',
          color: 'var(--theme-muted, #b8a898)',
        }}
      >
        {playing ? (
          <>
            <Volume2 className="h-3 w-3" aria-hidden="true" />
            Mute
          </>
        ) : (
          <>
            <VolumeX className="h-3 w-3" aria-hidden="true" />
            Sound
          </>
        )}
      </button>
    </>
  );
}

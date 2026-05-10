import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WorldScene } from '../shared/worldScenes';

type SceneAudioProps = {
  scene: WorldScene;
};

export function SceneAudio({ scene }: SceneAudioProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const isMutedRef = useRef(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaybackBlocked, setIsPlaybackBlocked] = useState(false);

  async function attemptPlayback(audio: HTMLAudioElement, options: { startMuted?: boolean } = {}) {
    audio.muted = options.startMuted === true;

    try {
      await audio.play();
      setIsPlaybackBlocked(false);
      return true;
    } catch {
      setIsPlaybackBlocked(true);
      return false;
    }
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = scene.audio.volume;
    audio.muted = true;
    audio.currentTime = 0;
    isMutedRef.current = false;
    setIsMuted(false);
    setIsPlaybackBlocked(false);

    void attemptPlayback(audio, { startMuted: true });

    const settledPlaybackTimer = window.setTimeout(() => {
      void (async () => {
        if (isMutedRef.current) {
          return;
        }

        if (audio.paused) {
          await attemptPlayback(audio, { startMuted: true });
        }

        if (!isMutedRef.current) {
          audio.muted = false;
        }
      })();
    }, 1000);

    return () => {
      window.clearTimeout(settledPlaybackTimer);
      audio.pause();
    };
  }, [scene]);

  useEffect(() => {
    if (!isPlaybackBlocked || isMuted) {
      return;
    }

    function retryPlayback(event: PointerEvent | KeyboardEvent) {
      if (event.target instanceof Element && event.target.closest('.scene-audio-button')) {
        return;
      }

      const audio = audioRef.current;
      if (!audio) {
        return;
      }

      void attemptPlayback(audio);
    }

    window.addEventListener('pointerdown', retryPlayback, { once: true });
    window.addEventListener('keydown', retryPlayback, { once: true });

    return () => {
      window.removeEventListener('pointerdown', retryPlayback);
      window.removeEventListener('keydown', retryPlayback);
    };
  }, [isMuted, isPlaybackBlocked]);

  async function handleSoundToggle() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (!isMuted) {
      audio.muted = true;
      audio.pause();
      isMutedRef.current = true;
      setIsMuted(true);
      setIsPlaybackBlocked(false);
      return;
    }

    const didStart = await attemptPlayback(audio);
    if (didStart) {
      isMutedRef.current = false;
      setIsMuted(false);
    } else {
      isMutedRef.current = true;
      setIsMuted(true);
    }
  }

  return (
    <>
      <audio
        ref={audioRef}
        src={scene.audio.url}
        loop
        autoPlay
        preload="auto"
        data-scene-audio={scene.id}
        aria-label={scene.audio.label}
      />
      <button
        className={`scene-audio-button${isMuted ? ' is-muted' : ''}`}
        type="button"
        aria-label={isMuted ? 'Enable sound' : 'Disable sound'}
        title={isMuted ? 'Enable sound' : 'Disable sound'}
        aria-pressed={!isMuted}
        onClick={handleSoundToggle}
      >
        {isMuted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
      </button>
    </>
  );
}

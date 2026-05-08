import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WorldScene } from '../shared/worldScenes';

type SceneAudioProps = {
  scene: WorldScene;
};

export function SceneAudio({ scene }: SceneAudioProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaybackBlocked, setIsPlaybackBlocked] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = scene.audio.volume;
    audio.muted = false;
    audio.currentTime = 0;
    setIsMuted(false);
    setIsPlaybackBlocked(false);

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.then(() => setIsPlaybackBlocked(false)).catch(() => setIsPlaybackBlocked(true));
    }

    return () => {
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

      audio.play().then(() => setIsPlaybackBlocked(false)).catch(() => setIsPlaybackBlocked(true));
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

    if (!isMuted && isPlaybackBlocked) {
      audio.muted = false;
      try {
        await audio.play();
        setIsPlaybackBlocked(false);
      } catch {
        setIsPlaybackBlocked(true);
      }
      return;
    }

    if (!isMuted) {
      audio.pause();
      setIsMuted(true);
      setIsPlaybackBlocked(false);
      return;
    }

    audio.muted = false;
    try {
      await audio.play();
      setIsMuted(false);
      setIsPlaybackBlocked(false);
    } catch {
      setIsMuted(true);
      setIsPlaybackBlocked(true);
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

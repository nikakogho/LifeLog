import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WorldScene } from '../shared/worldScenes';

type SceneAudioProps = {
  scene: WorldScene;
};

export function SceneAudio({ scene }: SceneAudioProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = scene.audio.volume;
    audio.currentTime = 0;

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.then(() => setIsMuted(false)).catch(() => setIsMuted(true));
    }

    return () => {
      audio.pause();
    };
  }, [scene]);

  async function handleSoundToggle() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (!isMuted) {
      audio.pause();
      setIsMuted(true);
      return;
    }

    try {
      await audio.play();
      setIsMuted(false);
    } catch {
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

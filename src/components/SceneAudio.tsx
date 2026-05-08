import { Volume2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { WorldScene } from '../shared/worldScenes';

type SceneAudioProps = {
  scene: WorldScene;
};

export function SceneAudio({ scene }: SceneAudioProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = scene.audio.volume;
    audio.currentTime = 0;
    setIsBlocked(false);

    const playPromise = audio.play();
    if (playPromise) {
      playPromise
        .then(() => setIsBlocked(false))
        .catch(() => setIsBlocked(true));
    }

    return () => {
      audio.pause();
    };
  }, [scene]);

  async function handleEnableSound() {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    try {
      await audio.play();
      setIsBlocked(false);
    } catch {
      setIsBlocked(true);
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
      {isBlocked ? (
        <button className="scene-audio-button" type="button" onClick={handleEnableSound}>
          <Volume2 size={15} aria-hidden="true" />
          Enable sound
        </button>
      ) : null}
    </>
  );
}

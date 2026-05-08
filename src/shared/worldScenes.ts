export type WorldSceneId = 'castle-courtyard' | 'cyber-lab';

export type WorldSceneLayout = 'castle' | 'cyber-lab';

export type WorldSceneAudio = {
  url: string;
  label: string;
  volume: number;
};

export type WorldScene = {
  id: WorldSceneId;
  name: string;
  layout: WorldSceneLayout;
  backgroundUrl: string;
  backgroundAlt: string;
  emptyTodayText: string;
  audio: WorldSceneAudio;
};

export const WORLD_SCENES: WorldScene[] = [
  {
    id: 'castle-courtyard',
    name: 'Moonlit Keep',
    layout: 'castle',
    backgroundUrl: '/backgrounds/lifelog-castle-courtyard.png',
    backgroundAlt: 'Fantasy castle courtyard with a moonlit writing desk',
    emptyTodayText: 'The ledger is waiting for today.',
    audio: {
      url: '/audio/light_rain.wav',
      label: 'Light rain ambience',
      volume: 0.46,
    },
  },
  {
    id: 'cyber-lab',
    name: 'Neon Lab Skyline',
    layout: 'cyber-lab',
    backgroundUrl: '/backgrounds/lifelog-cyber-lab.png',
    backgroundAlt: 'Cyberpunk laboratory bench overlooking a neon city at night',
    emptyTodayText: 'The lab console is waiting for today.',
    audio: {
      url: '/audio/cyber-lab-hum.wav',
      label: 'Cyber lab hum ambience',
      volume: 0.34,
    },
  },
];

export function selectWorldScene(search = '', random = Math.random): WorldScene {
  const requestedScene = new URLSearchParams(search).get('scene');
  const matchingScene = WORLD_SCENES.find((scene) => scene.id === requestedScene);

  if (matchingScene) {
    return matchingScene;
  }

  const randomValue = random();
  const safeRandom = Number.isFinite(randomValue) ? randomValue : 0;
  const sceneIndex = Math.min(WORLD_SCENES.length - 1, Math.floor(Math.max(0, safeRandom) * WORLD_SCENES.length));
  return WORLD_SCENES[sceneIndex];
}

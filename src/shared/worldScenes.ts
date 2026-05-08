export type WorldSceneId = 'castle-courtyard' | 'cyber-lab' | 'lava-pit';

export type WorldSceneLayout = 'castle' | 'cyber-lab' | 'lava-pit';

export type WorldSceneHistoryDisplay = 'button' | 'direct';

export type WorldSceneAmbientEffect = 'rain' | 'embers';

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
  historyDisplay: WorldSceneHistoryDisplay;
  ambientEffect?: WorldSceneAmbientEffect;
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
    historyDisplay: 'button',
    ambientEffect: 'rain',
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
    historyDisplay: 'direct',
    audio: {
      url: '/audio/cyber-lab-hum.wav',
      label: 'Cyber lab hum ambience',
      volume: 0.34,
    },
  },
  {
    id: 'lava-pit',
    name: 'Ashen Dragon Caldera',
    layout: 'lava-pit',
    backgroundUrl: '/backgrounds/lifelog-lava-pit.png',
    backgroundAlt: 'Volcanic lava pit fortress with spikes and a skeletal dragon',
    emptyTodayText: 'The obsidian altar waits for today.',
    historyDisplay: 'direct',
    ambientEffect: 'embers',
    audio: {
      url: '/audio/lava-rumble.wav',
      label: 'Lava rumble ambience',
      volume: 0.38,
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

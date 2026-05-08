import { describe, expect, it } from 'vitest';
import { selectWorldScene, WORLD_SCENES } from './worldScenes';

describe('world scene selection', () => {
  it('selects a requested scene from the URL query', () => {
    expect(selectWorldScene('?scene=cyber-lab').id).toBe('cyber-lab');
    expect(selectWorldScene('?scene=castle-courtyard').id).toBe('castle-courtyard');
    expect(selectWorldScene('?scene=lava-pit').id).toBe('lava-pit');
  });

  it('falls back to a random scene when no valid scene is requested', () => {
    expect(selectWorldScene('', () => 0).id).toBe(WORLD_SCENES[0].id);
    expect(selectWorldScene('?scene=unknown', () => 0.99).id).toBe(WORLD_SCENES.at(-1)?.id);
  });
});

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { SceneState } from '../shared/scoring';
import { LifeScene } from './LifeScene';

describe('LifeScene', () => {
  it('renders the derived realm label without reading app data', () => {
    render(<LifeScene sceneState={sceneState} />);

    expect(screen.getByText('Moonlit Keep')).toBeInTheDocument();
    expect(screen.getByTestId('life-scene')).toBeInTheDocument();
  });
});

const sceneState: SceneState = {
  variant: 1,
  realmName: 'Moonlit Keep',
  lightScore: 6.5,
  fogDensity: 0.4,
  energy: 0.7,
  accentColor: '#21c7a8',
};

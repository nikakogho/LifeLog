import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BackdropState } from '../shared/scoring';
import { WORLD_SCENES } from '../shared/worldScenes';
import { WorldBackdrop } from './WorldBackdrop';

describe('WorldBackdrop', () => {
  it('renders a 2D realm backdrop with the selected environment', () => {
    const { container } = render(<WorldBackdrop backdrop={backdrop} scene={WORLD_SCENES[0]} />);

    const backdropNode = screen.getByLabelText('Moonlit Keep rainy backdrop');
    expect(backdropNode).toHaveAttribute('data-environment', 'rainy');
    expect(backdropNode).toHaveAttribute('data-scene', 'castle-courtyard');
    expect(screen.getByRole('img', { name: 'Fantasy castle courtyard with a moonlit writing desk' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rain-drop').length).toBeGreaterThan(8);
    expect(container.querySelectorAll('.rain-splash').length).toBeGreaterThan(3);
  });

  it('renders the cyber lab scene art when selected', () => {
    render(<WorldBackdrop backdrop={backdrop} scene={WORLD_SCENES[1]} />);

    expect(screen.getByLabelText('Neon Lab Skyline rainy backdrop')).toHaveAttribute('data-scene', 'cyber-lab');
    expect(
      screen.getByRole('img', { name: 'Cyberpunk laboratory bench overlooking a neon city at night' }),
    ).toBeInTheDocument();
  });

  it('keeps castle rain effects even when the score weather is not rainy', () => {
    const snowyBackdrop = { ...backdrop, environment: 'snowy' as const };
    const { container } = render(<WorldBackdrop backdrop={snowyBackdrop} scene={WORLD_SCENES[0]} />);

    expect(container.querySelectorAll('.rain-drop').length).toBeGreaterThan(8);
    expect(container.querySelectorAll('.rain-splash').length).toBeGreaterThan(3);
  });

  it('renders lava embers for the lava pit scene', () => {
    const { container } = render(<WorldBackdrop backdrop={backdrop} scene={WORLD_SCENES[2]} />);

    expect(screen.getByLabelText('Ashen Dragon Caldera rainy backdrop')).toHaveAttribute('data-scene', 'lava-pit');
    expect(container.querySelectorAll('.ember-spark').length).toBeGreaterThan(5);
  });
});

const backdrop: BackdropState = {
  variant: 1,
  realmName: 'Moonlit Keep',
  environment: 'rainy',
  energy: 0.7,
  accentColor: '#21c7a8',
};

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { BackdropState } from '../shared/scoring';
import { WorldBackdrop } from './WorldBackdrop';

describe('WorldBackdrop', () => {
  it('renders a 2D realm backdrop with the selected environment', () => {
    const { container } = render(<WorldBackdrop backdrop={backdrop} />);

    const backdropNode = screen.getByLabelText('Moonlit Keep rainy backdrop');
    expect(backdropNode).toHaveAttribute('data-environment', 'rainy');
    expect(screen.getByRole('img', { name: 'Fantasy castle background' })).toBeInTheDocument();
    expect(container.querySelectorAll('.rain-drop').length).toBeGreaterThan(8);
    expect(container.querySelectorAll('.rain-splash').length).toBeGreaterThan(3);
  });
});

const backdrop: BackdropState = {
  variant: 1,
  realmName: 'Moonlit Keep',
  environment: 'rainy',
  energy: 0.7,
  accentColor: '#21c7a8',
};

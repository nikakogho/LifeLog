import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WORLD_SCENES } from '../shared/worldScenes';
import { SceneAudio } from './SceneAudio';

describe('SceneAudio', () => {
  it('starts the selected scene audio on mount', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await waitFor(() => expect(play).toHaveBeenCalled());
    expect(screen.getByLabelText('Light rain ambience')).toHaveAttribute('src', '/audio/light_rain.wav');
  });

  it('offers a manual sound button when autoplay is blocked', async () => {
    const user = userEvent.setup();
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('blocked'))
      .mockResolvedValueOnce(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await user.click(await screen.findByRole('button', { name: /enable sound/i }));

    expect(play).toHaveBeenCalledTimes(2);
  });
});

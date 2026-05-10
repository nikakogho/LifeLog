import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WORLD_SCENES } from '../shared/worldScenes';
import { SceneAudio } from './SceneAudio';

describe('SceneAudio', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('starts the selected scene audio muted and then unmutes after the scene settles', async () => {
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await waitFor(() => expect(play).toHaveBeenCalled());
    const audio = screen.getByLabelText('Light rain ambience') as HTMLAudioElement;
    expect(audio).toHaveAttribute('src', '/audio/light_rain.wav');
    expect(audio.muted).toBe(true);
    await waitFor(() => expect(audio.muted).toBe(false), { timeout: 1500 });
    expect(screen.getByRole('button', { name: /disable sound/i })).toBeInTheDocument();
  });

  it('retries playback one second after the scene settles when autoplay is blocked', async () => {
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockRejectedValueOnce(new Error('blocked'))
      .mockResolvedValueOnce(undefined);
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(play).toHaveBeenCalledTimes(2), { timeout: 1500 });
    expect(screen.getByRole('button', { name: /disable sound/i })).toBeInTheDocument();
  });

  it('does not restart sound on the delayed retry after the user mutes it', async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockRejectedValueOnce(new Error('blocked'));
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await waitFor(() => expect(play).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole('button', { name: /disable sound/i }));
    await new Promise((resolve) => window.setTimeout(resolve, 1150));

    expect(pause).toHaveBeenCalled();
    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /enable sound/i })).toBeInTheDocument();
  });

  it('toggles sound off and on from the icon button', async () => {
    const user = userEvent.setup();
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
    const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => undefined);

    render(<SceneAudio scene={WORLD_SCENES[0]} />);

    await user.click(await screen.findByRole('button', { name: /disable sound/i }));
    expect(pause).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /enable sound/i }));
    expect(play).toHaveBeenCalledTimes(2);
  });
});

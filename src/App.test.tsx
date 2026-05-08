import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { todayKey } from './shared/date';
import { createEmptyState, type LifeLogData } from './shared/schema';
import { App } from './App';

beforeEach(() => {
  window.history.replaceState(null, '', '/?scene=castle-courtyard');
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

describe('App', () => {
  it('starts in world focus, opens the daily log, and saves through the API', async () => {
    const state = createEmptyState();
    const date = todayKey();
    const savedState: LifeLogData = {
      ...state,
      entries: {
        [date]: {
          date,
          metrics: Object.fromEntries(state.metrics.map((metric) => [metric.id, { score: 7, note: '' }])),
          note: 'Saved from the app',
          dream: '',
          createdAt: '2026-05-08T10:00:00.000Z',
          updatedAt: '2026-05-08T10:00:00.000Z',
        },
      },
    };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(state))
      .mockResolvedValueOnce(jsonResponse({ entry: savedState.entries[date], state: savedState }));
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByLabelText('Fantasy world focus')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /open daily log/i }));
    expect(await screen.findByText('0 XP')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('What happened today'), 'Saved from the app');
    await userEvent.click(screen.getByRole('button', { name: /save/i }));

    expect(fetchMock).toHaveBeenCalledWith(`/api/entries/${date}`, expect.objectContaining({ method: 'PUT' }));
    expect(await screen.findByText('420 XP')).toBeInTheDocument();
  });

  it('reopens the journal from the world focus view', async () => {
    const state = createEmptyState();
    const date = todayKey();
    state.entries = {
      [date]: {
        date,
        metrics: Object.fromEntries(state.metrics.map((metric) => [metric.id, { score: 7, note: '' }])),
        note: 'Saved from the app',
        dream: 'Castle fog',
        createdAt: '2026-05-08T10:00:00.000Z',
        updatedAt: '2026-05-08T10:00:00.000Z',
      },
    };
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(state)));

    render(<App />);

    expect(await screen.findByLabelText('Fantasy world focus')).toHaveTextContent('Saved from the app');
    expect(screen.queryByLabelText('Recent run panel')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /recent run/i }));
    expect(screen.getByLabelText('Recent run panel')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /open daily log/i }));
    expect(screen.getByLabelText('Daily scores')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /close journal/i }));
    expect(screen.getByLabelText('Fantasy world focus')).toHaveTextContent('Saved from the app');
  });

  it('shows an API error state', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockRejectedValue(new Error('offline')));

    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('LifeLog API is not responding');
  });
});

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: async () => body,
  } as Response;
}

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { deriveLifeStats } from '../shared/scoring';
import { createEmptyState, type DailyEntry } from '../shared/schema';
import { WorldFocus } from './WorldFocus';

describe('WorldFocus', () => {
  it('shows today summary and opens the journal', async () => {
    const user = userEvent.setup();
    const onOpenJournal = vi.fn();
    const data = createEmptyState();
    const entry = createEntry('2026-05-08');
    data.entries = { [entry.date]: entry };

    render(
      <WorldFocus
        data={data}
        entry={entry}
        date={entry.date}
        stats={deriveLifeStats(data, entry.date)}
        onOpenJournal={onOpenJournal}
      />,
    );

    expect(screen.getByLabelText('Today summary')).toHaveTextContent('A focused day in the keep');
    expect(screen.queryByRole('img', { name: 'History banner chart' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /recent run/i }));
    expect(screen.getByRole('img', { name: 'History banner chart' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /open daily log/i }));

    expect(onOpenJournal).toHaveBeenCalledOnce();
  });
});

function createEntry(date: string): DailyEntry {
  const state = createEmptyState();
  return {
    date,
    metrics: Object.fromEntries(state.metrics.map((metric) => [metric.id, { score: 7, note: '' }])),
    note: 'A focused day in the keep.',
    dream: 'A tower under rain.',
    createdAt: `${date}T10:00:00.000Z`,
    updatedAt: `${date}T10:00:00.000Z`,
  };
}

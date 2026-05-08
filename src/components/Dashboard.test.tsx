import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { deriveLifeStats } from '../shared/scoring';
import { createEmptyState, type DailyEntry } from '../shared/schema';
import { Dashboard } from './Dashboard';

describe('Dashboard', () => {
  it('shows empty chart and history states', () => {
    const data = createEmptyState();
    render(
      <Dashboard data={data} stats={deriveLifeStats(data, '2026-05-08')} selectedDate="2026-05-08" onSelectDate={vi.fn()} />,
    );

    expect(screen.getAllByText('No entries yet')).toHaveLength(2);
  });

  it('renders scores and selects historical entries', async () => {
    const user = userEvent.setup();
    const onSelectDate = vi.fn();
    const data = createEmptyState();
    data.entries = {
      '2026-05-07': entry('2026-05-07', 4),
      '2026-05-08': entry('2026-05-08', 8),
    };

    render(
      <Dashboard
        data={data}
        stats={deriveLifeStats(data, '2026-05-08')}
        selectedDate="2026-05-08"
        onSelectDate={onSelectDate}
      />,
    );

    expect(screen.getByRole('img', { name: 'Daily score chart' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Thu, May 7/i }));

    expect(onSelectDate).toHaveBeenCalledWith('2026-05-07');
  });
});

function entry(date: string, score: number): DailyEntry {
  return {
    date,
    metrics: Object.fromEntries(
      createEmptyState().metrics.map((metric) => [metric.id, { score, note: '' }]),
    ),
    note: `Note for ${date}`,
    dream: '',
    createdAt: `${date}T10:00:00.000Z`,
    updatedAt: `${date}T10:00:00.000Z`,
  };
}

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { defaultMetrics, type DailyEntryUpsert } from '../shared/schema';
import { DailyEntryForm } from './DailyEntryForm';

describe('DailyEntryForm', () => {
  it('saves scores, metric notes, day notes, and dreams', async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn(async (_entry: DailyEntryUpsert) => undefined);

    render(
      <DailyEntryForm
        date="2026-05-08"
        metrics={defaultMetrics}
        isSaving={false}
        onDateChange={vi.fn()}
        onSave={handleSave}
      />,
    );

    await user.clear(screen.getByLabelText('Mood exact score'));
    await user.type(screen.getByLabelText('Mood exact score'), '8');
    await user.type(screen.getByLabelText('Mood note'), 'Felt steady');
    await user.type(screen.getByLabelText('What happened today'), 'Deep work and a solid lift.');
    await user.type(screen.getByLabelText(/Dream/), 'The castle moved at sunrise.');
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(handleSave).toHaveBeenCalledWith(
      expect.objectContaining({
        note: 'Deep work and a solid lift.',
        dream: 'The castle moved at sunrise.',
        metrics: expect.objectContaining({
          mood: { score: 8, note: 'Felt steady' },
        }),
      }),
    );
  });
});

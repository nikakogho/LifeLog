import { fireEvent, render, screen } from '@testing-library/react';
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

    fireEvent.change(screen.getByLabelText('Mood score'), { target: { value: '8' } });
    await user.type(screen.getByLabelText('Mood note'), 'Felt steady');
    await user.type(screen.getByLabelText(/Dream/), 'The castle moved at sunrise.');
    await user.type(screen.getByLabelText('What happened today'), 'Deep work and a solid lift.');
    await user.click(screen.getByRole('button', { name: /save/i }));

    expect(screen.queryByLabelText('Mood exact score')).not.toBeInTheDocument();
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

  it('reloads saved entry content when the selected entry changes', () => {
    const entry = {
      date: '2026-05-08',
      metrics: Object.fromEntries(defaultMetrics.map((metric) => [metric.id, { score: 6, note: '' }])),
      note: 'Existing day note',
      dream: 'Existing dream',
      createdAt: '2026-05-08T10:00:00.000Z',
      updatedAt: '2026-05-08T10:00:00.000Z',
    };

    const { rerender } = render(
      <DailyEntryForm
        date="2026-05-07"
        metrics={defaultMetrics}
        isSaving={false}
        onDateChange={vi.fn()}
        onSave={vi.fn(async () => undefined)}
      />,
    );

    rerender(
      <DailyEntryForm
        date="2026-05-08"
        metrics={defaultMetrics}
        entry={entry}
        isSaving={false}
        onDateChange={vi.fn()}
        onSave={vi.fn(async () => undefined)}
      />,
    );

    const dreamField = screen.getByLabelText(/Dream/);
    const noteField = screen.getByLabelText('What happened today');
    expect(screen.getByLabelText('What happened today')).toHaveValue('Existing day note');
    expect(dreamField).toHaveValue('Existing dream');
    expect((screen.getByLabelText('Mood score') as HTMLInputElement).value).toBe('6');
    expect(dreamField.compareDocumentPosition(noteField) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

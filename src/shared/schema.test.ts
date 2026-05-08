import { describe, expect, it } from 'vitest';
import { createEmptyEntry, createEmptyState, dailyEntryUpsertSchema, lifeLogDataSchema } from './schema';

describe('LifeLog schema', () => {
  it('creates a valid empty state with the default metrics', () => {
    const state = createEmptyState();

    expect(lifeLogDataSchema.parse(state).metrics.map((metric) => metric.label)).toEqual([
      'Mood',
      'Gym',
      'Work',
      'AI Safety Research',
      'Books',
      'Socializing',
    ]);
  });

  it('creates a 0-10 daily draft for each metric', () => {
    const draft = createEmptyEntry();

    expect(dailyEntryUpsertSchema.parse(draft).metrics.mood.score).toBe(5);
    expect(() =>
      dailyEntryUpsertSchema.parse({
        ...draft,
        metrics: { mood: { score: 11, note: '' } },
      }),
    ).toThrow();
  });
});

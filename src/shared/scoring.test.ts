import { describe, expect, it } from 'vitest';
import { deriveBackdropState, deriveLifeStats } from './scoring';
import { createEmptyState, type DailyEntry, type LifeLogData } from './schema';

describe('LifeLog scoring', () => {
  it('derives scores, XP, levels, and current streaks', () => {
    const data = stateWithEntries([
      entry('2026-05-06', 4),
      entry('2026-05-07', 6),
      entry('2026-05-08', 8),
    ]);

    const stats = deriveLifeStats(data, '2026-05-08');

    expect(stats.dailyPoints.map((point) => point.score)).toEqual([40, 60, 80]);
    expect(stats.totalXp).toBe(1080);
    expect(stats.level).toBe(3);
    expect(stats.levelProgress).toBe(80);
    expect(stats.streak).toBe(3);
  });

  it('compares the current seven day average against the previous seven days', () => {
    const data = stateWithEntries([
      entry('2026-04-25', 3),
      entry('2026-04-26', 3),
      entry('2026-05-02', 7),
      entry('2026-05-08', 9),
    ]);

    const stats = deriveLifeStats(data, '2026-05-08');

    expect(stats.currentAverage).toBe(8);
    expect(stats.previousAverage).toBe(3);
    expect(stats.trendDelta).toBe(5);
  });

  it('derives deterministic backdrop state from stats and the six hour window', () => {
    const stats = deriveLifeStats(stateWithEntries([entry('2026-05-08', 7)]), '2026-05-08');
    const backdrop = deriveBackdropState(stats, new Date('2026-05-08T13:00:00'));

    expect(backdrop.variant).toBe(2);
    expect(backdrop.realmName).toBe('Dungeon of Deep Work');
    expect(backdrop.environment).toBe('snowy');
    expect(backdrop.energy).toBeGreaterThan(0);
  });
});

function stateWithEntries(entries: DailyEntry[]): LifeLogData {
  const state = createEmptyState();
  return {
    ...state,
    entries: Object.fromEntries(entries.map((dailyEntry) => [dailyEntry.date, dailyEntry])),
  };
}

function entry(date: string, score: number): DailyEntry {
  const now = `${date}T12:00:00.000Z`;
  const state = createEmptyState();
  return {
    date,
    metrics: Object.fromEntries(state.metrics.map((metric) => [metric.id, { score, note: '' }])),
    note: '',
    dream: '',
    createdAt: now,
    updatedAt: now,
  };
}

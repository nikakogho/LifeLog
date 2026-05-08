// @vitest-environment node
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createEmptyEntry } from '../src/shared/schema';
import { LifeLogStorage } from './storage';

let tempDir: string;
let dataPath: string;

beforeEach(async () => {
  tempDir = await mkdtemp(path.join(os.tmpdir(), 'lifelog-storage-'));
  dataPath = path.join(tempDir, 'lifelog.json');
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe('LifeLogStorage', () => {
  it('initializes a missing data file with the default state', async () => {
    const storage = new LifeLogStorage({ dataPath });
    const state = await storage.readState();
    const raw = await readFile(dataPath, 'utf8');

    expect(state.version).toBe(1);
    expect(state.metrics).toHaveLength(6);
    expect(JSON.parse(raw).entries).toEqual({});
  });

  it('upserts a daily entry and preserves its created timestamp', async () => {
    const storage = new LifeLogStorage({
      dataPath,
      now: () => new Date('2026-05-08T10:00:00.000Z'),
    });
    const draft = createEmptyEntry();

    const first = await storage.upsertDailyEntry('2026-05-08', {
      ...draft,
      metrics: { ...draft.metrics, mood: { score: 8, note: 'Clear sky' } },
      note: 'Built the first version.',
      dream: 'A castle kept moving rooms.',
    });
    const secondStorage = new LifeLogStorage({
      dataPath,
      now: () => new Date('2026-05-08T11:00:00.000Z'),
    });
    const second = await secondStorage.upsertDailyEntry('2026-05-08', {
      ...draft,
      metrics: { ...draft.metrics, mood: { score: 9, note: 'Better' } },
      note: 'Updated entry.',
      dream: '',
    });

    expect(first.entry.createdAt).toBe('2026-05-08T10:00:00.000Z');
    expect(second.entry.createdAt).toBe('2026-05-08T10:00:00.000Z');
    expect(second.entry.updatedAt).toBe('2026-05-08T11:00:00.000Z');
    expect(second.state.entries['2026-05-08'].metrics.mood.score).toBe(9);
  });
});

// @vitest-environment node
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createEmptyEntry } from '../src/shared/schema';
import { createLifeLogApp } from './app';
import { LifeLogStorage } from './storage';

let tempDir: string;
let dataPath: string;

beforeEach(async () => {
  tempDir = await mkdtemp(path.join(os.tmpdir(), 'lifelog-api-'));
  dataPath = path.join(tempDir, 'lifelog.json');
});

afterEach(async () => {
  await rm(tempDir, { recursive: true, force: true });
});

describe('LifeLog API', () => {
  it('returns health and initialized state', async () => {
    const app = createLifeLogApp(new LifeLogStorage({ dataPath }));

    await request(app).get('/api/health').expect(200, { ok: true });
    const response = await request(app).get('/api/state').expect(200);

    expect(response.body.entries).toEqual({});
    expect(response.body.metrics).toHaveLength(6);
  });

  it('validates and upserts entries by date', async () => {
    const app = createLifeLogApp(
      new LifeLogStorage({
        dataPath,
        now: () => new Date('2026-05-08T10:00:00.000Z'),
      }),
    );
    const draft = createEmptyEntry();

    const response = await request(app)
      .put('/api/entries/2026-05-08')
      .send({ ...draft, note: 'API day', dream: '' })
      .expect(200);

    expect(response.body.entry.date).toBe('2026-05-08');
    expect(response.body.state.entries['2026-05-08'].note).toBe('API day');
  });

  it('rejects invalid dates and scores', async () => {
    const app = createLifeLogApp(new LifeLogStorage({ dataPath }));
    const draft = createEmptyEntry();

    await request(app).put('/api/entries/nope').send(draft).expect(400);
    await request(app)
      .put('/api/entries/2026-05-08')
      .send({ ...draft, metrics: { mood: { score: 12, note: '' } } })
      .expect(400);
  });
});

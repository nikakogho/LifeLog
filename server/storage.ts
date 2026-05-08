import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ZodError } from 'zod';
import { dateKeySchema } from '../src/shared/date';
import {
  createEmptyState,
  dailyEntrySchema,
  dailyEntryUpsertSchema,
  lifeLogDataSchema,
  type DailyEntry,
  type DailyEntryUpsert,
  type LifeLogData,
  type MetricLog,
} from '../src/shared/schema';

export type UpsertEntryResult = {
  entry: DailyEntry;
  state: LifeLogData;
};

export class LifeLogStorage {
  private readonly dataPath: string;
  private readonly now: () => Date;

  constructor(options: { dataPath?: string; now?: () => Date } = {}) {
    this.dataPath =
      options.dataPath ??
      path.resolve(process.cwd(), process.env.LIFELOG_DATA_PATH ?? 'data/lifelog.json');
    this.now = options.now ?? (() => new Date());
  }

  async readState(): Promise<LifeLogData> {
    await this.ensureDataFile();
    const raw = await readFile(this.dataPath, 'utf8');
    return lifeLogDataSchema.parse(JSON.parse(raw));
  }

  async upsertDailyEntry(date: string, input: DailyEntryUpsert): Promise<UpsertEntryResult> {
    const dateKey = dateKeySchema.parse(date);
    const draft = dailyEntryUpsertSchema.parse(input);
    const state = await this.readState();
    const existing = state.entries[dateKey];
    const timestamp = this.now().toISOString();
    const metrics = mergeMetricLogs(state, existing, draft.metrics);
    const entry = dailyEntrySchema.parse({
      date: dateKey,
      metrics,
      note: draft.note,
      dream: draft.dream,
      createdAt: existing?.createdAt ?? timestamp,
      updatedAt: timestamp,
    });
    const nextState = lifeLogDataSchema.parse({
      ...state,
      entries: {
        ...state.entries,
        [dateKey]: entry,
      },
    });

    await this.writeState(nextState);
    return { entry, state: nextState };
  }

  private async ensureDataFile(): Promise<void> {
    try {
      await readFile(this.dataPath, 'utf8');
    } catch (error) {
      if (!isMissingFileError(error)) {
        throw error;
      }

      await this.writeState(createEmptyState());
    }
  }

  private async writeState(state: LifeLogData): Promise<void> {
    const parsed = lifeLogDataSchema.parse(state);
    await mkdir(path.dirname(this.dataPath), { recursive: true });
    const tempPath = `${this.dataPath}.${process.pid}.tmp`;
    await writeFile(tempPath, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8');
    await rename(tempPath, this.dataPath);
  }
}

export function isValidationError(error: unknown): error is ZodError {
  return error instanceof ZodError;
}

function mergeMetricLogs(
  state: LifeLogData,
  existing: DailyEntry | undefined,
  incoming: Record<string, MetricLog>,
): Record<string, MetricLog> {
  return Object.fromEntries(
    state.metrics.map((metric) => [
      metric.id,
      incoming[metric.id] ?? existing?.metrics[metric.id] ?? { score: 5, note: '' },
    ]),
  );
}

function isMissingFileError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: string }).code === 'ENOENT'
  );
}

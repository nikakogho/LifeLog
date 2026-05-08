import { z } from 'zod';
import { dateKeySchema } from './date';

export const metricDefinitionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  color: z.string().min(1),
  icon: z.string().min(1),
});

export const metricLogSchema = z.object({
  score: z.number().min(0).max(10),
  note: z.string().max(500).default(''),
});

export const dailyEntryUpsertSchema = z.object({
  metrics: z.record(z.string(), metricLogSchema),
  note: z.string().max(5000).default(''),
  dream: z.string().max(5000).default(''),
});

export const dailyEntrySchema = dailyEntryUpsertSchema.extend({
  date: dateKeySchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const projectStatusSchema = z.enum(['active', 'completed', 'archived', 'canceled']);

export const projectSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  status: projectStatusSchema,
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  completedAt: z.string().datetime().optional(),
  archivedAt: z.string().datetime().optional(),
  canceledAt: z.string().datetime().optional(),
});

export const lifeLogDataSchema = z.object({
  version: z.literal(1),
  metrics: z.array(metricDefinitionSchema).min(1),
  entries: z.record(dateKeySchema, dailyEntrySchema),
  projects: z.array(projectSchema),
});

export type MetricDefinition = z.infer<typeof metricDefinitionSchema>;
export type MetricLog = z.infer<typeof metricLogSchema>;
export type DailyEntryUpsert = z.infer<typeof dailyEntryUpsertSchema>;
export type DailyEntry = z.infer<typeof dailyEntrySchema>;
export type Project = z.infer<typeof projectSchema>;
export type LifeLogData = z.infer<typeof lifeLogDataSchema>;

export const defaultMetrics: MetricDefinition[] = [
  { id: 'mood', label: 'Mood', color: '#21c7a8', icon: 'sparkles' },
  { id: 'gym', label: 'Gym', color: '#f05d5e', icon: 'dumbbell' },
  { id: 'work', label: 'Work', color: '#f4b942', icon: 'briefcase' },
  { id: 'ai-safety-research', label: 'AI Safety Research', color: '#70a5ff', icon: 'brain' },
  { id: 'books', label: 'Books', color: '#c59a6c', icon: 'book' },
  { id: 'socializing', label: 'Socializing', color: '#d870ad', icon: 'users' },
];

export function createEmptyState(): LifeLogData {
  return {
    version: 1,
    metrics: defaultMetrics,
    entries: {},
    projects: [],
  };
}

export function createEmptyEntry(metrics = defaultMetrics): DailyEntryUpsert {
  return {
    metrics: Object.fromEntries(metrics.map((metric) => [metric.id, { score: 5, note: '' }])),
    note: '',
    dream: '',
  };
}

export function normalizeState(input: unknown): LifeLogData {
  const parsed = lifeLogDataSchema.safeParse(input);
  if (!parsed.success) {
    return createEmptyState();
  }

  const metricIds = new Set(parsed.data.metrics.map((metric) => metric.id));
  const missingMetrics = defaultMetrics.filter((metric) => !metricIds.has(metric.id));
  return {
    ...parsed.data,
    metrics: [...parsed.data.metrics, ...missingMetrics],
  };
}

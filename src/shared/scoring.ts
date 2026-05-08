import { addDays, dateKeyToDate, todayKey } from './date';
import type { DailyEntry, LifeLogData, MetricDefinition } from './schema';

export type MetricTrend = {
  id: string;
  label: string;
  color: string;
  currentAverage: number | null;
  previousAverage: number | null;
  delta: number | null;
};

export type DailyPoint = {
  date: string;
  score: number;
};

export type LifeStats = {
  totalXp: number;
  level: number;
  levelProgress: number;
  streak: number;
  currentAverage: number | null;
  previousAverage: number | null;
  trendDelta: number | null;
  bestMetric: MetricTrend | null;
  softSpotMetric: MetricTrend | null;
  metricTrends: MetricTrend[];
  dailyPoints: DailyPoint[];
};

export type SceneState = {
  variant: number;
  realmName: string;
  lightScore: number;
  fogDensity: number;
  energy: number;
  accentColor: string;
};

const XP_PER_SCORE = 10;
const XP_PER_LEVEL = 500;

export function entryAverage(entry: DailyEntry, metrics: MetricDefinition[]): number {
  const scores = metrics
    .map((metric) => entry.metrics[metric.id]?.score)
    .filter((score): score is number => typeof score === 'number');

  if (scores.length === 0) {
    return 0;
  }

  return scores.reduce((sum, score) => sum + score, 0) / scores.length;
}

export function dailyScore(entry: DailyEntry, metrics: MetricDefinition[]): number {
  return Math.round(entryAverage(entry, metrics) * 10);
}

export function chronologicalEntries(data: LifeLogData): DailyEntry[] {
  return Object.values(data.entries).sort((left, right) => left.date.localeCompare(right.date));
}

export function deriveLifeStats(data: LifeLogData, anchorDate = todayKey()): LifeStats {
  const entries = chronologicalEntries(data);
  const totalRawScore = entries.reduce(
    (total, entry) =>
      total +
      data.metrics.reduce((sum, metric) => sum + (entry.metrics[metric.id]?.score ?? 0), 0),
    0,
  );
  const totalXp = Math.round(totalRawScore * XP_PER_SCORE);
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const levelProgress = totalXp % XP_PER_LEVEL;
  const dailyPoints = entries.map((entry) => ({
    date: entry.date,
    score: dailyScore(entry, data.metrics),
  }));

  const metricTrends = data.metrics.map((metric) => {
    const currentAverage = metricWindowAverage(data, metric.id, anchorDate, -6, 0);
    const previousAverage = metricWindowAverage(data, metric.id, anchorDate, -13, -7);
    return {
      id: metric.id,
      label: metric.label,
      color: metric.color,
      currentAverage,
      previousAverage,
      delta:
        currentAverage === null || previousAverage === null
          ? null
          : roundToTenth(currentAverage - previousAverage),
    };
  });

  const currentAverage = windowAverage(data, anchorDate, -6, 0);
  const previousAverage = windowAverage(data, anchorDate, -13, -7);
  const sortedSignals = metricTrends
    .filter((trend): trend is MetricTrend & { currentAverage: number } => trend.currentAverage !== null)
    .sort((left, right) => right.currentAverage - left.currentAverage);

  return {
    totalXp,
    level,
    levelProgress,
    streak: currentStreak(data, anchorDate),
    currentAverage,
    previousAverage,
    trendDelta:
      currentAverage === null || previousAverage === null
        ? null
        : roundToTenth(currentAverage - previousAverage),
    bestMetric: sortedSignals.at(0) ?? null,
    softSpotMetric: sortedSignals.at(-1) ?? null,
    metricTrends,
    dailyPoints,
  };
}

export function deriveSceneState(stats: LifeStats, now = new Date()): SceneState {
  const variant = Math.floor(now.getHours() / 6) % 4;
  const trendBoost = stats.trendDelta ?? 0;
  const baseLight = stats.currentAverage ?? 5;
  const lightScore = clamp(baseLight + trendBoost / 2, 0, 10);
  const energy = clamp((stats.bestMetric?.currentAverage ?? baseLight) / 10, 0.2, 1);
  const fogDensity = clamp(0.62 - lightScore / 22 + Math.max(0, -trendBoost) / 18, 0.18, 0.72);
  const realmName = ['Lair of Ember Notes', 'Moonlit Keep', 'Dungeon of Deep Work', 'Glass Castle Drift'][
    variant
  ];

  return {
    variant,
    realmName,
    lightScore: roundToTenth(lightScore),
    fogDensity: roundToTenth(fogDensity),
    energy: roundToTenth(energy),
    accentColor: stats.bestMetric?.color ?? '#21c7a8',
  };
}

function currentStreak(data: LifeLogData, anchorDate: string): number {
  let cursor = anchorDate;
  let streak = 0;

  while (data.entries[cursor]) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

function windowAverage(
  data: LifeLogData,
  anchorDate: string,
  startOffset: number,
  endOffset: number,
): number | null {
  const scores = entriesInWindow(data, anchorDate, startOffset, endOffset).map((entry) =>
    entryAverage(entry, data.metrics),
  );
  return average(scores);
}

function metricWindowAverage(
  data: LifeLogData,
  metricId: string,
  anchorDate: string,
  startOffset: number,
  endOffset: number,
): number | null {
  const scores = entriesInWindow(data, anchorDate, startOffset, endOffset)
    .map((entry) => entry.metrics[metricId]?.score)
    .filter((score): score is number => typeof score === 'number');
  return average(scores);
}

function entriesInWindow(
  data: LifeLogData,
  anchorDate: string,
  startOffset: number,
  endOffset: number,
): DailyEntry[] {
  const start = dateKeyToDate(addDays(anchorDate, startOffset)).getTime();
  const end = dateKeyToDate(addDays(anchorDate, endOffset)).getTime();
  return chronologicalEntries(data).filter((entry) => {
    const time = dateKeyToDate(entry.date).getTime();
    return time >= start && time <= end;
  });
}

function average(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }

  return roundToTenth(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

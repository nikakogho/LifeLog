import {
  BookOpen,
  Brain,
  BriefcaseBusiness,
  Dumbbell,
  Moon,
  Save,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { formatReadableDate } from '../shared/date';
import {
  createEmptyEntry,
  type DailyEntry,
  type DailyEntryUpsert,
  type MetricDefinition,
  type MetricLog,
} from '../shared/schema';

type DailyEntryFormProps = {
  date: string;
  metrics: MetricDefinition[];
  entry?: DailyEntry;
  isSaving: boolean;
  onDateChange: (date: string) => void;
  onSave: (entry: DailyEntryUpsert) => Promise<void>;
};

const metricIcons: Record<string, LucideIcon> = {
  mood: Sparkles,
  gym: Dumbbell,
  work: BriefcaseBusiness,
  'ai-safety-research': Brain,
  books: BookOpen,
  socializing: Users,
};

export function DailyEntryForm({
  date,
  metrics,
  entry,
  isSaving,
  onDateChange,
  onSave,
}: DailyEntryFormProps) {
  const initialDraft = useMemo(() => entryToDraft(metrics, entry), [entry, metrics]);
  const [draft, setDraft] = useState(initialDraft);

  useEffect(() => {
    setDraft(initialDraft);
  }, [initialDraft]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSave(draft);
  }

  function updateMetric(metricId: string, nextLog: Partial<MetricLog>) {
    setDraft((current) => ({
      ...current,
      metrics: {
        ...current.metrics,
        [metricId]: {
          ...current.metrics[metricId],
          ...nextLog,
        },
      },
    }));
  }

  return (
    <form className="journal-panel" onSubmit={handleSubmit}>
      <header className="section-header">
        <div>
          <p className="eyebrow">Daily log</p>
          <h1>{formatReadableDate(date)}</h1>
        </div>
        <label className="date-field">
          <span>Date</span>
          <input type="date" value={date} onChange={(event) => onDateChange(event.target.value)} />
        </label>
      </header>

      <div className="metric-list" aria-label="Daily scores">
        {metrics.map((metric) => {
          const Icon = metricIcons[metric.id] ?? Sparkles;
          const metricLog = draft.metrics[metric.id] ?? { score: 5, note: '' };

          return (
            <section className="metric-row" key={metric.id}>
              <div className="metric-heading">
                <span className="metric-icon" style={{ color: metric.color }} aria-hidden="true">
                  <Icon size={18} strokeWidth={2.2} />
                </span>
                <label htmlFor={`${metric.id}-score`}>{metric.label}</label>
                <output aria-label={`${metric.label} score value`}>{metricLog.score}</output>
              </div>
              <div className="score-control">
                <input
                  id={`${metric.id}-score`}
                  aria-label={`${metric.label} score`}
                  type="range"
                  min="0"
                  max="10"
                  step="1"
                  value={metricLog.score}
                  onChange={(event) =>
                    updateMetric(metric.id, { score: clampScore(Number(event.target.value)) })
                  }
                />
                <input
                  aria-label={`${metric.label} exact score`}
                  className="score-number"
                  type="number"
                  min="0"
                  max="10"
                  value={metricLog.score}
                  onChange={(event) =>
                    updateMetric(metric.id, { score: clampScore(Number(event.target.value)) })
                  }
                />
              </div>
              <input
                aria-label={`${metric.label} note`}
                className="metric-note"
                type="text"
                value={metricLog.note}
                maxLength={500}
                onChange={(event) => updateMetric(metric.id, { note: event.target.value })}
              />
            </section>
          );
        })}
      </div>

      <label className="writing-field">
        <span>What happened today</span>
        <textarea
          value={draft.note}
          rows={5}
          maxLength={5000}
          onChange={(event) => setDraft((current) => ({ ...current, note: event.target.value }))}
        />
      </label>

      <label className="writing-field">
        <span>
          <Moon size={17} aria-hidden="true" /> Dream
        </span>
        <textarea
          value={draft.dream}
          rows={4}
          maxLength={5000}
          onChange={(event) => setDraft((current) => ({ ...current, dream: event.target.value }))}
        />
      </label>

      <button className="primary-action" type="submit" disabled={isSaving}>
        <Save size={18} aria-hidden="true" />
        {isSaving ? 'Saving' : 'Save'}
      </button>
    </form>
  );
}

function entryToDraft(metrics: MetricDefinition[], entry?: DailyEntry): DailyEntryUpsert {
  if (!entry) {
    return createEmptyEntry(metrics);
  }

  const blank = createEmptyEntry(metrics);
  return {
    metrics: Object.fromEntries(
      metrics.map((metric) => [metric.id, entry.metrics[metric.id] ?? blank.metrics[metric.id]]),
    ),
    note: entry.note,
    dream: entry.dream,
  };
}

function clampScore(score: number): number {
  if (Number.isNaN(score)) {
    return 0;
  }

  return Math.min(10, Math.max(0, score));
}

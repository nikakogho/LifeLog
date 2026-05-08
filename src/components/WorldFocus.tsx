import { BookOpen, Castle, Moon, Sparkles } from 'lucide-react';
import type { CSSProperties } from 'react';
import { formatReadableDate } from '../shared/date';
import { dailyScore, type LifeStats } from '../shared/scoring';
import type { DailyEntry, LifeLogData } from '../shared/schema';

type WorldFocusProps = {
  data: LifeLogData;
  entry?: DailyEntry;
  date: string;
  stats: LifeStats;
  onOpenJournal: () => void;
};

export function WorldFocus({ data, entry, date, stats, onOpenJournal }: WorldFocusProps) {
  const score = entry ? dailyScore(entry, data.metrics) : null;
  const recentPoints = stats.dailyPoints.slice(-18);

  return (
    <section className="world-focus" aria-label="Fantasy world focus">
      <button className="open-journal-button" type="button" onClick={onOpenJournal}>
        <BookOpen size={18} aria-hidden="true" />
        Open log
      </button>

      <article className="today-plaque" aria-label="Today summary">
        <header>
          <div>
            <p className="eyebrow">{formatReadableDate(date)}</p>
            <h1>{score === null ? 'Unwritten day' : `${score} / 100`}</h1>
          </div>
          <Sparkles size={24} aria-hidden="true" />
        </header>

        <div className="today-plaque-grid">
          <section>
            <h2>
              <Moon size={17} aria-hidden="true" /> Dream
            </h2>
            <p>{entry?.dream.trim() || 'No dream logged yet.'}</p>
          </section>
          <section>
            <h2>What happened today</h2>
            <p>{entry?.note.trim() || 'No note logged yet.'}</p>
          </section>
        </div>

        <div className="score-runes" aria-label="Metric scores">
          {data.metrics.map((metric) => (
            <span key={metric.id} style={{ '--metric-color': metric.color } as CSSProperties}>
              {metric.label}
              <strong>{entry?.metrics[metric.id]?.score ?? '-'}</strong>
            </span>
          ))}
        </div>
      </article>

      <article className="castle-banner" aria-label="Castle history banner">
        <div className="banner-title">
          <Castle size={20} aria-hidden="true" />
          <h2>Recent run</h2>
        </div>
        <BannerChart points={recentPoints} />
      </article>
    </section>
  );
}

function BannerChart({ points }: { points: LifeStats['dailyPoints'] }) {
  const width = 760;
  const height = 148;
  const padding = 28;

  if (points.length === 0) {
    return (
      <div className="banner-empty">
        <p>No history yet</p>
      </div>
    );
  }

  const xStep = points.length === 1 ? 0 : (width - padding * 2) / (points.length - 1);
  const pathPoints = points
    .map((point, index) => {
      const x = points.length === 1 ? width / 2 : padding + index * xStep;
      const y = height - padding - (point.score / 100) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="banner-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="History banner chart">
      <path className="banner-cloth" d="M16 18h728v96l-42 20-42-20-42 20-42-20-42 20-42-20-42 20-42-20-42 20-42-20-42 20-42-20-42 20-42-20-42 20-42-20-42 20z" />
      <polyline className="banner-line" points={pathPoints} />
      {points.map((point, index) => {
        const x = points.length === 1 ? width / 2 : padding + index * xStep;
        const y = height - padding - (point.score / 100) * (height - padding * 2);
        return <circle className="banner-dot" key={point.date} cx={x} cy={y} r="5" />;
      })}
    </svg>
  );
}

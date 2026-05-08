import { BarChart3, Castle, ChevronDown, Sparkles, X } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { formatReadableDate } from '../shared/date';
import { dailyScore, type LifeStats } from '../shared/scoring';
import type { DailyEntry, LifeLogData } from '../shared/schema';
import type { WorldScene } from '../shared/worldScenes';

type WorldFocusProps = {
  data: LifeLogData;
  entry?: DailyEntry;
  date: string;
  scene: WorldScene;
  stats: LifeStats;
  onOpenJournal: () => void;
};

export function WorldFocus({ data, entry, date, scene, stats, onOpenJournal }: WorldFocusProps) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const score = entry ? dailyScore(entry, data.metrics) : null;
  const recentPoints = stats.dailyPoints.slice(-18);
  const notePreview = entry?.note.trim() || entry?.dream.trim() || scene.emptyTodayText;
  const isHistoryDirect = scene.historyDisplay === 'direct';
  const shouldShowHistory = isHistoryDirect || isHistoryOpen;

  return (
    <section className={`world-focus scene-${scene.id} layout-${scene.layout}`} aria-label="Fantasy world focus">
      <div className={`history-wall${isHistoryDirect ? ' is-direct' : ''}`}>
        {!isHistoryDirect ? (
          <button
            className="history-tab-button"
            type="button"
            aria-controls="recent-run-panel"
            aria-expanded={isHistoryOpen}
            onClick={() => setIsHistoryOpen((isOpen) => !isOpen)}
          >
            <BarChart3 size={15} aria-hidden="true" />
            Recent run
          </button>
        ) : null}

        {shouldShowHistory ? (
          <article className="recent-run-panel" id="recent-run-panel" aria-label="Recent run panel">
            <div className="recent-run-title">
              <Castle size={18} aria-hidden="true" />
              <h2>Recent run</h2>
              {!isHistoryDirect ? (
                <button
                  className="history-close-button"
                  type="button"
                  aria-label="Close recent run"
                  onClick={() => setIsHistoryOpen(false)}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </div>
            <BannerChart points={recentPoints} />
          </article>
        ) : null}
      </div>

      <article className="today-banner" aria-label="Today summary">
        <header>
          <div>
            <p className="eyebrow">{formatReadableDate(date)}</p>
            <h1>{score === null ? 'Unwritten day' : `${score} / 100`}</h1>
          </div>
          <Sparkles size={24} aria-hidden="true" />
        </header>

        <p className="today-banner-copy">{notePreview}</p>
        <div className="banner-score-runes" aria-label="Metric scores">
          {data.metrics.map((metric) => (
            <span
              aria-label={`${metric.label} score ${entry?.metrics[metric.id]?.score ?? 'not logged'}`}
              key={metric.id}
              style={{ '--metric-color': metric.color } as CSSProperties}
            >
              {compactMetricLabel(metric.label)}
              <strong>{entry?.metrics[metric.id]?.score ?? '-'}</strong>
            </span>
          ))}
        </div>

        <button className="banner-journal-trigger" type="button" aria-label="Open daily log" onClick={onOpenJournal}>
          <ChevronDown size={24} aria-hidden="true" />
        </button>
      </article>
    </section>
  );
}

function compactMetricLabel(label: string): string {
  if (label === 'AI Safety Research') {
    return 'AI Safety';
  }

  if (label === 'Socializing') {
    return 'Social';
  }

  return label;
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
      <rect className="banner-cloth" x="18" y="18" width="724" height="112" rx="7" />
      <polyline className="banner-line" points={pathPoints} />
      {points.map((point, index) => {
        const x = points.length === 1 ? width / 2 : padding + index * xStep;
        const y = height - padding - (point.score / 100) * (height - padding * 2);
        return <circle className="banner-dot" key={point.date} cx={x} cy={y} r="5" />;
      })}
    </svg>
  );
}

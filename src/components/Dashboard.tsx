import { CalendarDays, TrendingDown, TrendingUp } from 'lucide-react';
import { formatReadableDate } from '../shared/date';
import { chronologicalEntries, type LifeStats } from '../shared/scoring';
import type { LifeLogData } from '../shared/schema';

type DashboardProps = {
  data: LifeLogData;
  stats: LifeStats;
  selectedDate: string;
  onSelectDate: (date: string) => void;
};

export function Dashboard({ data, stats, selectedDate, onSelectDate }: DashboardProps) {
  const entries = chronologicalEntries(data).toReversed();
  const recentPoints = stats.dailyPoints.slice(-30);

  return (
    <section className="dashboard-panel" aria-label="Life dashboard">
      <header className="section-header">
        <div>
          <p className="eyebrow">Progress</p>
          <h2>Recent run</h2>
        </div>
        <TrendDelta delta={stats.trendDelta} />
      </header>

      <DailyLineChart points={recentPoints} />

      <div className="trend-grid" aria-label="Metric trends">
        {stats.metricTrends.map((trend) => (
          <div className="trend-row" key={trend.id}>
            <span className="trend-color" style={{ background: trend.color }} aria-hidden="true" />
            <strong>{trend.label}</strong>
            <span>{trend.currentAverage === null ? 'New' : trend.currentAverage.toFixed(1)}</span>
            <TrendDelta delta={trend.delta} compact />
          </div>
        ))}
      </div>

      <div className="history-block">
        <div className="history-title">
          <CalendarDays size={17} aria-hidden="true" />
          <h2>History</h2>
        </div>
        {entries.length === 0 ? (
          <p className="muted-copy">No entries yet</p>
        ) : (
          <div className="history-list" aria-label="Saved days">
            {entries.map((entry) => (
              <button
                className={entry.date === selectedDate ? 'history-day active' : 'history-day'}
                key={entry.date}
                type="button"
                onClick={() => onSelectDate(entry.date)}
              >
                <span>{formatReadableDate(entry.date)}</span>
                <strong>{stats.dailyPoints.find((point) => point.date === entry.date)?.score ?? 0}</strong>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function DailyLineChart({ points }: { points: LifeStats['dailyPoints'] }) {
  if (points.length === 0) {
    return (
      <div className="line-chart empty-chart" aria-label="Daily score chart">
        <p>No entries yet</p>
      </div>
    );
  }

  const width = 420;
  const height = 170;
  const padding = 18;
  const xStep = points.length === 1 ? 0 : (width - padding * 2) / (points.length - 1);
  const pathPoints = points
    .map((point, index) => {
      const x = points.length === 1 ? width / 2 : padding + index * xStep;
      const y = height - padding - (point.score / 100) * (height - padding * 2);
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg className="line-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Daily score chart">
      <path d={`M ${padding} ${height - padding} H ${width - padding}`} className="chart-axis" />
      <path d={`M ${padding} ${padding} V ${height - padding}`} className="chart-axis" />
      <polyline points={pathPoints} className="chart-line" />
      {points.map((point, index) => {
        const x = points.length === 1 ? width / 2 : padding + index * xStep;
        const y = height - padding - (point.score / 100) * (height - padding * 2);
        return <circle key={point.date} className="chart-dot" cx={x} cy={y} r="4" />;
      })}
    </svg>
  );
}

function TrendDelta({ delta, compact = false }: { delta: number | null; compact?: boolean }) {
  if (delta === null) {
    return <span className={compact ? 'trend-delta neutral compact' : 'trend-delta neutral'}>New</span>;
  }

  const Icon = delta >= 0 ? TrendingUp : TrendingDown;
  const label = `${delta > 0 ? '+' : ''}${delta.toFixed(1)}`;

  return (
    <span className={delta >= 0 ? 'trend-delta up' : 'trend-delta down'}>
      <Icon size={compact ? 14 : 16} aria-hidden="true" />
      {label}
    </span>
  );
}

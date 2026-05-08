import { AlertTriangle, CalendarDays, Flame, PanelRightClose, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { DailyEntryForm } from './components/DailyEntryForm';
import { SceneAudio } from './components/SceneAudio';
import { WorldBackdrop } from './components/WorldBackdrop';
import { WorldFocus } from './components/WorldFocus';
import { fetchLifeLogState, saveDailyEntry } from './lib/api';
import { todayKey } from './shared/date';
import { deriveBackdropState, deriveLifeStats } from './shared/scoring';
import type { DailyEntryUpsert, LifeLogData } from './shared/schema';
import { selectWorldScene } from './shared/worldScenes';

export function App() {
  const [data, setData] = useState<LifeLogData | null>(null);
  const [selectedDate, setSelectedDate] = useState(() => todayKey());
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isJournalOpen, setIsJournalOpen] = useState(false);
  const [scene] = useState(() => selectWorldScene(window.location.search));

  useEffect(() => {
    let isActive = true;

    fetchLifeLogState()
      .then((state) => {
        if (isActive) {
          setData(state);
          setLoadError(null);
        }
      })
      .catch(() => {
        if (isActive) {
          setLoadError('LifeLog API is not responding');
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const stats = useMemo(() => (data ? deriveLifeStats(data, todayKey()) : null), [data]);
  const backdropState = useMemo(() => (stats ? deriveBackdropState(stats) : null), [stats]);

  async function handleSave(entry: DailyEntryUpsert) {
    setIsSaving(true);
    setSaveError(null);

    try {
      const response = await saveDailyEntry(selectedDate, entry);
      setData(response.state);
    } catch {
      setSaveError('Could not save today');
    } finally {
      setIsSaving(false);
    }
  }

  if (loadError) {
    return (
      <main className="app-shell centered-shell">
        <section className="state-panel" role="alert">
          <AlertTriangle size={24} aria-hidden="true" />
          <h1>LifeLog</h1>
          <p>{loadError}</p>
        </section>
      </main>
    );
  }

  if (!data || !stats || !backdropState) {
    return (
      <main className="app-shell centered-shell">
        <section className="state-panel" aria-label="LifeLog loading">
          <Sparkles size={24} aria-hidden="true" />
          <h1>LifeLog</h1>
          <p>Loading</p>
        </section>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <WorldBackdrop backdrop={backdropState} scene={scene} />
      <SceneAudio scene={scene} />

      {isJournalOpen ? (
      <div className="app-content">
        <header className="top-bar">
          <div>
            <p className="eyebrow">LifeLog</p>
            <h1>Level {stats.level}</h1>
          </div>
          <div className="status-cluster" aria-label="Life status">
            <span>
              <Flame size={17} aria-hidden="true" /> {stats.streak} day streak
            </span>
            <span>
              <Sparkles size={17} aria-hidden="true" /> {stats.totalXp} XP
            </span>
            <span>
              <CalendarDays size={17} aria-hidden="true" /> {Object.keys(data.entries).length} logs
            </span>
          </div>
          <button
            className="icon-action"
            type="button"
            aria-label="Close journal"
            onClick={() => setIsJournalOpen(false)}
          >
            <PanelRightClose size={19} aria-hidden="true" />
          </button>
        </header>

        <div className="workspace-grid">
          <DailyEntryForm
            date={selectedDate}
            metrics={data.metrics}
            entry={data.entries[selectedDate]}
            isSaving={isSaving}
            onDateChange={setSelectedDate}
            onSave={handleSave}
          />

          <div className="right-stack">
            <aside className="rpg-panel" aria-label="RPG status">
              <div className="section-header">
                <div>
                  <p className="eyebrow">Character sheet</p>
                  <h2>Level {stats.level}</h2>
                </div>
                <strong>{stats.levelProgress}/500</strong>
              </div>
              <div className="level-track" aria-label="Level progress">
                <span style={{ width: `${(stats.levelProgress / 500) * 100}%` }} />
              </div>
              <dl className="signal-list">
                <div>
                  <dt>Best stat</dt>
                  <dd>{stats.bestMetric?.label ?? 'Resting'}</dd>
                </div>
                <div>
                  <dt>Soft spot</dt>
                  <dd>{stats.softSpotMetric?.label ?? 'Resting'}</dd>
                </div>
                <div>
                  <dt>7 day trend</dt>
                  <dd>
                    {stats.trendDelta === null
                      ? 'New run'
                      : `${stats.trendDelta > 0 ? '+' : ''}${stats.trendDelta}`}
                  </dd>
                </div>
              </dl>
              {saveError ? (
                <p className="save-error" role="alert">
                  {saveError}
                </p>
              ) : null}
            </aside>

            <Dashboard data={data} stats={stats} selectedDate={selectedDate} onSelectDate={setSelectedDate} />
          </div>
        </div>
      </div>
      ) : (
        <WorldFocus
          data={data}
          entry={data.entries[selectedDate]}
          date={selectedDate}
          scene={scene}
          stats={stats}
          onOpenJournal={() => setIsJournalOpen(true)}
        />
      )}
    </main>
  );
}

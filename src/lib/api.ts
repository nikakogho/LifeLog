import type { DailyEntryUpsert, LifeLogData } from '../shared/schema';

export type UpsertEntryResponse = {
  entry: LifeLogData['entries'][string];
  state: LifeLogData;
};

export async function fetchLifeLogState(): Promise<LifeLogData> {
  return requestJson<LifeLogData>('/api/state');
}

export async function saveDailyEntry(date: string, entry: DailyEntryUpsert): Promise<UpsertEntryResponse> {
  return requestJson<UpsertEntryResponse>(`/api/entries/${date}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(entry),
  });
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

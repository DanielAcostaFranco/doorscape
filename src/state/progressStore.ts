import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { finalDoor } from '@/doors/team/door-21/house-data';

export interface DoorResult {
  stars: number;
  bestSeconds: number;
  hints: number;
  attempts: number;
  medal: 'gold' | 'silver' | 'bronze';
}

export type DoorResults = Record<string, DoorResult>;

export interface ProgressState {
  schemaVersion: 2;
  completedDoorIds: string[];
  results: DoorResults;
  lastDoorId: string | null;
}

const KEY = 'doorscape-progress';
const LEGACY_STATS_KEY = 'doorscape-daniel-stats';
const CHANGE_EVENT = 'doorscape-progress-change';
const campaign = [...danielDoors, finalDoor];
const doorsById = new Map(campaign.map((door) => [door.id, door]));
const bostonRoutes = new Map([
  ['boston-05', { id: 'daniel-05', prerequisite: null }],
  ['boston-06', { id: 'daniel-06', prerequisite: 'boston-05' }],
  ['boston-15', { id: 'daniel-15', prerequisite: 'boston-06' }],
  ['boston-16', { id: 'daniel-16', prerequisite: 'boston-15' }],
]);

export function progressDoorId(id: string) {
  return bostonRoutes.get(id)?.id ?? id;
}

export const emptyProgress: ProgressState = {
  schemaVersion: 2,
  completedDoorIds: [],
  results: {},
  lastDoorId: null,
};

let snapshot = emptyProgress;
let previousRaw: string | null | undefined;
let previousLegacy: string | null | undefined;
let memoryOnly = false;

function readObject(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function parseObject(raw: string | null) {
  try { return readObject(raw === null ? null : JSON.parse(raw)); } catch { return {}; }
}

function nonnegative(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

const medalRank = { bronze: 1, silver: 2, gold: 3 };

function mergeResults(previous: DoorResult | undefined, current: DoorResult): DoorResult {
  if (!previous) return current;
  return {
    stars: Math.max(previous.stars, current.stars),
    bestSeconds: Math.min(previous.bestSeconds, current.bestSeconds),
    hints: Math.min(previous.hints, current.hints),
    attempts: Math.min(previous.attempts, current.attempts),
    medal: medalRank[current.medal] > medalRank[previous.medal] ? current.medal : previous.medal,
  };
}

function decodeProgress(raw: string | null, legacy: string | null): ProgressState {
  const saved = parseObject(raw);
  const recognized = saved.schemaVersion === 1 || saved.schemaVersion === 2;
  const completed = new Set<string>();
  if (recognized && Array.isArray(saved.completedDoorIds)) {
    for (const id of saved.completedDoorIds) {
      if (typeof id === 'string' && doorsById.get(progressDoorId(id))?.playable) {
        completed.add(progressDoorId(id));
      }
    }
  }

  const results: DoorResults = {};
  const source = saved.schemaVersion === 2 ? readObject(saved.results) : parseObject(legacy);
  for (const [rawId, value] of Object.entries(source)) {
    const id = progressDoorId(rawId);
    if (!doorsById.get(id)?.playable) continue;
    const result = readObject(value);
    if (!nonnegative(result.stars) || result.stars > 3 || !nonnegative(result.bestSeconds)) continue;
    results[id] = mergeResults(results[id], {
      stars: Math.round(result.stars),
      bestSeconds: Math.round(result.bestSeconds),
      hints: nonnegative(result.hints) ? Math.round(result.hints) : 0,
      attempts: nonnegative(result.attempts) ? Math.max(1, Math.round(result.attempts)) : 1,
      medal: result.medal === 'gold' || result.medal === 'silver' ? result.medal : 'bronze',
    });
    completed.add(id);
  }

  const lastDoorId = saved.schemaVersion === 2 && typeof saved.lastDoorId === 'string'
    && doorsById.get(progressDoorId(saved.lastDoorId))?.playable
    && !completed.has(progressDoorId(saved.lastDoorId))
    ? saved.lastDoorId : null;
  return { schemaVersion: 2, completedDoorIds: [...completed], results, lastDoorId };
}

export function loadProgress() {
  if (typeof window === 'undefined') return emptyProgress;
  if (memoryOnly) return snapshot;
  try {
    const raw = window.localStorage.getItem(KEY);
    const legacy = window.localStorage.getItem(LEGACY_STATS_KEY);
    if (raw !== previousRaw || legacy !== previousLegacy) {
      snapshot = decodeProgress(raw, legacy);
      previousRaw = raw;
      previousLegacy = legacy;
    }
  } catch {
    // Keep the current session usable if the browser blocks storage.
  }
  return snapshot;
}

export function subscribeProgress(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea !== window.localStorage) return;
    if (event.key !== null && event.key !== KEY && event.key !== LEGACY_STATS_KEY) return;
    memoryOnly = false;
    listener();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function saveProgress(progress: ProgressState) {
  snapshot = progress;
  try {
    const raw = JSON.stringify(progress);
    window.localStorage.setItem(KEY, raw);
    previousRaw = raw;
    memoryOnly = false;
  } catch {
    memoryOnly = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function rememberDoor(routeId: string) {
  const id = progressDoorId(routeId);
  if (!doorsById.get(id)?.playable) return;
  const progress = loadProgress();
  if (progress.lastDoorId === routeId || progress.completedDoorIds.includes(id)) return;
  saveProgress({ ...progress, lastDoorId: routeId });
}

export function completeDoor(routeId: string, result: DoorResult) {
  const id = progressDoorId(routeId);
  if (!doorsById.get(id)?.playable) return;
  const progress = loadProgress();
  const completedDoorIds = progress.completedDoorIds.includes(id) ? progress.completedDoorIds : [...progress.completedDoorIds, id];
  saveProgress({
    schemaVersion: 2,
    completedDoorIds,
    results: { ...progress.results, [id]: mergeResults(progress.results[id], result) },
    lastDoorId: progress.lastDoorId && progressDoorId(progress.lastDoorId) !== id ? progress.lastDoorId : null,
  });
}

export function resetProgress() {
  // An empty current save also prevents legacy records from being imported again.
  saveProgress(emptyProgress);
  if (!memoryOnly) {
    try { window.localStorage.removeItem(LEGACY_STATS_KEY); } catch { /* storage unavailable */ }
  }
}

export function getContinueDoor(progress: ProgressState, allowLocked = false) {
  const done = (id: string) => progress.completedDoorIds.includes(progressDoorId(id));
  const lastRoute = progress.lastDoorId;
  if (lastRoute) {
    const lastDoor = doorsById.get(progressDoorId(lastRoute));
    const alias = bostonRoutes.get(lastRoute);
    const prerequisite = alias ? alias.prerequisite : lastDoor?.prerequisiteDoorId;
    if (lastDoor?.playable && !done(lastRoute) && (allowLocked || !prerequisite || done(prerequisite))) {
      return { ...lastDoor, id: lastRoute };
    }
  }
  return campaign.find((door) => door.playable && !done(door.id) && (!door.prerequisiteDoorId || done(door.prerequisiteDoorId)));
}

export interface ProgressState {
  schemaVersion: 1;
  completedDoorIds: string[];
}

const defaultProgress: ProgressState = {
  schemaVersion: 1,
  completedDoorIds: [],
};

export function loadProgress(): ProgressState {
  if (typeof window === 'undefined') return defaultProgress;

  try {
    const saved = window.localStorage.getItem('doorscape-progress');
    if (!saved) return defaultProgress;
    const parsed = JSON.parse(saved) as Partial<ProgressState>;
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.completedDoorIds)) {
      return defaultProgress;
    }
    return { schemaVersion: 1, completedDoorIds: parsed.completedDoorIds.filter((id): id is string => typeof id === 'string') };
  } catch {
    return defaultProgress;
  }
}

/** Fired on window whenever progress is saved in this tab. */
export const PROGRESS_EVENT = 'doorscape-progress-change';

export function saveProgress(progress: ProgressState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem('doorscape-progress', JSON.stringify(progress));
    window.dispatchEvent(new Event(PROGRESS_EVENT));
  } catch {
    // Storage can be full or blocked (private mode). Progress just won't persist.
  }
}

export function markDoorCompleted(doorId: string) {
  const progress = loadProgress();
  if (progress.completedDoorIds.includes(doorId)) return progress;
  const next: ProgressState = { ...progress, completedDoorIds: [...progress.completedDoorIds, doorId] };
  saveProgress(next);
  return next;
}

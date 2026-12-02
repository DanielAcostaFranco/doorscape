'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { loadProgress, PROGRESS_EVENT } from './progressStore';

const NONE: string[] = [];

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(PROGRESS_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(PROGRESS_EVENT, onChange);
  };
}

function readRaw() {
  try {
    return window.localStorage.getItem('doorscape-progress');
  } catch {
    return null;
  }
}

/** Completed door IDs from validated local progress; empty during server rendering. */
export function useCompletedDoorIds() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => (raw ? loadProgress().completedDoorIds : NONE), [raw]);
}

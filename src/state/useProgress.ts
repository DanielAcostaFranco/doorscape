'use client';

import { useSyncExternalStore } from 'react';
import { emptyProgress, loadProgress, subscribeProgress } from './progressStore';

export function useProgress() {
  return useSyncExternalStore(subscribeProgress, loadProgress, () => emptyProgress);
}

export function useCompletedDoorIds() {
  return useProgress().completedDoorIds;
}

'use client';

import { Fragment, type ReactNode } from 'react';
import { confetti, createStore, focusStore, holdMeter, INITIAL_VIEW, shake, useStore, viewStore } from '@/game/rooms/daniel-theme/engine/store';

/** Bumped by the room menu's Restart button; a new value remounts the room from scratch. */
export const roomRun = createStore(0);

export function restartRoom() {
  focusStore.set(null);
  holdMeter.set(null);
  shake.set(0);
  confetti.set(0);
  viewStore.set(INITIAL_VIEW);
  roomRun.set(roomRun.get() + 1);
}

/** Wraps a door so Restart puts every puzzle, item and timer back to the start. */
export function RestartableRoom({ children }: { children: ReactNode }) {
  const run = useStore(roomRun);
  return <Fragment key={run}>{children}</Fragment>;
}

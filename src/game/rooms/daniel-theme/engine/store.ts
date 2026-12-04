'use client';

import { useSyncExternalStore } from 'react';

/** A tiny external store. Values that change every frame (hold charge, shake) live here so React doesn't re-render the whole room. */
export function createStore<T>(initial: T) {
  let value = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set(next: T | ((prev: T) => T)) {
      value = typeof next === 'function' ? (next as (prev: T) => T)(value) : next;
      listeners.forEach((fn) => fn());
    },
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    },
  };
}

export type Store<T> = ReturnType<typeof createStore<T>>;

export function useStore<T>(store: Store<T>) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

/** 0..1 while the player holds the mouse down on something chargeable; null when not holding. */
export const holdMeter = createStore<{ value: number; label: string } | null>(null);

/** Camera shake strength (decays in the camera rig). */
export const shake = createStore(0);

/** Confetti bursts: increments trigger a new burst. */
export const confetti = createStore(0);

/** Where the pointer ray hits, used by the UV light and the magnifier. */
export const pointerAim = createStore<{ x: number; y: number }>({ x: 0, y: 0 });

/** Camera close-up: the camera flies to `point` and looks at it along `normal`, close enough that `size` fills the screen. */
/** `size` is the width and height (meters) that must fit on screen. */
export interface Focus { id: string; point: [number, number, number]; normal: [number, number, number]; size: [number, number] }
export const focusStore = createStore<Focus | null>(null);

/** Art direction for the current room: 'realistic' PBR, or 'storybook' (ink lines, cel shading, flat paint). */
export type ArtStyle = 'realistic' | 'storybook';
export const artStyle = createStore<ArtStyle>('realistic');

/** Where the player looks: which wall (turn), up/down (pitch) and zoom. A store so a multi-room door can turn the player on entry. */
export interface ViewState { turn: number; pitch: number; zoom: number }
export const INITIAL_VIEW: ViewState = { turn: 0, pitch: 0, zoom: 1 };
export const viewStore = createStore<ViewState>(INITIAL_VIEW);

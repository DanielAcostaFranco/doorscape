import type { PuzzleDefinition } from '@/types/game';

import type { Shape } from '@/game/rooms/daniel-theme/types';

export type { Shape };

export interface Jersey {
  id: string;
  name: string;
  number: number;
  shape: Shape | 'hexagon';
  color: string;
}

/** Drawn on the whiteboard (south wall), in the order the lock expects. */
export const lineup: Shape[] = ['triangle', 'star', 'circle'];

const NAMES = ['RIVERA', 'OKAFOR', 'LINDQVIST', 'TANAKA', 'MORENO'];
const COLORS = ['#c8433b', '#2d63c8', '#d39a1f', '#2f8f57', '#7a4a9a'];
const PATCHES: Jersey['shape'][] = ['circle', 'star', 'square', 'triangle', 'hexagon'];

/**
 * A fresh roster every time the room loads, so the code can't be copied from a friend.
 * Hung on the east wall left to right, backs facing the room.
 */
export function makeRoster(random = Math.random): Jersey[] {
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  for (let i = digits.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [digits[i], digits[j]] = [digits[j], digits[i]];
  }
  return PATCHES.map((shape, i) => ({ id: `jersey-${i + 1}`, name: NAMES[i], number: digits[i], shape, color: COLORS[i] }));
}

export function solutionFor(roster: Jersey[]) {
  return lineup.map((shape) => roster.find((j) => j.shape === shape)!.number);
}

export const puzzle: PuzzleDefinition = {
  id: 'daniel-theme-room-01-puzzle',
  type: 'combination',
  instructions: 'The exit is padlocked. Find the three-digit code somewhere in the locker room.',
};

export const hints = [
  'Open the lockers on the west wall. The coach left something in a bag.',
  'The whiteboard shows three shapes. The shapes are patches on the FRONT of the jerseys: examine a jersey (right-click or "Examine up close") and turn it around.',
  'Read the whiteboard left to right and use the number on the back of the jersey with that patch.',
];

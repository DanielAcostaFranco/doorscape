import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Tile = [number, number];

export const START: Tile = [6, 2];
export const END: Tile = [4, 1];
export const SLOTS = 3;

export const pile: { id: string; tile: Tile }[] = [
  { id: 'a', tile: [2, 3] },
  { id: 'b', tile: [5, 3] },
  { id: 'c', tile: [6, 4] },
  { id: 'd', tile: [2, 5] },
  { id: 'e', tile: [5, 1] },
  { id: 'f', tile: [3, 4] },
];

export interface Placed { id: string; tile: Tile }

/** Orients a tile so its left half matches `end` when possible. */
export function orient(tile: Tile, end: number): Tile {
  if (tile[0] === end) return tile;
  if (tile[1] === end) return [tile[1], tile[0]];
  return tile;
}

/** Index of the first link that breaks, or -1 if the whole chain connects start → end. */
export function firstBreak(chain: Placed[]) {
  const tiles = [START, ...chain.map((p) => p.tile), END];
  for (let i = 1; i < tiles.length; i += 1) if (tiles[i - 1][1] !== tiles[i][0]) return i;
  return -1;
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A lever on the floor in front of the door is connected to the lock.' },
  { id: 'east', direction: 'East', name: 'Game shelves', description: 'Shelves of game boxes and a chalk tally of wins.' },
  { id: 'south', direction: 'South', name: 'Instructions', description: 'A framed note about the domino run.' },
  { id: 'west', direction: 'West', name: 'Domino table', description: 'A long table with a domino run that has a gap in the middle.' },
];

export const objects: RoomObject[] = [
  { id: 'run', wallId: 'west', label: 'Domino run', title: 'The domino run', text: 'It starts with [6|2] and ends with [4|1] next to the lever. Three tiles are missing in between. Touching halves must match.' },
  { id: 'note', wallId: 'south', label: 'Framed note', title: 'Framed note', text: '"Fill the gap with exactly three tiles. Every touching pair of halves must show the same number. Then push the first domino."' },
];

export const objective = 'Complete the domino run with three tiles so it can knock the lever and open the exit.';

export const hints = [
  'The run starts with a 2 showing and must end on a 4, right before [4|1].',
  'You need a path 2 → ? → ? → 4 using exactly three tiles. Tiles can be flipped.',
  'Try [2|5] first.',
];

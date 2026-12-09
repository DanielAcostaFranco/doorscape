import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Tile = [number, number];

export const START: Tile = [6, 2];
export const END: Tile = [4, 1];
export const SLOTS = 3;

/** Only one run works: [6|2] [6|3] [0|3] [0|1] [4|1]. */
export const pile: { id: string; tile: Tile }[] = [
  { id: 'a', tile: [0, 3] },
  { id: 'b', tile: [3, 6] },
  { id: 'c', tile: [2, 3] },
  { id: 'd', tile: [1, 0] },
  { id: 'e', tile: [5, 0] },
  { id: 'f', tile: [2, 5] },
];

/** Standing side by side, two tiles connect when their tops match or their bottoms match. */
export const connects = (a: Tile, b: Tile) => a[0] === b[0] || a[1] === b[1];

export interface Placed { id: string; tile: Tile }

/** Turns a tile so it connects with the one standing to its left, when either way up does. */
export function orient(tile: Tile, left: Tile | null): Tile {
  if (!left || connects(left, tile)) return tile;
  const flipped: Tile = [tile[1], tile[0]];
  return connects(left, flipped) ? flipped : tile;
}

/** Index of the first link that breaks, or -1 if the whole chain connects start → end. */
export function firstBreak(chain: Placed[]) {
  const tiles = [START, ...chain.map((p) => p.tile), END];
  for (let i = 1; i < tiles.length; i += 1) if (!connects(tiles[i - 1], tiles[i])) return i;
  return -1;
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A lever on the floor in front of the door is connected to the lock.' },
  { id: 'east', direction: 'East', name: 'Game shelves', description: 'Shelves of game boxes and a chalk tally of wins.' },
  { id: 'south', direction: 'South', name: 'Instructions', description: 'A framed note about the domino run.' },
  { id: 'west', direction: 'West', name: 'Domino table', description: 'A long table with a domino run that has a gap in the middle.' },
];

export const objects: RoomObject[] = [
  { id: 'run', wallId: 'west', label: 'Domino run', title: 'The domino run', text: 'It starts with [6|2] and ends with [4|1] next to the lever. Three tiles are missing in between. Next to each other, the top numbers or the bottom numbers must match.' },
  { id: 'note', wallId: 'south', label: 'Framed note', title: 'Framed note', text: '"Fill the gap with exactly three tiles. Side by side, the tops must match or the bottoms must match. Then push the first domino."' },
];

export const objective = 'Complete the domino run with three tiles so it can knock the lever and open the exit.';

export const hints = [
  'Two standing tiles connect if their tops match or their bottoms match. Tap a tile to flip it.',
  'The last tile must have a 4 on top or a 1 on the bottom to reach [4|1].',
  'From left to right: [6|3], [0|3], [0|1].',
];

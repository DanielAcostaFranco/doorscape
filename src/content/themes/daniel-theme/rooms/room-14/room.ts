import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

/** # wall · . floor · O hole · S start · G goal. The marble slides until it hits a wall. */
export const levels: string[][] = [
  [
    '#########',
    '#S..#...#',
    '#.#...#.#',
    '#...O...#',
    '#.#.#.#.#',
    '#O....#G#',
    '#########',
  ],
  [
    '###########',
    '#S....#...#',
    '#.##O...#.#',
    '#....#.O..#',
    '##.#...#..#',
    '#..O.#...##',
    '#.#....#.G#',
    '#...#O....#',
    '###########',
  ],
];

export type Dir = 'up' | 'down' | 'left' | 'right';
const STEP: Record<Dir, [number, number]> = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };

export function findStart(grid: string[]): [number, number] {
  for (let r = 0; r < grid.length; r += 1) {
    const c = grid[r].indexOf('S');
    if (c >= 0) return [r, c];
  }
  return [1, 1];
}

/** Slides the marble. Returns its new cell and what happened. */
export function slide(grid: string[], [row, col]: [number, number], dir: Dir): { cell: [number, number]; result: 'stop' | 'hole' | 'goal' } {
  const [dr, dc] = STEP[dir];
  let r = row;
  let c = col;
  for (;;) {
    const nr = r + dr;
    const nc = c + dc;
    if (grid[nr][nc] === '#') return { cell: [r, c], result: 'stop' };
    r = nr;
    c = nc;
    if (grid[r][c] === 'O') return { cell: [r, c], result: 'hole' };
    if (grid[r][c] === 'G') return { cell: [r, c], result: 'goal' };
  }
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'Two empty marble cups sit beside the door.' },
  { id: 'east', direction: 'East', name: 'Tilt table', description: 'A wooden maze table on a pivot, with a steel marble.' },
  { id: 'south', direction: 'South', name: 'Toy shelf', description: 'Old wooden toys and a sign about ice.' },
  { id: 'west', direction: 'West', name: 'Window', description: 'A painted winter window.' },
];

export const objects: RoomObject[] = [
  { id: 'maze', wallId: 'east', label: 'Tilt maze', title: 'The tilt maze', text: 'Tilt the table to roll the marble to the flag. The surface is icy: the marble only stops when it hits a wall. Avoid the holes. Two levels.' },
  { id: 'sign', wallId: 'south', label: 'Sign', title: 'Sign', text: '"Ice rink rules: once you start sliding, you only stop at a wall."' },
];

export const objective = 'Guide the marble to the flag on both levels of the tilt maze.';

export const hints = [
  'Use the arrow buttons (or W A S D) to tilt the table. The marble slides until it hits a wall.',
  'Plan backwards: which walls could stop the marble right next to the flag?',
  'Level 1: right, down, right, up, right, down. Level 2: down, right, down, right, down, right, up.',
];

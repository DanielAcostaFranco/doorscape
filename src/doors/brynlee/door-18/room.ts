import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import type { Shape } from '@/game/rooms/daniel-theme/types';

/** The four faces of every block, in the order a turn shows them. Shapes make it readable without color. */
export const FACES: { shape: Shape; symbol: string; name: string; color: string }[] = [
  { shape: 'circle', symbol: '●', name: 'red circle', color: '#c8433b' },
  { shape: 'triangle', symbol: '▲', name: 'green triangle', color: '#2f8f57' },
  { shape: 'square', symbol: '■', name: 'blue square', color: '#2d63c8' },
  { shape: 'star', symbol: '★', name: 'yellow star', color: '#e0b020' },
];

export const TARGET = [3, 0, 2, 1];
export const START = [1, 1, 1, 2];

/** Turning block i moves it one face forward and its neighbours one face back. */
export function turn(state: number[], i: number) {
  return state.map((v, k) => {
    if (k === i) return (v + 1) % 4;
    if (Math.abs(k - i) === 1) return (v + 3) % 4;
    return v;
  });
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A mosaic above the door shows four shapes in a row.' },
  { id: 'east', direction: 'East', name: 'The blocks', description: 'Four spinning blocks on a pedestal, linked by gears underneath.' },
  { id: 'south', direction: 'South', name: 'Engineer’s plaque', description: 'A brass plaque about the gears.' },
  { id: 'west', direction: 'West', name: 'Toy chest', description: 'An old toy chest and a shelf of puzzles.' },
];

export const objects: RoomObject[] = [
  { id: 'blocks', wallId: 'east', label: 'Spinning blocks', title: 'Spinning blocks', text: 'Turn the blocks until their fronts match the mosaic above the exit.' },
  { id: 'mosaic', wallId: 'north', label: 'Mosaic', title: 'Mosaic', text: 'From left to right: ★ yellow star, ● red circle, ■ blue square, ▲ green triangle.' },
  { id: 'plaque', wallId: 'south', label: 'Plaque', title: 'Engineer’s plaque', text: '"The gears are linked. Turning a block forward turns its neighbours one step back. Faces go ● → ▲ → ■ → ★ → ●."' },
];

export const objective = 'Turn the four linked blocks until they match the mosaic above the exit.';

export const hints = [
  'The target is on the mosaic above the door: ★ ● ■ ▲.',
  'Each turn moves one block forward and its neighbours back. Turning one block four times does nothing at all.',
  'Turn block 1 twice, block 3 three times and block 4 twice.',
];

import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

/** 3×3 floodlights. Flipping a switch toggles that light and the ones directly above, below, left and right of it. */
export function press(lights: boolean[], index: number) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  return lights.map((on, i) => {
    const r = Math.floor(i / 3);
    const c = i % 3;
    const hit = (r === row && Math.abs(c - col) <= 1) || (c === col && Math.abs(r - row) <= 1);
    return hit ? !on : on;
  });
}

/** All on, then three switches flipped: the player has to undo them. */
export const START = [0, 4, 8].reduce((lights, i) => press(lights, i), Array.from({ length: 9 }, () => true));

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'The scoreboard above the door reads LIGHTS ON = GAME ON.' },
  { id: 'east', direction: 'East', name: 'Floodlights', description: 'A 3×3 bank of stadium floodlights. Some are off.' },
  { id: 'south', direction: 'South', name: 'Switchboard', description: 'Nine big switches in a 3×3 grid.' },
  { id: 'west', direction: 'West', name: 'Stands', description: 'Empty bleachers waiting for the game.' },
];

export const objects: RoomObject[] = [
  { id: 'switchboard', wallId: 'south', label: 'Switchboard', title: 'Switchboard', text: 'A warning label: "Faulty wiring! Each switch also flips its neighbours (up, down, left, right)."' },
  { id: 'floodlights', wallId: 'east', label: 'Floodlights', title: 'Floodlights', text: 'Each light is wired to the switch in the same spot on the switchboard.' },
];

export const objective = 'Turn on all nine floodlights to start the game and open the exit.';

export const hints = [
  'Each switch flips its own light plus the lights directly above, below, left and right of it.',
  'Flipping the same switch twice undoes it. Order does not matter.',
  'Flip the top-left, center and bottom-right switches.',
];

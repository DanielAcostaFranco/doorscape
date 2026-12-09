import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const G = 9.81;
export const RELEASE_HEIGHT = 2.0;
export const RIM_HEIGHT = 3.05;
/** How far from the rim center the ball can drop and still go in. */
export const TOLERANCE = 0.18;

/** The hoop moves after every shot. */
export const HOOP_DISTANCES = [4.5, 6.5, 5.5];
export const STREAK = 3;

/** The coach's cheat sheet: power needed at 55° for each distance. */
export const CHEAT_SHEET: [number, number][] = [[4, 7.2], [5, 7.8], [6, 8.5], [7, 9.0]];
export const COACH_NOTES = [
  'SHOT ANGLE: 55°',
  ...[0, 2].map((i) => CHEAT_SHEET.slice(i, i + 2).map(([distance, power]) => `${distance} m: ${power.toFixed(1)}`).join('     ')),
  'Between distances? Average',
  'the two powers exactly.',
  'Check each new distance.',
].join('\n');

/** Horizontal distance where the ball comes down through rim height, or null if it never gets that high. */
export function landing(angleDeg: number, power: number) {
  const a = (angleDeg * Math.PI) / 180;
  const vx = power * Math.cos(a);
  const vy = power * Math.sin(a);
  const disc = vy * vy - 2 * G * (RIM_HEIGHT - RELEASE_HEIGHT);
  if (disc < 0) return null;
  const t = (vy + Math.sqrt(disc)) / G;
  return vx * t;
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'Three lights over the door: one per basket in a row.' },
  { id: 'east', direction: 'East', name: 'Moving hoop', description: 'A hoop on a rail. It slides to a new spot after every shot.' },
  { id: 'south', direction: 'South', name: "Coach's notes", description: 'A clipboard with the shot angle and power for each distance.' },
  { id: 'west', direction: 'West', name: 'Ball rack', description: 'A rack of basketballs.' },
];

export const objects: RoomObject[] = [
  { id: 'hoop', wallId: 'east', label: 'Hoop', title: 'Moving hoop', text: 'Read the distance, then set the angle and power using the coach’s notes. Three baskets in a row.' },
  { id: 'sheet', wallId: 'south', label: "Coach's notes", title: "Coach's notes", text: COACH_NOTES },
];

export const objective = 'Use the coach’s notes to set your shots, make three baskets in a row, then unlock the exit.';

export const hints = [
  'Inspect the coach’s notes on the south wall. They are saved in your journal. Click the ball or inspect the hoop to set up a shot.',
  'Use the angle written in the notes and read the distance displayed above the hoop. Set angle and power yourself; dragging to the rim will not choose them.',
  'Each target distance is halfway between two rows in the notes. Average those two powers, keeping both decimal places. Recalculate after each basket.',
  'After the third basket a key drops under the hoop. Pick it up, select it, and click the padlock on the exit door.',
];

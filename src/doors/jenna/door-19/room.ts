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
  { id: 'south', direction: 'South', name: "Coach's cheat sheet", description: 'A clipboard with shooting numbers.' },
  { id: 'west', direction: 'West', name: 'Ball rack', description: 'A rack of basketballs.' },
];

export const objects: RoomObject[] = [
  { id: 'hoop', wallId: 'east', label: 'Hoop', title: 'Moving hoop', text: 'Set your angle and power, then shoot. Three baskets in a row, and the hoop moves every time.' },
  { id: 'sheet', wallId: 'south', label: 'Cheat sheet', title: "Coach's cheat sheet", text: 'At 55°: 4 m → power 7.2, 5 m → 7.8, 6 m → 8.5, 7 m → 9.0. "Between two distances? Go halfway between the powers."' },
];

export const objective = 'Make three baskets in a row while the hoop keeps moving.';

export const hints = [
  "Use the coach's cheat sheet on the south wall and keep the angle at 55°.",
  'The hoop distance is shown above the controls. For in-between distances, take the power halfway between the two rows.',
  '4.5 m → 7.5, 6.5 m → 8.75 (8.7 or 8.8), 5.5 m → 8.15 (8.1 or 8.2).',
];

import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Punch = 1 | 2 | 3 | 4;
export const PUNCH_NAME: Record<Punch, string> = { 1: 'Jab', 2: 'Cross', 3: 'Hook', 4: 'Uppercut' };

/** Written on the whiteboard as "1-1-2 / 3-2 / 4-3-2". */
export const COMBO: Punch[] = [1, 1, 2, 3, 2, 4, 3, 2];

/** Button order on the heavy bag, shuffled on purpose. */
export const BUTTON_ORDER: Punch[] = [3, 1, 4, 2];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A bell hangs over the door. It rings when the round is won.' },
  { id: 'east', direction: 'East', name: 'Heavy bag', description: 'A big leather heavy bag with a sensor strip.' },
  { id: 'south', direction: 'South', name: "Coach's whiteboard", description: 'The combo of the day, written in boxing numbers.' },
  { id: 'west', direction: 'West', name: 'The ring', description: 'Ropes, a corner stool, and a poster on the post.' },
];

export const objects: RoomObject[] = [
  { id: 'bag', wallId: 'east', label: 'Heavy bag', title: 'Heavy bag', text: 'Throw the combo of the day without a mistake. Eight punches.' },
  { id: 'whiteboard', wallId: 'south', label: 'Whiteboard', title: 'Combo of the day', text: '"1-1-2 / 3-2 / 4-3-2". The slashes are just breaths.' },
  { id: 'poster', wallId: 'west', label: 'Ring poster', title: 'Boxing numbers', text: '"Every punch has a number: 1 Jab, 2 Cross, 3 Hook, 4 Uppercut."' },
];

export const objective = "Throw the coach's eight-punch combo on the heavy bag.";

export const hints = [
  'The combo is on the whiteboard, but it is written in numbers.',
  'The poster in the ring corner tells you which punch each number is.',
  'Jab, Jab, Cross, Hook, Cross, Uppercut, Hook, Cross.',
];

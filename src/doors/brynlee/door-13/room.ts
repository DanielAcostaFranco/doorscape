import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Side = 'L' | 'C' | 'R';
export const SIDE_NAME: Record<Side, string> = { L: 'Left', C: 'Center', R: 'Right' };
export const KICKS = 5;

/** The keeper's habit, from HIS point of view. */
export const PATTERN: Side[] = ['L', 'C', 'R', 'R'];
/** What the scouting report shows (9 dives). */
export const REPORT = Array.from({ length: 9 }, (_, i) => PATTERN[i % PATTERN.length]);

const mirror: Record<Side, Side> = { L: 'R', C: 'C', R: 'L' };

/** Where the keeper dives on kick k (0-based), seen from the shooter. */
export function diveFor(kick: number): Side {
  return mirror[PATTERN[(REPORT.length + kick) % PATTERN.length]];
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'Five lights above the door, one for each goal.' },
  { id: 'east', direction: 'East', name: 'The goal', description: 'A full-size goal and a very confident goalkeeper.' },
  { id: 'south', direction: 'South', name: 'Stands', description: 'A banner from the fans.' },
  { id: 'west', direction: 'West', name: 'Scouting desk', description: "The coach's scouting notes on the opposing keeper." },
];

export const objects: RoomObject[] = [
  { id: 'spot', wallId: 'east', label: 'Penalty spot', title: 'Penalty shootout', text: 'Score five in a row. The keeper resets if he saves one.' },
  { id: 'report', wallId: 'west', label: 'Scouting report', title: 'Scouting report', text: 'Keeper dives, last match: L C R R L C R R L. Note: written from the keeper\'s point of view (his left, his right). "He never breaks his pattern."' },
  { id: 'keeper', wallId: 'east', label: 'Goalkeeper', title: 'The goalkeeper', text: '"Nobody beats me five times in a row," he says, bouncing on his toes.' },
];

export const objective = 'Score five penalties in a row to open the exit.';

export const hints = [
  'Read the scouting report on the west wall. The keeper repeats a pattern.',
  'The pattern is L C R R, and the report stops after an L, so his next dives are C, R, R, L, C.',
  'His left is your right, so from your side he dives Center, Left, Left, Right, Center. Shooting Right, Center, Center, Left, Left beats him.',
];

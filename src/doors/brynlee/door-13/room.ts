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

/** The keeper's next five dives, already converted to the shooter's viewpoint. */
export const KEEPER_NEXT: Side[] = Array.from({ length: KICKS }, (_, kick) => diveFor(kick));

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'Five lights above the door, one for each goal.' },
  { id: 'east', direction: 'East', name: 'The goal', description: 'A full-size goal and a very confident goalkeeper.' },
  { id: 'south', direction: 'South', name: 'Stands', description: 'A banner from the fans.' },
  { id: 'west', direction: 'West', name: 'Scouting desk', description: "The coach's scouting notes on the opposing keeper." },
];

export const objects: RoomObject[] = [
  { id: 'spot', wallId: 'east', label: 'Penalty spot', title: 'Penalty shootout', text: 'Score five in a row. The keeper resets if he saves one.' },
  { id: 'report', wallId: 'west', label: 'Scouting report', title: 'Scouting report', text: 'From your view, the keeper\'s next five moves are Center, Left, Left, Right, Center. Shoot the opposite side each time.' },
  { id: 'keeper', wallId: 'east', label: 'Goalkeeper', title: 'The goalkeeper', text: '"Nobody beats me five times in a row," he says, bouncing on his toes.' },
];

export const objective = 'Score five penalties in a row to open the exit.';

export const hints = [
  'Read the scouting report: it lists the keeper\'s next five moves from your view.',
  'The keeper moves Center, Left, Left, Right, Center.',
  'Shoot the opposite side each time.',
];

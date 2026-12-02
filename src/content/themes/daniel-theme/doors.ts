import type { DoorDefinition } from '@/types/game';

export type DoorKind = 'sports' | 'games';

export interface DanielDoor extends DoorDefinition {
  kind: DoorKind;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** False until the room has been built. */
  playable: boolean;
}

const plan: Array<[name: string, kind: DoorKind, difficulty: DanielDoor['difficulty']]> = [
  ['The Locker Room', 'sports', 1],
  ['Giant Simon', 'games', 1],
  ['The Trophy Room', 'sports', 1],
  ['The Arcade', 'games', 2],
  ['The Weight Room', 'sports', 2],
  ['Roll the Dice', 'games', 2],
  ['The Tactics Board', 'sports', 2],
  ['Retro Console', 'games', 3],
  ['The Referee', 'sports', 3],
  ['Domino Chain', 'games', 3],
  ['Stadium Lights', 'sports', 3],
  ['Poker Face', 'games', 3],
  ['Penalty Shootout', 'sports', 4],
  ['The Tilt Maze', 'games', 4],
  ['The Boxing Ring', 'sports', 4],
  ['Checkmate', 'games', 4],
  ['Jersey Numbers', 'sports', 5],
  ['The Color Cube', 'games', 5],
  ['Moving Hoop', 'sports', 5],
  ['The Grand Arena', 'games', 5],
];

/** Doors shipped so far. The other 19 are in progress on daniel/sports-games. */
const PLAYABLE = new Set([1]);

export function danielDoorId(number: number) {
  return `daniel-${String(number).padStart(2, '0')}`;
}

export const danielDoors: DanielDoor[] = plan.map(([name, kind, difficulty], index) => {
  const number = index + 1;
  const room = `daniel-theme-room-${String(number).padStart(2, '0')}`;
  return {
    id: danielDoorId(number),
    themeId: 'daniel-theme',
    number,
    name,
    roomId: room,
    puzzleId: `${room}-puzzle`,
    prerequisiteDoorId: number > 1 ? danielDoorId(number - 1) : undefined,
    kind,
    difficulty,
    playable: PLAYABLE.has(number),
  };
});

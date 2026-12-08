import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

/**
 * Door 21 · The Midnight Fair, the final door.
 * The fair is closed for the night and the exit gate takes four golden tickets.
 * Every ticket comes from playing a fair game, and each game hands you what the next one needs:
 *
 *   Midway        shake the popcorn cart           → coin
 *   Balloon booth coin in the slot → darts; pop the balloons in the colours of the kid's drawing → mallet
 *   Midway        mallet on the strongman, ring the bell → ticket 1 + hook; the bell lights three symbols
 *   Duck pond     hook the ducks with those symbols → ticket 2 + corks
 *   Gallery       load the cork gun, hit only the gold stars → ticket 3 + softball
 *   Balloon booth softball at the milk bottles, just the right strength → ticket 4
 *   Midway        four tickets in the turnstile    → the gate opens
 */

export const finalDoor: DanielDoor = {
  id: 'daniel-21',
  themeId: 'daniel-theme',
  number: 21,
  name: 'The Midnight Fair',
  roomId: 'daniel-theme-room-21',
  puzzleId: 'daniel-theme-room-21-puzzle',
  prerequisiteDoorId: 'daniel-20',
  kind: 'games',
  difficulty: 5,
  playable: true,
};

export type FairArea = 'midway' | 'balloons' | 'ducks' | 'gallery';

export const COLORS = {
  red: '#e5484d',
  yellow: '#f2d23a',
  blue: '#2d8fd8',
  green: '#3fae5a',
  purple: '#9a4ac8',
} as const;
export type BalloonColor = keyof typeof COLORS;

/** Balloons on the board, left to right, top to bottom (4 × 3). */
export const BALLOONS: BalloonColor[] = ['blue', 'green', 'red', 'yellow', 'purple', 'red', 'blue', 'yellow', 'green', 'purple', 'yellow', 'red'];
/** The kid's drawing on the ticket booth: three balloons, left to right. */
export const BALLOON_ORDER: BalloonColor[] = ['red', 'yellow', 'blue'];

export const SHAPES = {
  star: '★',
  heart: '♥',
  moon: '☾',
  circle: '●',
  square: '■',
  triangle: '▲',
  diamond: '◆',
  cross: '✚',
} as const;
export type Shape = keyof typeof SHAPES;
/** Ducks in the pond, in their order around the ring. The shape is painted under each duck. */
export const DUCKS: Shape[] = ['circle', 'heart', 'square', 'moon', 'triangle', 'star', 'diamond', 'cross'];
/** The strongman's light board shows these after the bell rings, in this order. */
export const DUCK_ORDER: Shape[] = ['heart', 'star', 'moon'];

/** Shooting gallery: eight targets ride the rail; these ones are gold stars. */
export const GALLERY_TARGETS = 8;
export const GOLD_TARGETS = [1, 4, 6];

/** Shakes of the popcorn cart before the coin drops. */
export const SHAKES_TO_DROP = 3;
/** Strongman: hits of the Space key (or clicks on the pad) needed within the time to ring the bell. */
export const MASH_TAPS = 18;
export const MASH_MS = 3000;

export const TICKETS = ['ticket-1', 'ticket-2', 'ticket-3', 'ticket-4'] as const;

export const fairHints = [
  'Something on the midway rattles when you shake it. The balloon booth takes coins.',
  'A kid drew three balloons on the ticket booth: pop them in that order. Aim, then hold to throw: too soft and the dart drops, too hard and it flies high.',
  'The strongman wants speed: click the pad and hammer Space. When the bell rings, the light board shows three symbols: fish out the ducks that carry them, in that order.',
  'At the gallery only gold stars count; corks take a moment, so aim ahead of the target. For the bottles, a firm throw low in the middle brings the whole pyramid down.',
]

export const fairObjective = 'The fair is closed for the night. Win four golden tickets and feed them to the gate.';

export const ARRIVE_FACING: Record<FairArea, number> = { midway: 0, balloons: 0, ducks: 0, gallery: 0 };

const wallsFor = (prefix: string, names: [string, string, string, string]): RoomWall[] =>
  (['North', 'East', 'South', 'West'] as const).map((direction, i) => ({ id: `${prefix}-${direction[0].toLowerCase()}`, direction, name: names[i], description: '' }));

export const areaInfo: Record<FairArea, { name: string; walls: RoomWall[]; objects: RoomObject[] }> = {
  midway: {
    name: 'The Midway',
    walls: wallsFor('mid', ['Exit gate', 'Balloon booth', 'Duck pond', 'Shooting gallery']),
    objects: [
      { id: 'turnstile', wallId: 'mid-n', label: 'Ticket turnstile', title: 'Ticket turnstile', text: '' },
      { id: 'strongman', wallId: 'mid-n', label: 'Strongman', title: 'Strongman', text: '' },
      { id: 'ticket-booth', wallId: 'mid-n', label: 'Ticket booth', title: 'Ticket booth', text: '' },
      { id: 'popcorn-cart', wallId: 'mid-e', label: 'Popcorn cart', title: 'Popcorn cart', text: '' },
      { id: 'to-balloons', wallId: 'mid-e', label: 'Balloon booth', title: 'Balloon booth', text: '' },
      { id: 'to-ducks', wallId: 'mid-s', label: 'Duck pond', title: 'Duck pond', text: '' },
      { id: 'to-gallery', wallId: 'mid-w', label: 'Shooting gallery', title: 'Shooting gallery', text: '' },
      { id: 'fortune-machine', wallId: 'mid-w', label: 'Fortune machine', title: 'Fortune machine', text: '' },
    ],
  },
  balloons: {
    name: 'Balloon booth',
    walls: wallsFor('bal', ['Balloon darts', 'Milk bottles', 'Back to the midway', 'Prizes']),
    objects: [
      { id: 'coin-slot', wallId: 'bal-n', label: 'Coin slot', title: 'Coin slot', text: '' },
      ...BALLOONS.map((c, i) => ({ id: `balloon-${i}`, wallId: 'bal-n', label: `${c} balloon`, title: `${c} balloon`, text: '' })),
      { id: 'bottles', wallId: 'bal-e', label: 'Milk bottles', title: 'Milk bottles', text: '' },
      { id: 'back-balloons', wallId: 'bal-s', label: 'Back to the midway', title: 'Back to the midway', text: '' },
    ],
  },
  ducks: {
    name: 'Duck pond',
    walls: wallsFor('duk', ['Duck pond', 'Prizes', 'Back to the midway', 'Lucky wheel']),
    objects: [
      ...DUCKS.map((_, i) => ({ id: `duck-${i}`, wallId: 'duk-n', label: `Duck ${i + 1}`, title: `Duck ${i + 1}`, text: '' })),
      { id: 'back-ducks', wallId: 'duk-s', label: 'Back to the midway', title: 'Back to the midway', text: '' },
    ],
  },
  gallery: {
    name: 'Shooting gallery',
    walls: wallsFor('gal', ['Targets', 'Prizes', 'Back to the midway', 'Scores']),
    objects: [
      { id: 'cork-gun', wallId: 'gal-n', label: 'Cork gun', title: 'Cork gun', text: '' },
      ...Array.from({ length: GALLERY_TARGETS }, (_, i) => ({ id: `target-${i}`, wallId: 'gal-n', label: `Target ${i + 1}`, title: `Target ${i + 1}`, text: '' })),
      { id: 'back-gallery', wallId: 'gal-s', label: 'Back to the midway', title: 'Back to the midway', text: '' },
    ],
  },
};

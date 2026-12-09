import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door = {
  id: 'boston-06',
  themeId: 'boston',
  number: 6,
  name: 'The Last Séance',
  roomId: 'boston-room-06',
  puzzleId: 'boston-room-06-puzzle',
  prerequisiteDoorId: 'boston-05',
  kind: 'mystery',
  difficulty: 3,
  playable: true,
} satisfies DanielDoor;

// The main door list still uses the original route and completion ID.
export const legacyDoor = { ...door, id: 'daniel-06' };

export const symbols = ['Crow', 'Key', 'Eye', 'Bell'] as const;
export type Symbol = typeof symbols[number];
export const spirits = [
  { name: 'Ada', symbol: 'Crow', memory: 'Ada always turned to the window before anyone knocked.' },
  { name: 'Hugo', symbol: 'Key', memory: 'Hugo returned every borrowed thing except the key to his own room.' },
  { name: 'Iris', symbol: 'Eye', memory: 'Iris asked us to leave the mirror uncovered.' },
  { name: 'Silas', symbol: 'Bell', memory: 'Silas stayed after the other guests and rang for Lenora twice.' },
] as const satisfies readonly { name: string; symbol: Symbol; memory: string }[];
type Spirit = typeof spirits[number];

export const keepsakes = {
  figurine: { id: 'figurine', label: 'Crow carving', icon: '🐦‍⬛' },
  key: { id: 'key', label: 'Brass key', icon: '🗝️' },
  eye: { id: 'eye', label: 'Glass eye', icon: '👁️' },
  bell: { id: 'bell', label: 'Silver handbell', icon: '🔔' },
} as const;
export type Keepsake = keyof typeof keepsakes;
export const keepsakeIds = ['figurine', 'key', 'eye', 'bell'] as const satisfies readonly Keepsake[];
export const stations = ['I', 'II', 'III', 'IV'] as const;

function shuffle<T>(values: readonly T[], random: () => number) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface Seance {
  guestOrder: Spirit[];
  reflections: { item: Keepsake; symbol: Symbol }[];
}

export function makeSeance(random = Math.random): Seance {
  const marks = shuffle(symbols, random);
  return {
    guestOrder: shuffle(spirits, random),
    reflections: keepsakeIds.map((item, i) => ({ item, symbol: marks[i] })),
  };
}

export function matchesSeance(seance: Seance, placements: readonly (Keepsake | null)[]) {
  return placements.length === stations.length && seance.guestOrder.every(
    (guest, index) => seance.reflections.some(({ symbol, item }) => symbol === guest.symbol && item === placements[index]),
  );
}

export const drawerId = (item: Keepsake) => `drawer-${item}`;
export const keepsakeId = (item: Keepsake) => `keepsake-${item}`;
export const photoId = (guest: Spirit) => `photo-${guest.name.toLowerCase()}`;
export const stationId = (index: number) => `stand-${index + 1}`;

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The sealed door', description: 'Four brass windows in the door respond to the ritual table.' },
  { id: 'east', direction: 'East', name: 'Lenora’s cabinet', description: 'Four small drawers and a black mirror stand beside an open journal.' },
  { id: 'south', direction: 'South', name: 'The séance table', description: 'Four numbered brass stands face the guests’ photographs.' },
  { id: 'west', direction: 'West', name: 'Lenora’s writing desk', description: 'Two half-written accounts sit beneath a torn curtain.' },
];

export const objects: RoomObject[] = [
  { id: 'seal', wallId: 'north', label: 'Ritual seal', title: 'Ritual seal', text: 'Four brass windows are linked to the séance table.' },
  { id: 'lenora', wallId: 'north', label: 'Lenora’s portrait', title: 'Lenora Vale', text: 'Their hostess. The portrait was warm to the touch when the other guests vanished.' },
  { id: 'mirror', wallId: 'east', label: 'Black mirror', title: 'The black mirror', text: 'The glass reveals which mark belongs to each keepsake.' },
  { id: 'journal', wallId: 'east', label: 'Séance journal', title: 'Lenora’s séance journal', text: 'Lenora numbered the names in the order she called them.' },
  ...keepsakeIds.flatMap((item, index): RoomObject[] => [
    { id: drawerId(item), wallId: 'east', label: `Drawer ${stations[index]}`, title: `Drawer ${stations[index]}`, text: 'One of Lenora’s keepsake drawers.' },
    { id: keepsakeId(item), wallId: 'east', label: keepsakes[item].label, title: keepsakes[item].label, text: 'A keepsake from the final sitting.' },
  ]),
  ...spirits.map((guest) => ({ id: photoId(guest), wallId: 'south', label: `${guest.name}’s photograph`, title: guest.name, text: guest.memory })),
  ...stations.map((station, index) => ({ id: stationId(index), wallId: 'south', label: `Ritual stand ${station}`, title: `Ritual stand ${station}`, text: 'A brass stand for one keepsake.' })),
  { id: 'witness-bell', wallId: 'south', label: 'Witness bell', title: 'Witness bell', text: 'Ring after all four stands are filled.' },
  { id: 'phonograph', wallId: 'south', label: 'Phonograph', title: 'Wax cylinder transcript', text: 'Lenora: “Please wait outside.” A chair scrapes as the door opens. Another voice answers in her exact tone: “You may all come in now.”' },
  { id: 'desk-notes', wallId: 'west', label: 'Writing desk notes', title: 'Two hands', text: 'In ink: “Follow my numbered journal. Match the photographs to the mirror.” Across it, in a shakier hand: “I never wrote a journal.”' },
];

export const objective = 'Restore Lenora’s final sitting and ring the witness bell to open the door.';
export const hints = [
  'Start at the east cabinet. Collect the four keepsakes and read the numbered names in Lenora’s journal.',
  'Each photograph shows a guest’s mark. Look into the black mirror to find the keepsake with that same mark.',
  'Place the keepsakes on stands I to IV in the journal’s guest order, then ring the witness bell at the center of the table.',
];

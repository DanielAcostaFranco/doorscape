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

export const symbols = ['Leo', 'Cancer', 'Gemini', 'Virgo'] as const;
export type Symbol = typeof symbols[number];
export const spirits = [
  { name: 'Ada', symbol: 'Leo', memory: 'Ada turned toward the hall before the knock. “I saw someone’s shadow under the door,” she told me.' },
  { name: 'Hugo', symbol: 'Cancer', memory: 'Hugo asked me to call each guest by name. A voice in the hall began practicing his name in my voice.' },
  { name: 'Iris', symbol: 'Gemini', memory: 'Iris asked me to leave the black mirror uncovered. When she bowed her head, her reflection kept looking at me.' },
  { name: 'Silas', symbol: 'Virgo', memory: 'Silas said he heard the witness bell ring from the hall. I could still see it sitting untouched on our table.' },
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
  const signs = shuffle(symbols, random);
  return {
    guestOrder: shuffle(spirits, random),
    reflections: keepsakeIds.map((item, i) => ({ item, symbol: signs[i] })),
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
  { id: 'west', direction: 'West', name: 'Lenora’s writing desk', description: 'A signed note rests on the writing desk beneath a torn curtain.' },
];

export const objects: RoomObject[] = [
  { id: 'seal', wallId: 'north', label: 'Ritual seal', title: 'Ritual seal', text: 'Four brass windows are linked to the séance table.' },
  { id: 'lenora', wallId: 'north', label: 'Lenora’s portrait', title: 'Lenora Vale', text: 'Their hostess. The portrait was warm to the touch when the other guests vanished.' },
  { id: 'mirror', wallId: 'east', label: 'Black mirror', title: 'The black mirror', text: 'Each keepsake casts a reflection with one zodiac sign.' },
  { id: 'journal', wallId: 'east', label: 'Séance journal', title: 'Lenora’s séance journal', text: 'Lenora numbered the names in the order she called them.' },
  ...keepsakeIds.flatMap((item, index): RoomObject[] => [
    { id: drawerId(item), wallId: 'east', label: `Drawer ${stations[index]}`, title: `Drawer ${stations[index]}`, text: 'One of Lenora’s keepsake drawers.' },
    { id: keepsakeId(item), wallId: 'east', label: keepsakes[item].label, title: keepsakes[item].label, text: 'A keepsake from the final sitting.' },
  ]),
  ...spirits.map((guest) => ({ id: photoId(guest), wallId: 'south', label: `${guest.name}’s photograph`, title: guest.name, text: guest.memory })),
  ...stations.map((station, index) => ({ id: stationId(index), wallId: 'south', label: `Ritual stand ${station}`, title: `Ritual stand ${station}`, text: 'A brass stand for one keepsake.' })),
  { id: 'witness-bell', wallId: 'south', label: 'Witness bell', title: 'Witness bell', text: 'Ring after all four stands are filled.' },
  { id: 'phonograph', wallId: 'south', label: 'Phonograph', title: 'Wax cylinder transcript', text: 'Lenora: “Please wait outside.” A chair scrapes as the door opens. Another voice answers in her exact tone: “You may all come in now.”' },
  { id: 'desk-notes', wallId: 'west', label: 'Lenora’s desk note', title: 'The voice in the hall', text: 'When the voice in the hall called them in, I hadn’t opened the door.\n\nMy Journal on the east table records the order I called them. I stamped their photographs with the signs I saw in the mirror.' },
];

export const objective = 'Restore Lenora’s final sitting and ring the witness bell to open the door.';
export const hints = [
  'Start at the east cabinet. Collect the four keepsakes and read the numbered names in Lenora’s journal.',
  'Read the zodiac sign on a guest’s photograph. Find that same sign in the black mirror and pick the keepsake listed beside it.',
  'Place the keepsakes on stands I to IV in the journal’s guest order, then ring the witness bell at the center of the table.',
];

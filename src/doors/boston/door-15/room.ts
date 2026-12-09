import { danielDoors, type DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door: DanielDoor = {
  id: 'boston-15',
  themeId: 'boston',
  number: 15,
  name: 'The Hidden Archive',
  roomId: 'boston-room-15',
  puzzleId: 'boston-room-15-puzzle',
  prerequisiteDoorId: 'boston-06',
  kind: 'mystery',
  difficulty: 5,
  playable: true,
};

export const legacyDoor: DanielDoor = {
  ...danielDoors[14],
  name: door.name,
  difficulty: door.difficulty,
};

export const files = [
  { id: 'eye', name: 'Eye', control: 'Witness', settings: ['1', '2', '3', '4'], color: '#919a91' },
  { id: 'thorn', name: 'Thorn', control: 'Intake', settings: ['Hold', 'Pass'], color: '#ad846d' },
  { id: 'bell', name: 'Bell', control: 'Return', settings: ['Hold', 'Pass'], color: '#a69a74' },
  { id: 'key', name: 'Key', control: 'Index', settings: ['1', '2', '3', '4'], color: '#9b889c' },
] as const;

export type File = (typeof files)[number];
export type FileId = File['id'];
export type Side = 'Left' | 'Right';
export const sides: Side[] = ['Left', 'Right'];
export const stages = ['I', 'II', 'III', 'IV'];
export const otherSide = (side: Side): Side => side === 'Left' ? 'Right' : 'Left';

type Copy = { stage: number; setting: string; smudged: boolean };
type Entry = { destination: Side; copies: Record<Side, Copy> };
export type Archive = Record<FileId, Entry>;
export type Latch = { id: FileId; setting: string };
export type Cylinder = { id: FileId; side: Side };

function shuffle<T>(source: readonly T[], random: () => number) {
  const list = [...source];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function makeArchive(random = Math.random): Archive {
  const order = shuffle(files, random);
  const initialPositions = shuffle(sides.flatMap((side) => [side, side]), random);
  const erasure = order[Math.floor(random() * order.length)].id;
  const decoyShift = 1 + Math.floor(random() * (files.length - 1));
  function makeEntry(file: File): Entry {
    const destination = otherSide(initialPositions[files.indexOf(file)]);
    const stage = order.indexOf(file);
    const [actual, decoy] = shuffle<string>(file.settings, random);
    const original = { stage, setting: actual, smudged: erasure === file.id };
    const duplicate = { stage: (stage + decoyShift) % files.length, setting: decoy, smudged: false };
    return {
      destination,
      copies: destination === 'Left' ? { Left: original, Right: duplicate } : { Left: duplicate, Right: original },
    };
  }
  return { eye: makeEntry(files[0]), thorn: makeEntry(files[1]), bell: makeEntry(files[2]), key: makeEntry(files[3]) };
}

export function matchesArchive(archive: Archive, latched: Latch[]) {
  return latched.length === files.length && latched.every(({ id, setting }, index) => {
    const { stage, setting: recorded } = archive[id].copies[archive[id].destination];
    return stage === index && recorded === setting;
  });
}

export const fileId = (file: File) => `folio-${file.id}`;

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The archive seal', description: 'A steel door stands beside a four-channel release.' },
  { id: 'east', direction: 'East', name: 'The moving shelves', description: 'Four labeled boxes sit beside fixed Left and Right shelf stamps.' },
  { id: 'south', direction: 'South', name: 'Wren’s desk', description: 'An archivist left two notes and a cylinder phonograph.' },
  { id: 'west', direction: 'West', name: 'The duplicate records', description: 'Paired records and a wiring chart cover the basement wall.' },
];

export const objects: RoomObject[] = [
  { id: 'seal', wallId: 'north', label: 'Archive seal', title: 'Archive seal', text: '' },
  { id: 'shelves', wallId: 'east', label: 'Moving shelves', title: 'The shelf tally', text: '' },
  { id: 'memo', wallId: 'south', label: 'First-sighting memo', title: 'Society filing memo', text: 'Copy the first position into the permanent register. Ignore any movement after inspection. If the notes disagree, burn the one in your own hand.' },
  { id: 'margin', wallId: 'south', label: 'Wren’s penciled note', title: 'In Wren’s hand', text: 'They put that memo back every night. I wrote the release test precisely so the copy wearing my face could never pass it. The first shelf is the lie. Mark where each box sits, then turn away. Trust the shelf it moves TO. The west folios have a copy for each shelf, and a cylinder for each copy.' },
  { id: 'phonograph', wallId: 'south', label: 'Cylinder phonograph', title: 'Cylinder phonograph', text: '' },
  { id: 'wiring', wallId: 'west', label: 'Society wiring chart', title: 'Society wiring chart', text: '' },
  ...files.map((file): RoomObject => ({
    id: fileId(file), wallId: 'west', label: `${file.name} folios`, title: `${file.name} folios`, text: '',
  })),
];

export const objective = 'Pass Elias Wren’s test and release the basement seal.';
export const hints = [
  'Read both notes on Wren’s desk. Visit the east shelves, face a different wall, then return. The fixed Left and Right stamps have stayed where they were.',
  'Match each box’s second shelf position to the copy of its west-wall folio. If a setting is smudged, queue the cylinder for that same copy and play it at Wren’s desk.',
  'The wiring chart maps folio names to controls. Latch the four authentic settings in the order stamped I through IV, then test the archive seal.',
];

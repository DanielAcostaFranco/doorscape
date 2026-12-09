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
  { id: 'eye', name: 'Eye', record: 'Watchroom log', control: 'Witness', settings: ['1', '2', '3', '4'], color: '#919a91' },
  { id: 'thorn', name: 'Thorn', record: 'Intake register', control: 'Intake', settings: ['Hold', 'Pass'], color: '#ad846d' },
  { id: 'bell', name: 'Bell', record: 'Returns ledger', control: 'Return', settings: ['Hold', 'Pass'], color: '#a69a74' },
  { id: 'key', name: 'Key', record: 'Restricted index', control: 'Index', settings: ['1', '2', '3', '4'], color: '#9b889c' },
] as const;

export type File = (typeof files)[number];
export type FileId = File['id'];
export type Side = 'Left' | 'Right';
export const sides: Side[] = ['Left', 'Right'];
export const otherSide = (side: Side): Side => side === 'Left' ? 'Right' : 'Left';

type Copy = { setting: string; smudged: boolean };
type Entry = { destination: Side; copies: Record<Side, Copy> };
export type Archive = Record<FileId, Entry>;
export type SealSettings = Partial<Record<FileId, string>>;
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
  const initialPositions = shuffle(sides.flatMap((side) => [side, side]), random);
  const erasure = files[Math.floor(random() * files.length)].id;
  function makeEntry(file: File): Entry {
    const destination = otherSide(initialPositions[files.indexOf(file)]);
    const [actual, decoy] = shuffle<string>(file.settings, random);
    const original = { setting: actual, smudged: erasure === file.id };
    const duplicate = { setting: decoy, smudged: false };
    return {
      destination,
      copies: destination === 'Left' ? { Left: original, Right: duplicate } : { Left: duplicate, Right: original },
    };
  }
  return { eye: makeEntry(files[0]), thorn: makeEntry(files[1]), bell: makeEntry(files[2]), key: makeEntry(files[3]) };
}

export function matchesArchive(archive: Archive, settings: SealSettings) {
  return files.every(({ id }) => settings[id] === archive[id].copies[archive[id].destination].setting);
}

export const fileId = (file: File) => `folio-${file.id}`;

export const deskRecords = {
  memo: {
    title: 'First-sighting directive',
    author: 'Society Records Office',
    text: 'Record the first shelf position. Ignore later movement. If another set of initials appears, leave it in the register.',
  },
  margin: {
    title: 'The second entry',
    author: 'Elias Wren, archivist',
    text: 'My initials appeared while my pen was dry. Check the east shelves, turn away, then return. Match each box’s new shelf to its west-wall copy. Each copy has a recording.',
  },
} as const;

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The archive seal', description: 'A steel door stands beside a four-channel release.' },
  { id: 'east', direction: 'East', name: 'The moving shelves', description: 'Four boxes sit beneath fixed Left and Right shelf labels.' },
  { id: 'south', direction: 'South', name: 'Wren’s desk', description: 'An archivist left two notes and a cylinder phonograph.' },
  { id: 'west', direction: 'West', name: 'The duplicate records', description: 'Paired records and a wiring chart cover the basement wall.' },
];

export const objects: RoomObject[] = [
  { id: 'seal', wallId: 'north', label: 'Archive seal', title: 'Archive seal', text: '' },
  { id: 'shelves', wallId: 'east', label: 'Moving shelves', title: 'The shelf tally', text: '' },
  { id: 'memo', wallId: 'south', label: 'Society filing memo', title: deskRecords.memo.title, text: deskRecords.memo.text },
  { id: 'margin', wallId: 'south', label: 'Wren’s penciled note', title: deskRecords.margin.title, text: deskRecords.margin.text },
  { id: 'phonograph', wallId: 'south', label: 'Phonograph', title: 'Phonograph', text: '' },
  { id: 'wiring', wallId: 'west', label: 'Society wiring chart', title: 'Society wiring chart', text: '' },
  ...files.map((file): RoomObject => ({
    id: fileId(file), wallId: 'west', label: `${file.name} folios`, title: `${file.name} folios`, text: '',
  })),
];

export const objective = 'Pass Elias Wren’s test and release the basement seal.';
export const hints = [
  'Read both notes on Wren’s desk. Visit the east shelves, turn away, then return. The Left and Right labels stay in place.',
  'Match each box’s new shelf to its west-wall copy. Queue the smudged copy’s recording and play it at Wren’s desk.',
  'Use the wiring chart to match each folio to a control. Enter each authentic copy’s setting, then test the archive seal.',
];

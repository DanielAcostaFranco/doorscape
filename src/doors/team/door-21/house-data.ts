import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

/**
 * Door 21 · The House at the End, the final door.
 * One exit, six rooms, one of every theme. Clues cross from room to room:
 *
 *   Nursery (storybook)  → story pages in order      → sheet music + crown piece
 *   Music room           → play the sheet on the piano → UV torch + note piece
 *   Game room (sports)   → UV ink: locker = darts sum → compass + ball piece
 *   Conservatory (jungle)→ compass turns the map      → attic key + leaf piece
 *   Attic (spooky)       → mirror → hall clock → trunk → ghost piece
 *                          UV numerals on the portraits give the final order
 *   Hall                 → five pieces into the exit lock, in portrait order
 */

export const finalDoor: DanielDoor = {
  id: 'daniel-21',
  themeId: 'daniel-theme',
  number: 21,
  name: 'The House at the End',
  roomId: 'daniel-theme-room-21',
  puzzleId: 'daniel-theme-room-21-puzzle',
  prerequisiteDoorId: 'daniel-20',
  kind: 'games',
  difficulty: 5,
  playable: true,
};

export type HouseRoom = 'hall' | 'nursery' | 'music' | 'games' | 'jungle' | 'attic';

export type Piece = 'crown' | 'note' | 'ball' | 'leaf' | 'ghost';

export const PIECES: Record<Piece, { label: string; icon: string; color: string }> = {
  crown: { label: 'Crown piece', icon: '👑', color: '#e8c26a' },
  note: { label: 'Note piece', icon: '🎵', color: '#c8433b' },
  ball: { label: 'Ball piece', icon: '⚽', color: '#2d63c8' },
  leaf: { label: 'Leaf piece', icon: '🍃', color: '#2f8f57' },
  ghost: { label: 'Ghost piece', icon: '👻', color: '#8a7fb0' },
};

/** Roman numerals painted in UV ink under each attic portrait. */
export const PORTRAIT_NUMERAL: Record<Piece, number> = { ball: 1, crown: 2, ghost: 3, note: 4, leaf: 5 };
/** The exit lock takes the pieces in portrait order. */
export const FINAL_ORDER: Piece[] = (Object.keys(PORTRAIT_NUMERAL) as Piece[]).sort((a, b) => PORTRAIT_NUMERAL[a] - PORTRAIT_NUMERAL[b]);

/* ---------- Nursery: Humpty Dumpty, four chapters ---------- */
export type StoryCard = 'wall' | 'fall' | 'horses' | 'broken';
export const STORY_ORDER: StoryCard[] = ['wall', 'fall', 'horses', 'broken'];
/** Where the cards start on the table, deliberately shuffled. */
export const STORY_START: StoryCard[] = ['horses', 'broken', 'wall', 'fall'];

/* ---------- Music room: the melody on the sheet ---------- */
export const KEYS = [
  { name: 'Do', color: '#e5484d', freq: 262 },
  { name: 'Re', color: '#f08a3c', freq: 294 },
  { name: 'Mi', color: '#f2d23a', freq: 330 },
  { name: 'Fa', color: '#3fae5a', freq: 349 },
  { name: 'Sol', color: '#2d8fd8', freq: 392 },
  { name: 'La', color: '#4a4ac8', freq: 440 },
  { name: 'Si', color: '#9a4ac8', freq: 494 },
];
export const MELODY = [2, 3, 0, 4, 4, 6];

/* ---------- Game room: darts and the locker ---------- */
export const DARTS = [19, 7, 11];
export const LOCKER_CODE = DARTS.reduce((a, b) => a + b, 0); // 37

/* ---------- Conservatory: dig site on a 5 x 5 grid ---------- */
/** Columns run left → right, rows run from the wall (0) towards the player (4). */
export const GRID = 5;
export const MONKEY: [number, number] = [3, 4];
/** Map north points to the player's left once the compass is on the map. Steps: 2 N, 3 E, 1 S. */
export const DIG_SITE: [number, number] = [2, 1];

/* ---------- Attic: the trunk is set to the hall clock ---------- */
export const CLOCK_TIME = { hour: 8, minute: 25 };
export const TRUNK_CODE = [8, 2, 5];

export const houseHints = [
  'Every room gives you something the next room needs. Start in the nursery: the rhyme on the wall tells the story in order.',
  'The sheet music goes on the piano stand. Play the colours from left to right. Ink you cannot see needs the light you find there.',
  'In the conservatory, the map only makes sense once the compass sits on it: north is not the wall in front of you.',
  'The attic mirror talks about a clock. There is only one in the house. The portraits\' hidden numerals give the order for the exit.',
];

export const houseObjective = 'Find five pieces in the house, one in every room, and set them in the exit lock in the right order.';

export const roomInfo: Record<HouseRoom, { name: string; walls: RoomWall[]; objects: RoomObject[] }> = {
  hall: {
    name: 'The Hall',
    walls: [
      { id: 'hall-n', direction: 'North', name: 'The exit', description: 'The only way out, with a lock for five pieces.' },
      { id: 'hall-e', direction: 'East', name: 'Pink archway', description: 'An archway with a little crown on it.' },
      { id: 'hall-s', direction: 'South', name: 'Red archway', description: 'An archway with a music note, and a tall clock.' },
      { id: 'hall-w', direction: 'West', name: 'Green archway', description: 'An archway with a ball on it, and a dollhouse.' },
    ],
    objects: [
      { id: 'exit-lock', wallId: 'hall-n', label: 'Exit lock', title: 'Exit lock', text: '' },
      { id: 'door-nursery', wallId: 'hall-e', label: 'Pink archway', title: 'Pink archway', text: '' },
      { id: 'door-music', wallId: 'hall-s', label: 'Red archway', title: 'Red archway', text: '' },
      { id: 'grandfather-clock', wallId: 'hall-s', label: 'Grandfather clock', title: 'Grandfather clock', text: '' },
      { id: 'door-games', wallId: 'hall-w', label: 'Green archway', title: 'Green archway', text: '' },
      { id: 'dollhouse', wallId: 'hall-w', label: 'Dollhouse', title: 'Dollhouse', text: '' },
      { id: 'hatch', wallId: 'hall-w', label: 'Ceiling hatch', title: 'Ceiling hatch', text: '' },
    ],
  },
  nursery: {
    name: 'The Nursery',
    walls: [
      { id: 'nur-n', direction: 'North', name: 'Story board', description: 'Four empty frames and a table of picture cards.' },
      { id: 'nur-e', direction: 'East', name: 'Crib', description: 'A crib, a mobile and a poster.' },
      { id: 'nur-s', direction: 'South', name: 'Back to the hall', description: 'The pink door.' },
      { id: 'nur-w', direction: 'West', name: 'Bookshelf', description: 'Fairy tales and a toy castle.' },
    ],
    objects: [
      { id: 'story-board', wallId: 'nur-n', label: 'Story board', title: 'Story board', text: '' },
      { id: 'music-box', wallId: 'nur-n', label: 'Music box', title: 'Music box', text: '' },
      { id: 'rhyme-poster', wallId: 'nur-e', label: 'Rhyme poster', title: 'Rhyme poster', text: '' },
      { id: 'slipper', wallId: 'nur-e', label: 'Glass slipper', title: 'Glass slipper', text: '' },
      { id: 'back-nursery', wallId: 'nur-s', label: 'Pink archway', title: 'Pink archway', text: '' },
    ],
  },
  music: {
    name: 'The Music Room',
    walls: [
      { id: 'mus-n', direction: 'North', name: 'Piano', description: 'A colourful piano with an empty music stand.' },
      { id: 'mus-e', direction: 'East', name: 'Records', description: 'A wall of records and a guitar.' },
      { id: 'mus-s', direction: 'South', name: 'Back to the hall', description: 'The red door.' },
      { id: 'mus-w', direction: 'West', name: 'Stage', description: 'A curtain and a microphone.' },
    ],
    objects: [
      { id: 'piano', wallId: 'mus-n', label: 'Piano', title: 'Piano', text: '' },
      { id: 'stand', wallId: 'mus-n', label: 'Music stand', title: 'Music stand', text: '' },
      { id: 'bench', wallId: 'mus-n', label: 'Piano bench', title: 'Piano bench', text: '' },
      { id: 'back-music', wallId: 'mus-s', label: 'Red archway', title: 'Red archway', text: '' },
    ],
  },
  games: {
    name: 'The Game Room',
    walls: [
      { id: 'gam-n', direction: 'North', name: 'Darts', description: 'A dartboard and a scoreboard.' },
      { id: 'gam-e', direction: 'East', name: 'Glass archway', description: 'Vines press against the glass.' },
      { id: 'gam-s', direction: 'South', name: 'Back to the hall', description: 'The green door and a hoop.' },
      { id: 'gam-w', direction: 'West', name: 'Locker', description: 'A locker with two wheels.' },
    ],
    objects: [
      { id: 'dartboard', wallId: 'gam-n', label: 'Dartboard', title: 'Dartboard', text: '' },
      { id: 'game-locker', wallId: 'gam-w', label: 'Locker', title: 'Locker', text: '' },
      { id: 'door-jungle', wallId: 'gam-e', label: 'Glass archway', title: 'Glass archway', text: '' },
      { id: 'back-games', wallId: 'gam-s', label: 'Green archway', title: 'Green archway', text: '' },
    ],
  },
  jungle: {
    name: 'The Conservatory',
    walls: [
      { id: 'jun-n', direction: 'North', name: 'Explorer desk', description: 'A map, a journal and a monkey idol in the floor stones.' },
      { id: 'jun-e', direction: 'East', name: 'Waterfall', description: 'A painted waterfall behind the plants.' },
      { id: 'jun-s', direction: 'South', name: 'Back to the game room', description: 'The glass door.' },
      { id: 'jun-w', direction: 'West', name: 'Hammock', description: 'A hammock between two posts.' },
    ],
    objects: [
      { id: 'map', wallId: 'jun-n', label: 'Map', title: 'Map', text: '' },
      { id: 'journal', wallId: 'jun-n', label: 'Explorer journal', title: 'Explorer journal', text: '' },
      { id: 'stones', wallId: 'jun-n', label: 'Floor stones', title: 'Floor stones', text: '' },
      { id: 'back-jungle', wallId: 'jun-s', label: 'Glass archway', title: 'Glass archway', text: '' },
    ],
  },
  attic: {
    name: 'The Attic',
    walls: [
      { id: 'att-n', direction: 'North', name: 'Portraits', description: 'Five old portraits.' },
      { id: 'att-e', direction: 'East', name: 'Mirror', description: 'A dusty standing mirror.' },
      { id: 'att-s', direction: 'South', name: 'Ladder', description: 'The way back down.' },
      { id: 'att-w', direction: 'West', name: 'Trunk', description: 'An old trunk with a three-digit lock.' },
    ],
    objects: [
      { id: 'portraits', wallId: 'att-n', label: 'Portraits', title: 'Portraits', text: '' },
      { id: 'mirror', wallId: 'att-e', label: 'Mirror', title: 'Mirror', text: '' },
      { id: 'trunk', wallId: 'att-w', label: 'Trunk', title: 'Trunk', text: '' },
      { id: 'ladder', wallId: 'att-s', label: 'Ladder down', title: 'Ladder down', text: '' },
    ],
  },
};

/** Which wall the player faces when arriving in a room. */
export const ARRIVE_FACING: Record<HouseRoom, number> = { hall: 0, nursery: 0, music: 0, games: 0, jungle: 0, attic: 0 };

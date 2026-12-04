import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export interface Figure { kind: 'player' | 'ball' | 'flag' | 'cone'; x: number; y: number; label?: string; shape?: 'triangle' | 'square'; color?: string }

/** Positions are 0..1 across each screen. */
export const live: Figure[] = [
  { kind: 'flag', x: 0.1, y: 0.15, shape: 'triangle' },
  { kind: 'player', x: 0.5, y: 0.2, label: '9', color: '#c8433b' },
  { kind: 'player', x: 0.83, y: 0.22, label: '4', color: '#2d63c8' },
  { kind: 'player', x: 0.18, y: 0.5, label: '7', color: '#c8433b' },
  { kind: 'ball', x: 0.43, y: 0.5 },
  { kind: 'player', x: 0.82, y: 0.52, label: '3', color: '#2d63c8' },
  { kind: 'player', x: 0.17, y: 0.83, label: '2', color: '#2d63c8' },
  { kind: 'player', x: 0.83, y: 0.82, label: '11', color: '#c8433b' },
];

export const replay: Figure[] = [
  { kind: 'flag', x: 0.1, y: 0.15, shape: 'square' },
  { kind: 'player', x: 0.5, y: 0.2, label: '6', color: '#c8433b' },
  { kind: 'player', x: 0.18, y: 0.5, label: '7', color: '#c8433b' },
  { kind: 'ball', x: 0.6, y: 0.56 },
  { kind: 'player', x: 0.82, y: 0.52, label: '3', color: '#2d63c8' },
  { kind: 'player', x: 0.17, y: 0.83, label: '2', color: '#2d63c8' },
  { kind: 'cone', x: 0.5, y: 0.84 },
  { kind: 'player', x: 0.83, y: 0.82, label: '11', color: '#c8433b' },
];

/** Grid cells (row * 3 + column) on the replay screen that hold a difference. */
export const differenceCells = [0, 1, 2, 4, 7];
export const cellNames = ['Top left', 'Top middle', 'Top right', 'Middle left', 'Center', 'Middle right', 'Bottom left', 'Bottom middle', 'Bottom right'];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A red card is taped over the lock.' },
  { id: 'east', direction: 'East', name: 'Referee gear', description: 'A whistle, flags and a rulebook.' },
  { id: 'south', direction: 'South', name: 'VAR screens', description: 'Two screens: the live shot and the replay of the same moment.' },
  { id: 'west', direction: 'West', name: 'Bench', description: 'The substitutes bench, empty.' },
];

export const objects: RoomObject[] = [
  { id: 'replay', wallId: 'south', label: 'Replay screen', title: 'The replay', text: 'The replay was edited. Find the 5 places where it does not match the live shot. Click them on the right screen, or pick an area here.' },
  { id: 'rulebook', wallId: 'east', label: 'Rulebook', title: 'Rulebook, page 1', text: '"A call can only be overturned when the replay is proven wrong. Five mistakes is proof enough."' },
  { id: 'kitbag', wallId: 'east', label: "Referee's bag", title: "Referee's kit bag", text: 'Cards, a coin, a spare whistle… and a magnifying glass.' },
  { id: 'whistle', wallId: 'east', label: 'Whistle', title: 'Whistle', text: 'Fweeet!' },
  { id: 'cards', wallId: 'east', label: 'Cards', title: 'Yellow and red cards', text: 'The red one has a note: "Overturn me with proof."' },
];

export const objective = 'Find the 5 differences between the live shot and the replay to overturn the red card.';

export const hints = [
  'Turn to the south wall and compare LIVE with REPLAY. Some differences are tiny: grab the magnifier from the referee’s bag (east wall) and use the 🔍 tool.',
  'Check the corner flag, the shirt numbers, the ball, and anything that appears or disappears.',
  'Three differences are in the top row, one in the center and one at the bottom.',
];

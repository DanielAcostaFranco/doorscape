import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import type { Shape } from '@/game/rooms/daniel-theme/types';

export const SEQUENCE_LENGTH = 4;
export const EXIT_CODE = '7394';

export const pads: { shape: Shape; label: string; color: string; tone: number }[] = [
  { shape: 'star', label: '★ Star', color: '#2d63c8', tone: 392 },
  { shape: 'circle', label: '● Circle', color: '#c8433b', tone: 330 },
  { shape: 'triangle', label: '▲ Triangle', color: '#2f8f57', tone: 262 },
  { shape: 'square', label: '■ Square', color: '#d39a1f', tone: 196 },
];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A four-digit code lock beside the door is connected to the Simon game.' },
  { id: 'east', direction: 'East', name: 'Giant Simon', description: 'Four huge buttons, each with its own shape and sound, and a big START button.' },
  { id: 'south', direction: 'South', name: 'High scores', description: 'A scoreboard, a TV in attract mode, and the house rules.' },
  { id: 'west', direction: 'West', name: 'Lounge', description: 'Bean bags, a rug, and shelves of board games.' },
];

export const objects: RoomObject[] = [
  { id: 'exit-code', wallId: 'north', label: 'Exit code lock', title: 'Exit code lock', text: 'Four number dials beside the exit.' },
  { id: 'simon', wallId: 'east', label: 'Giant Simon', title: 'Giant Simon', text: 'Press START, watch the buttons light up, then press them in the same order. You can click the buttons on the wall.' },
  { id: 'switch', wallId: 'west', label: 'Light switch', title: 'Light switch', text: 'A chunky wall switch.' },
  { id: 'rules', wallId: 'south', label: 'House rules', title: 'House rules', text: '"Watch. Listen. Repeat."' },
  { id: 'games', wallId: 'west', label: 'Board games', title: 'Board games', text: 'Dozens of games. None of them has anything to do with the exit… probably.' },
  { id: 'tv', wallId: 'south', label: 'TV', title: 'TV', text: '"SIMON SAYS: PRESS START" loops on the screen.' },
];

export const objective = 'Turn the lights on, beat Simon to earn the exit code, then enter it at the north door.';

export const hints = [
  'It is dark. Look for something that glows on the west wall.',
  'Press the big START button on the east wall and watch which buttons light up.',
  'Say the shapes out loud as they flash. If you miss, press START again for a new sequence.',
  'After beating Simon, read the exit code on the Simon panel or TV. Enter those four digits in the lock beside the north door.',
];

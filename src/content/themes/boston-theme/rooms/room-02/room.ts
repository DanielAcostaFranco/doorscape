import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import { bostonDoors } from '../../doors';

export const door: DanielDoor = bostonDoors[0];

export const SOLUTION = [4, 7, 2] as const;

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The apparition’s exit', description: 'A locked door waits beneath a pale moon.' },
  { id: 'east', direction: 'East', name: 'The music box', description: 'A tarnished music box rests among the widow’s belongings.' },
  { id: 'south', direction: 'South', name: 'The missing owner’s desk', description: 'Investigation papers surround an antique desk and its locked drawer.' },
  { id: 'west', direction: 'West', name: 'The spectral garden', description: 'Three ghostly flower beds glow in the overgrown conservatory.' },
];

export const objects: RoomObject[] = [
  { id: 'exit-lock', wallId: 'north', label: 'Conservatory lock', title: 'The conservatory lock', text: 'Three dials guard the apparition’s exit.' },
  { id: 'music-box', wallId: 'east', label: 'Music box', title: 'The widow’s music box', text: 'The lid is locked. Something small may fit its keyhole.' },
  { id: 'desk-drawer', wallId: 'south', label: 'Desk drawer', title: 'The investigation drawer', text: 'The drawer is locked, but its keyhole is freshly scratched.' },
  { id: 'investigation-papers', wallId: 'south', label: 'Investigation papers', title: 'The missing owner’s papers', text: 'A newspaper clipping says the conservatory was sealed after midnight.' },
  { id: 'flower-counts', wallId: 'west', label: 'Spectral flowers', title: 'The spectral garden', text: 'Three flower beds glow beneath the glass. Their colors are easy to distinguish.' },
];

export const objective = 'Find the code hidden in the Widow’s Conservatory and open the exit.';

export const hints = [
  'The desk drawer has been opened before, but the key is no longer inside it.',
  'The small brass key belongs to the music box on the east wall.',
  'The note gives the color order. Count the spectral flowers in that order: red, blue, yellow.',
];

import type { DanielDoor } from '@/content/themes/daniel-theme/doors';

export const bostonDoors: DanielDoor[] = [
  {
    id: 'boston-02',
    themeId: 'boston-theme',
    number: 2,
    name: 'The Widow’s Conservatory',
    roomId: 'boston-theme-room-02',
    puzzleId: 'boston-theme-room-02-puzzle',
    prerequisiteDoorId: 'boston-01',
    kind: 'games',
    difficulty: 3,
    playable: true,
  },
];

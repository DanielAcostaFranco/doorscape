import { andrewRooms } from './andrew-theme/rooms';
import { jennaRooms } from './jenna-theme/rooms';

export const roomThemes = [
  {
    id: 'jenna-theme',
    heading: 'JENNA’S STORYBOOK ROOMS',
    footer: 'FOUR WALLS. ONE STORYBOOK ROOM.',
    rooms: jennaRooms,
  },
  {
    id: 'andrew-theme',
    heading: 'ANDREW’S MUSIC ROOMS',
    footer: 'FOUR WALLS. ONE MUSIC ROOM.',
    rooms: andrewRooms,
  },
];

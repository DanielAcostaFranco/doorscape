import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type TrophyStyleId = 'cup' | 'ball' | 'shield' | 'boot' | 'star' | 'plate' | 'figure';

export interface Trophy { id: TrophyStyleId; name: string; year: number; champion: boolean }

/** Left to right on the shelf (west wall). Two of them are runner-up trophies. */
export const shelf: Trophy[] = [
  { id: 'cup', name: 'Regional Cup', year: 1998, champion: true },
  { id: 'plate', name: 'Silver Plate', year: 1992, champion: false },
  { id: 'ball', name: 'League Ball', year: 2010, champion: true },
  { id: 'shield', name: 'City Shield', year: 1987, champion: true },
  { id: 'figure', name: 'Finalist Figure', year: 2006, champion: false },
  { id: 'boot', name: 'Golden Boot', year: 2003, champion: true },
  { id: 'star', name: 'Star Award', year: 1995, champion: true },
];

export const SLOTS = 5;
export const solution = shelf.filter((t) => t.champion).sort((a, b) => a.year - b.year).map((t) => t.id);

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A sign on the door: "Honor our history and the door will open."' },
  { id: 'east', direction: 'East', name: 'Club banner', description: 'A long banner with the club motto and a few old photos.' },
  { id: 'south', direction: 'South', name: 'Press wall', description: 'Newspaper clippings pinned to a corkboard and a medal rack.' },
  { id: 'west', direction: 'West', name: 'Trophy wall', description: 'Seven trophies on a shelf and an empty five-step podium below.' },
];

export const objects: RoomObject[] = [
  ...shelf.map((t) => ({ id: t.id, wallId: 'west', label: t.name, title: t.name, text: `The tiny plaque reads: "${t.champion ? 'CHAMPIONS' : 'RUNNER-UP'} ${t.year}". (Zoom in or examine to read plaques.)` })),
  { id: 'podium', wallId: 'west', label: 'Podium', title: 'The podium', text: 'Five numbered spots. Drag trophies from the shelf onto the spots.' },
  { id: 'banner', wallId: 'east', label: 'Banner', title: 'Club banner', text: '"Only champions stand on our podium. Our story starts with the oldest win."' },
  { id: 'clippings', wallId: 'south', label: 'Clippings', title: 'Newspaper clippings', text: '"1992: SO CLOSE! Runner-up again." · "2006: Heartbreak in the final." · "1987: FIRST EVER TITLE!"' },
];

export const objective = 'Put the right trophies on the podium in the right order to open the exit.';

export const hints = [
  'Not every trophy is a win: silver ones say RUNNER-UP on the plaque. Zoom in (scroll) or right-click to examine.',
  'The banner says only champions go on the podium, oldest win first.',
  'Spot 1 → 5: City Shield, Star Award, Regional Cup, Golden Boot, League Ball.',
];

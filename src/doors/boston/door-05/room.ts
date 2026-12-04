import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const BAR_KG = 20;
export const TARGET_KG = 140;
/** One pair of each plate is available. */
export const plates = [25, 20, 15, 10, 5, 2.5];

export const plateColor: Record<number, string> = { 25: '#c8433b', 20: '#2d63c8', 15: '#d39a1f', 10: '#2f8f57', 5: '#e8e8e8', 2.5: '#555' };

export function totalWeight(loaded: number[]) {
  return BAR_KG + 2 * loaded.reduce((sum, kg) => sum + kg, 0);
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A full-length mirror next to the door. Someone wrote on it.' },
  { id: 'east', direction: 'East', name: 'Dumbbell rack', description: 'Dumbbells, kettlebells and motivational posters.' },
  { id: 'south', direction: 'South', name: 'Record board', description: 'A chalkboard with the gym record, written old-school.' },
  { id: 'west', direction: 'West', name: 'Bench press', description: 'A bench press, an empty barbell and a plate tree.' },
];

export const objects: RoomObject[] = [
  { id: 'barbell', wallId: 'west', label: 'Barbell', title: 'The barbell', text: 'Drag plates from the plate tree onto the bar (they go on in pairs). Drag a plate back to the tree to remove it. Then hold LIFT.' },
  { id: 'tree', wallId: 'west', label: 'Plate tree', title: 'Plate tree', text: 'One pair each of 25, 20, 15, 10, 5 and 2.5 kg plates.' },
  { id: 'mirror', wallId: 'north', label: 'Mirror', title: 'Mirror', text: 'Writing on the mirror, backwards: "GK 02 = RAB". Read it the other way round.' },
  { id: 'record', wallId: 'south', label: 'Record board', title: 'Record board', text: '"GYM RECORD: CXL KG". Roman numerals: C = 100, L = 50, X = 10. An X before an L means 10 less.' },
  { id: 'poster', wallId: 'east', label: 'Poster', title: 'Poster', text: '"STRONG IS A SKILL". A sticker in the corner says "200 KG CLUB". Not today.' },
];

export const objective = 'Load the barbell to exactly the gym record, then lift it.';

export const hints = [
  'The record on the chalkboard is in Roman numerals. The mirror tells you what the bar weighs (read it backwards).',
  'CXL = 140. The bar is 20 kg. Plates go on in pairs, so each pair adds twice its weight.',
  '140 − 20 = 120 kg of plates = 60 kg per side: e.g. 25 + 20 + 15.',
];

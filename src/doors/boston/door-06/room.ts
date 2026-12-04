import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const DICE = 4;
export const TARGET_SUM = 18;
export const DARTS = [6, 5, 7];

/** Returns the first broken rule, or null when the dice are right. */
export function brokenRule(values: number[]) {
  const sum = values.reduce((a, b) => a + b, 0);
  if (sum !== TARGET_SUM) return `The dice add up to ${sum}. Rule 1 wants the same score as the darts.`;
  if (new Set(values).size !== values.length) return 'Rule 2 is broken: no twins at this table.';
  if (values.some((v, i) => i > 0 && v > values[i - 1])) return 'Rule 3 is broken: check the order.';
  return null;
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'The lock has four square dice-shaped holes.' },
  { id: 'east', direction: 'East', name: 'Dartboard', description: 'A dartboard with three darts still stuck in it.' },
  { id: 'south', direction: 'South', name: 'Foosball', description: 'A foosball table with a little drawer under the goal.' },
  { id: 'west', direction: 'West', name: 'Dice table', description: 'A green felt table with four dice and a leather cup.' },
];

export const objects: RoomObject[] = [
  { id: 'dice', wallId: 'west', label: 'Dice', title: 'Dice table', text: 'Hold the cup to shake and roll every unlocked die. Double-click a die to lock it. Drag dice to swap places. Then "Roll them in".' },
  { id: 'darts', wallId: 'east', label: 'Dartboard', title: 'Dartboard', text: 'Three darts: in the 6, the 5 and the 7. A chalk line underneath: "RULE 1: The dice score what the darts score."' },
  { id: 'underside', wallId: 'west', label: 'Note under the table', title: 'Note under the table', text: '"RULE 2: No twins at this table."' },
  { id: 'foosball', wallId: 'south', label: 'Foosball table', title: 'Foosball table', text: 'Spin the rods. The goalie rod feels like it is connected to something.' },
  { id: 'felt', wallId: 'west', label: 'Felt', title: 'Green felt', text: 'Faint marks on the felt you can almost read. Maybe a different light would help.' },
];

export const objective = 'Set the four dice so they follow all three house rules.';

export const hints = [
  'There are three rules hidden in the room: on the dartboard, under the table (look down), and on the felt itself.',
  'The felt writing is invisible ink. Spin the foosball rods to find a UV flashlight, then use the UV tool on the felt.',
  'Darts: 6 + 5 + 7 = 18. Four different numbers that make 18 are 6, 5, 4, 3, from biggest to smallest.',
];

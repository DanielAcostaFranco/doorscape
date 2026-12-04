import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const PLAYERS = ['Alex', 'Blake', 'Casey', 'Drew'] as const;
export const NUMBERS = [3, 8, 11, 23];
export const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward'] as const;

export type Player = (typeof PLAYERS)[number];
export type Position = (typeof POSITIONS)[number];

/** The only assignment that satisfies all seven clues (checked by brute force). */
export const solution: Record<Player, { number: number; position: Position }> = {
  Alex: { number: 11, position: 'Forward' },
  Blake: { number: 3, position: 'Goalkeeper' },
  Casey: { number: 23, position: 'Defender' },
  Drew: { number: 8, position: 'Midfielder' },
};

export const clues: { wall: 'east' | 'south' | 'west'; text: string }[] = [
  { wall: 'east', text: '1. The goalkeeper wears the lowest number.' },
  { wall: 'east', text: "2. Alex's number is odd, but Alex is not the goalkeeper." },
  { wall: 'east', text: "3. The defender's number is higher than the forward's." },
  { wall: 'south', text: '4. Drew wears an even number.' },
  { wall: 'south', text: '5. Casey is not the forward.' },
  { wall: 'west', text: '6. Casey is not the goalkeeper.' },
  { wall: 'west', text: "7. The midfielder's number is lower than the forward's." },
];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A team sheet is pinned next to the door, waiting to be filled in.' },
  { id: 'east', direction: 'East', name: 'Clue board 1', description: 'Three notes from the kit manager.' },
  { id: 'south', direction: 'South', name: 'Clue board 2', description: 'Two more notes on a corkboard.' },
  { id: 'west', direction: 'West', name: 'Clue board 3', description: 'The last two notes, by the lockers.' },
];

export const objects: RoomObject[] = [
  { id: 'sheet', wallId: 'north', label: 'Team sheet', title: 'Team sheet', text: 'Give each player a shirt number (3, 8, 11, 23) and a position. Every number and position is used once.' },
  ...clues.map((c, i) => ({ id: `clue-${i + 1}`, wallId: c.wall, label: `Note ${i + 1}`, title: `Note ${i + 1}`, text: c.text })),
];

export const objective = 'Work out every player’s number and position from the seven notes, and fill in the team sheet.';

export const hints = [
  'Start with the sure things: the goalkeeper has number 3 (clue 1) and Drew has number 8 (clue 4).',
  'Alex is odd and not the keeper, so Alex is 11 or 23. Casey is not the keeper either, so Blake is the goalkeeper.',
  'Clues 3 and 7 together: midfielder < forward < defender. So 8 = midfielder (Drew), 11 = forward (Alex), 23 = defender (Casey).',
];

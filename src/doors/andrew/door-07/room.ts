import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Line = 'D' | 'M' | 'A';
export const lineNames: Record<Line, string> = { D: 'Defense', M: 'Midfield', A: 'Attack' };

export const players = [2, 4, 5, 7, 8, 10];
export const solution: Record<number, Line> = { 2: 'D', 4: 'D', 5: 'M', 7: 'M', 8: 'M', 10: 'A' };

/** Spots on the board, as fractions across (u) and down (v). */
export const spots: { line: Line; u: number; v: number }[] = [
  { line: 'D', u: 0.2, v: 0.35 }, { line: 'D', u: 0.2, v: 0.68 },
  { line: 'M', u: 0.5, v: 0.25 }, { line: 'M', u: 0.5, v: 0.52 }, { line: 'M', u: 0.5, v: 0.78 },
  { line: 'A', u: 0.8, v: 0.52 },
];

/** The play to draw once the lineup is set. */
export const PLAY = [4, 7, 10];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A sticky note on the door and a stopwatch hanging on a hook.' },
  { id: 'east', direction: 'East', name: 'Team jerseys', description: 'Six jerseys for the six field players, and a water cooler.' },
  { id: 'south', direction: 'South', name: 'Tactics board', description: 'A magnetic pitch with spots for 2 defenders, 3 midfielders and 1 striker.' },
  { id: 'west', direction: 'West', name: "Coach's desk", description: 'A desk with a clipboard, a whistle and a coffee mug.' },
];

export const objects: RoomObject[] = [
  { id: 'board', wallId: 'south', label: 'Tactics board', title: 'Tactics board', text: 'Drag the numbered magnets from the tray onto the spots. Once the lineup is right, draw the winning play on the board.' },
  { id: 'clipboard', wallId: 'west', label: 'Clipboard', title: "Coach's clipboard", text: '"#10 is always our striker." There is more on the back: examine it and turn it over.' },
  { id: 'play-note', wallId: 'north', label: 'Sticky note', title: 'Sticky note', text: '"WINNING PLAY: 4 → 7 → 10. Draw it once the lineup is set."' },
  { id: 'jerseys', wallId: 'east', label: 'Jerseys', title: 'Team jerseys', text: 'Numbers 2, 4, 5, 7, 8 and 10.' },
];

export const objective = 'Set the lineup the coach wants, then draw the winning play on the board.';

export const hints = [
  "Examine the clipboard and turn it over: the rest of the coach's rules are on the back.",
  '#10 is the striker. Defenders wear the two lowest numbers (2 and 4). Everyone else (5, 7, 8) plays midfield.',
  'Then press on magnet 4, drag through 7 and finish on 10 without letting go.',
];

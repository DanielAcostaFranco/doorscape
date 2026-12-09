import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const CLOCKS = ['11:40', '12:00', '12:20'] as const;
export type ClockTime = typeof CLOCKS[number];
export const SOLUTION: ClockTime[] = ['11:40', '12:00', '12:20'];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The manor exit', description: 'Three stopped clocks are built into the lock. Each remembers a different moment.' },
  { id: 'east', direction: 'East', name: 'The murder room', description: 'A desk, a broken window, and a chair facing the wall.' },
  { id: 'south', direction: 'South', name: 'The final report', description: 'The detective\'s report ends halfway through the timeline.' },
  { id: 'west', direction: 'West', name: 'The portrait hall', description: 'Every portrait has its eyes scratched out except one.' },
];

export const objects: RoomObject[] = [
  { id: 'clocks', wallId: 'north', label: 'Murder clocks', title: 'The three clocks', text: 'Set the clocks in the order the events happened: the last photograph, the blackout, then the final entry.' },
  { id: 'desk', wallId: 'east', label: 'Murder desk', title: 'The murder desk', text: 'A stopped watch is wedged under the blotter. Its hands read 12:20.' },
  { id: 'report', wallId: 'south', label: 'Final report', title: 'The detective\'s report', text: 'The report says the victim was alive at 11:40 and the lights failed at midnight.' },
  { id: 'portrait', wallId: 'west', label: 'Eyeless portrait', title: 'The last witness', text: 'The portrait whispers: "Time is the only witness that cannot lie."' },
];

export const objective = 'Reconstruct the manor murder timeline using the three stopped clocks.';
export const hints = [
  'The last photograph proves the victim was alive at 11:40.',
  'The blackout happened at midnight. The stopped watch reads 12:20.',
  'Set the clocks to 11:40, then 12:00, then 12:20.',
];

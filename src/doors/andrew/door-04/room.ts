import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const TOKENS_NEEDED = 6;
export const VENDING_CODE = 'B2';

export type TokenSpot = 'top' | 'bench' | 'drawer' | 'claw' | 'vend' | 'hockey';

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'The exit turnstile only takes tokens. An air hockey table sits in the corner.' },
  { id: 'east', direction: 'East', name: 'Claw machine', description: 'A glowing claw machine between two arcade cabinets.' },
  { id: 'south', direction: 'South', name: 'Prize counter', description: 'A prize counter with drawers, a scratch card and a vending machine.' },
  { id: 'west', direction: 'West', name: 'Racing corner', description: 'A tall racing cabinet, a bench and a high-score board.' },
];

export const objects: RoomObject[] = [
  { id: 'slot', wallId: 'north', label: 'Token slot', title: 'Token slot', text: '"INSERT 6 TOKENS". Hold a token from your inventory and click the slot to insert it.' },
  { id: 'airhockey', wallId: 'north', label: 'Air hockey', title: 'Air hockey', text: 'A sign: "Beat the machine 3–0… or 3–anything. Winner gets a token."' },
  { id: 'claw', wallId: 'east', label: 'Claw machine', title: 'Claw machine', text: 'A shiny token sits under the claw. Hold the button to lower the claw and let go when the meter is in the green zone (70–90%).' },
  { id: 'drawer-1', wallId: 'south', label: 'Left drawer', title: 'Left drawer', text: '' },
  { id: 'drawer-2', wallId: 'south', label: 'Middle drawer', title: 'Middle drawer', text: '' },
  { id: 'drawer-3', wallId: 'south', label: 'Right drawer', title: 'Right drawer', text: '' },
  { id: 'scratch', wallId: 'south', label: 'Scratch card', title: 'Scratch card', text: 'A silver scratch card glued to the counter. Drag across it to scratch.' },
  { id: 'vending', wallId: 'south', label: 'Vending machine', title: 'Vending machine', text: 'Rows A–C, columns 1–3. One slot holds a token.' },
  { id: 'scores', wallId: 'west', label: 'High scores', title: 'High scores', text: 'AAA 99999 · DAN 12000 · ??? 00000' },
];

export const objective = 'Find all 6 tokens hidden in the arcade and feed them to the exit slot.';

export const hints = [
  'Tokens hide everywhere: look up (↑) and down (↓), open drawers, and play the games.',
  'The scratch card on the counter shows a vending code. The claw needs you to let go in the green zone.',
  'Spots: top of the racing cabinet, under the bench, middle drawer, claw machine, vending slot B2, air hockey win.',
];

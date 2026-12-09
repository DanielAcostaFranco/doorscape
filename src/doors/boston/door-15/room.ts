import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const SUSPECTS = ['Mara Vale', 'The Caretaker', 'Dr. Bell'] as const;
export const MOTIVES = ['Debt', 'Jealousy', 'Silence'] as const;
export const CLUES = ['Red thread', 'Clock key', 'Wet match'] as const;
export const SOLUTION = { suspect: 'Mara Vale', motive: 'Silence', clue: 'Clock key' } as const;

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The interrogation exit', description: 'A police seal stretches across the door. The lock wants the killer identified.' },
  { id: 'east', direction: 'East', name: 'The evidence table', description: 'Three objects were found beside the body, each carrying a different story.' },
  { id: 'south', direction: 'South', name: 'The witness wall', description: 'A one-way mirror reflects a chair that no one is sitting in.' },
  { id: 'west', direction: 'West', name: 'The case board', description: 'Photographs, names, and red thread cover a black case board.' },
];

export const objects: RoomObject[] = [
  { id: 'case', wallId: 'west', label: 'Case board', title: 'The case board', text: 'Choose the suspect, motive, and clue that solve the murder.' },
  { id: 'evidence', wallId: 'east', label: 'Evidence table', title: 'The evidence table', text: 'The clock key was found inside the victim\'s locked desk. Someone wanted the truth buried.' },
  { id: 'mirror', wallId: 'south', label: 'One-way mirror', title: 'The witness mirror', text: 'A message appears in the reflection: "She knew the hour."' },
];

export const objective = 'Solve the interrogation case by naming the murderer, the motive, and the decisive clue.';
export const hints = [
  'The mirror says the killer knew the hour, so the clock key matters.',
  'The case file says the victim was about to reveal a secret. The motive was Silence.',
  'The culprit is Mara Vale. Choose Silence and the Clock key.',
];

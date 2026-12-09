import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const SYMBOLS = ['CROW', 'KEY', 'EYE', 'BELL'] as const;
export type SymbolId = typeof SYMBOLS[number];
export const SOLUTION: SymbolId[] = ['EYE', 'BELL', 'CROW', 'KEY'];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The séance door', description: 'Four brass symbols have been carved into the lock.' },
  { id: 'east', direction: 'East', name: 'The spirit wall', description: 'A black wall is covered in pinned photographs and one unfinished message.' },
  { id: 'south', direction: 'South', name: 'The bell table', description: 'A table bell rings whenever the wrong memory is spoken.' },
  { id: 'west', direction: 'West', name: 'The circle', description: 'Four chalk sigils surround a chair that is still warm.' },
];

export const objects: RoomObject[] = [
  { id: 'symbols', wallId: 'west', label: 'Chalk sigils', title: 'The four sigils', text: 'Press the symbols in the order the spirit revealed them.' },
  { id: 'photographs', wallId: 'east', label: 'Pinned photographs', title: 'The photographs', text: 'Every photograph has one repeated shape: an eye, a bell, a crow, or a key.' },
  { id: 'bell', wallId: 'south', label: 'Table bell', title: 'The witness bell', text: 'The bell rings once for truth and twice for a false memory.' },
  { id: 'mirror', wallId: 'east', label: 'Black mirror', title: 'The black mirror', text: 'Four words appear in the glass, but only when read in the order the spirit remembers.' },
];

export const objective = 'Recover the spirit\'s memory by repeating the four sigils in the correct order.';
export const hints = [
  'The black mirror names the four symbols, but not in the order you need.',
  'The photographs repeat a sequence: eye, bell, crow, key.',
  'Press EYE, then BELL, then CROW, then KEY.',
];

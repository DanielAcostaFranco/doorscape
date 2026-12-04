import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

/** Square → piece. Uppercase = white, lowercase = black (K king, R rook, P pawn). */
export type Position = Record<string, string>;

export const START: Position = {
  g1: 'K', e1: 'R', e2: 'R', f2: 'P', g2: 'P', h2: 'P',
  g8: 'k', c8: 'r', f7: 'p', g7: 'p', h7: 'p',
};

export interface Move { from: string; to: string }

/** White's two moves of the mate, and Black's only reply in between. */
export const LINE = {
  first: { from: 'e2', to: 'e8' } as Move,
  reply: { from: 'c8', to: 'e8' } as Move,
  mate: { from: 'e1', to: 'e8' } as Move,
};

export function apply(position: Position, move: Move): Position {
  const next = { ...position };
  next[move.to] = next[move.from];
  delete next[move.from];
  return next;
}

export const GLYPH: Record<string, string> = { K: '♔', R: '♖', P: '♙', k: '♚', r: '♜', p: '♟' };
export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A clock with two faces hangs over the door, like a giant chess clock.' },
  { id: 'east', direction: 'East', name: 'Chess table', description: 'A board set up in the middle of a game.' },
  { id: 'south', direction: 'South', name: 'Puzzle card', description: 'A framed card with the challenge.' },
  { id: 'west', direction: 'West', name: 'Library', description: 'Shelves of chess books.' },
];

export const objects: RoomObject[] = [
  { id: 'board', wallId: 'east', label: 'Chess board', title: 'The board', text: 'White to move. Tap a white piece, then the square to move it to.' },
  { id: 'card', wallId: 'south', label: 'Puzzle card', title: 'The challenge', text: '"White to play and mate in two. The black king is trapped behind his own pawns. Sometimes you have to give something away."' },
  { id: 'book', wallId: 'west', label: 'Chess book', title: 'Back-rank mate', text: 'A bookmark on a page: "A king stuck behind his own pawns can be mated on the back rank. Doubled rooks are deadly."' },
];

export const objective = 'Checkmate the black king in two moves.';

export const hints = [
  'The black king on g8 cannot step forward: his own pawns are in the way.',
  'Give check on the back rank (row 8). Black will have to capture.',
  'Rook e2 to e8 (check). Black takes with the rook from c8. Then rook e1 takes on e8: checkmate.',
];

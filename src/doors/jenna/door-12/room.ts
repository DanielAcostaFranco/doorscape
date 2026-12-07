import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export type Suit = '♥' | '♠' | '♣';
export interface Card { id: string; rank: string; suit: Suit }

export const SUIT_NAME: Record<Suit, string> = { '♥': 'hearts', '♠': 'spades', '♣': 'clubs' };
export const TARGET = 30;

export const cards: Card[] = [
  ['A', '♥'], ['4', '♠'], ['Q', '♣'], ['6', '♥'], ['8', '♠'], ['3', '♥'], ['7', '♠'],
  ['K', '♣'], ['9', '♥'], ['2', '♠'], ['5', '♥'], ['4', '♣'], ['10', '♠'], ['7', '♥'],
].map(([rank, suit]) => ({ id: `${rank}${suit}`, rank, suit: suit as Suit }));

export function value(card: Card) {
  if (card.rank === 'A') return 1;
  if (['J', 'Q', 'K'].includes(card.rank)) return null;
  return Number(card.rank);
}

/** Returns a message explaining why the hand fails, or null when it opens the vault. */
export function judge(hand: Card[]) {
  if (hand.length !== 5) return 'A poker hand has exactly five cards.';
  if (hand.some((c) => value(c) === null)) return 'Picture cards (J, Q, K) are not allowed at this table.';
  if (new Set(hand.map((c) => c.suit)).size !== 1) return "That's not a flush: all five cards must share a suit.";
  const total = hand.reduce((sum, c) => sum + (value(c) ?? 0), 0);
  if (total !== TARGET) return `That flush is worth ${total}, not ${TARGET}.`;
  return null;
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'The exit is a vault door with a card reader.' },
  { id: 'east', direction: 'East', name: 'House rules', description: 'A framed list of the table rules.' },
  { id: 'south', direction: 'South', name: 'Chip wall', description: 'Stacks of poker chips and a neon sign.' },
  { id: 'west', direction: 'West', name: 'Poker table', description: 'Fourteen cards are spread face up on the felt.' },
];

export const objects: RoomObject[] = [
  { id: 'table', wallId: 'west', label: 'Poker table', title: 'Poker table', text: 'Pick five cards to make the hand the house asks for.' },
  { id: 'rules', wallId: 'east', label: 'House rules', title: 'House rules', text: '"Only a FLUSH worth exactly 30 opens the vault. Aces count 1. Number cards count their number. No picture cards."' },
];

export const objective = 'Build the exact poker hand the house rules ask for.';

export const hints = [
  'A flush means all five cards share the same suit.',
  'Spades have exactly five number cards. Add them up: is it 30?',
  'Hearts have six number cards. Leave out the one that brings the total to 30.',
];

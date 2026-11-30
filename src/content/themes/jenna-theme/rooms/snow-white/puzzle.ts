import type { RoomPuzzle } from '@/game/puzzles/RoomPuzzle';

export const snowWhitePuzzle = {
  id: 'the-mirrors-hidden-name',
  roomId: 'snow-white',
  completionHref: '/themes/jenna-theme',
  title: 'The Mirror’s Hidden Name',
  instructions: 'Search for the marked objects to gather the letters. The mirror tells you how to arrange them.',
  steps: [
    {
      id: 'entrance-songbird', wallId: 'north', objectName: 'Songbird on the tree stump',
      hotspot: { x: 14, y: 62 }, label: 'Inspect the songbird perched on the tree stump',
      title: 'The songbird', clue: 'OW',
      discoveryText: 'The songbird’s trilling note curls into two letters: O, then W. Keep them together.',
    },
    {
      id: 'forest-birdhouse', wallId: 'east', objectName: 'Birdhouse by the forest window',
      hotspot: { x: 86, y: 27 }, label: 'Inspect the birdhouse beside the forest window',
      title: 'The birdhouse', clue: 'S',
      discoveryText: 'The birdhouse’s shadow stretches into the letter S across the snowy wall.',
    },
    {
      id: 'cottage-teacup', wallId: 'south', objectName: 'Blue teacup on the cottage shelf',
      hotspot: { x: 82, y: 35 }, label: 'Inspect the blue teacup on the cottage shelf',
      title: 'The blue teacup', clue: 'N',
      discoveryText: 'A bright reflection in the blue teacup’s rim forms the letter N.',
    },
    {
      id: 'magic-mirror', wallId: 'west', objectName: 'Magic mirror',
      hotspot: { x: 50, y: 46 }, label: 'Inspect the magic mirror',
      title: 'The magic mirror', clue: 'Read the east clue first, then south, then north.',
      discoveryText: 'The mirror offers no letter, only an instruction: “Read the east clue first, then the south clue, then the north clue. Let the letters speak my hidden name.”',
    },
  ],
  finalPrompt: 'What name do the letters from the clues spell?',
  finalInteraction: {
    wallId: 'north', objectName: 'Cottage door lock',
    hotspot: { x: 41, y: 55 }, label: 'Try the cottage door lock to enter the hidden name',
  },
  acceptedAnswers: ['snow'],
  hints: [
    'All four walls have a marked object. The order you visit them does not have to be the answer order.',
    'One object gives two letters. Keep that pair together when you arrange the clues.',
    'Take S from the east, N from the south, and OW from the north—in that order.',
  ],
} as const satisfies RoomPuzzle;

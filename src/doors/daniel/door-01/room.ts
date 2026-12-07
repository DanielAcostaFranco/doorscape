import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import type { Jersey } from './puzzle';

export const room = {
  id: 'daniel-theme-room-01',
  doorId: 'daniel-01',
  title: 'The Locker Room',
  tagline: 'The game is over, the lights are on, and the exit is padlocked.',
};

export const lockerNames = ['RIVERA', 'COACH', 'OKAFOR', 'TANAKA', 'SPARE'];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A steel door with a heavy three-dial combination lock.' },
  { id: 'east', direction: 'East', name: 'Jersey rail', description: 'Five game jerseys hung up backwards: you can only see names and numbers.' },
  { id: 'south', direction: 'South', name: "Coach's whiteboard", description: 'Half-erased plays, marker smudges and a starting lineup.' },
  { id: 'west', direction: 'West', name: 'Lockers and bench', description: 'A row of dented lockers with name plates, and a bench covered in gear.' },
];

export function objectsFor(roster: Jersey[]): RoomObject[] {
  return [
    { id: 'padlock', wallId: 'north', label: 'Combination lock', title: 'Combination lock', text: 'Three brass dials. Drag a dial in a circle to turn it, or use the buttons.' },
    { id: 'calendar', wallId: 'north', label: 'Calendar', title: 'Team calendar', text: 'Game days circled in red. The 7th is crossed out: "rained off".' },
    { id: 'clock', wallId: 'north', label: 'Clock', title: 'Wall clock', text: 'It stopped at 4:20. Probably just a dead battery.' },
    ...roster.map((j) => ({ id: j.id, wallId: 'east', label: `${j.name} jersey`, title: `${j.name} #${j.number}`, text: `The back reads ${j.name} ${j.number}. The front is facing the wall.` })),
    { id: 'whiteboard', wallId: 'south', label: 'Whiteboard', title: 'Starting lineup', text: 'Three shapes left to right: a triangle, a star and a circle, with an arrow to the word EXIT. Older plays are smudged around them.' },
    { id: 'poster', wallId: 'south', label: 'Team poster', title: 'Team poster', text: '"#10 — SEASON MVP". Nice, but nobody on the rail wears 10.' },
    ...lockerNames.map((name, i) => ({ id: `locker-${i + 1}`, wallId: 'west', label: `${name} locker`, title: `${name} locker`, text: '' })),
    { id: 'bag', wallId: 'west', label: 'Sports bag', title: 'Sports bag', text: 'A red sports bag in the coach’s locker.' },
    { id: 'coach-note', wallId: 'west', label: "Coach's note", title: "Coach's note", text: '"Locked the exit so nobody sneaks out early. The starting lineup opens it. Every player knows which patch is theirs: it’s on the FRONT of the shirt."' },
  ];
}

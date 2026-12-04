import type { StaticImageData } from 'next/image';

import wall1Entrance from './rooms/haunted-manor/haunted-manor-wall-1-entrance.jpeg';
import wall2MoonlitWindow from './rooms/haunted-manor/haunted-manor-wall-2-moonlit-window.jpeg';
import wall3InvestigationDesk from './rooms/haunted-manor/haunted-manor-wall-3-investigation-desk.jpeg';
import wall4VictorianParlor from './rooms/haunted-manor/haunted-manor-wall-4-victorian-parlor.jpeg';

export interface BostonRoomWall {
  name: string;
  image: StaticImageData;
}

export interface BostonRoom {
  id: string;
  name: string;
  subtitle: string;
  walls: readonly BostonRoomWall[];
}

export function room(definition: BostonRoom): BostonRoom {
  return definition;
}

export const hauntedManor = room({
  id: 'haunted-manor',
  name: 'The Haunted Manor',
  subtitle: 'Explore an abandoned Victorian mansion hiding a mysterious disappearance.',
  walls: [
    { name: 'Entrance', image: wall1Entrance },
    { name: 'Moonlit window', image: wall2MoonlitWindow },
    { name: 'Investigation desk', image: wall3InvestigationDesk },
    { name: 'Victorian parlor', image: wall4VictorianParlor },
  ],
});

export const rooms: readonly BostonRoom[] = [hauntedManor];

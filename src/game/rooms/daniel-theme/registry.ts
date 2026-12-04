import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

/** Playable rooms by door ID. Each room is code-split so only the current one loads. */
export const danielRooms: Record<string, ComponentType> = {
  'daniel-01': dynamic(() => import('./room-01/LockerRoom')),
  'door-101': dynamic(() => import('./door-101/House')),
  'daniel-02': dynamic(() => import('./room-02/GiantSimon')),
  'daniel-03': dynamic(() => import('./room-03/TrophyRoom')),
  'daniel-04': dynamic(() => import('./room-04/Arcade')),
  'daniel-05': dynamic(() => import('./room-05/WeightRoom')),
  'daniel-06': dynamic(() => import('./room-06/RollTheDice')),
  'daniel-07': dynamic(() => import('./room-07/TacticsBoard')),
  'daniel-08': dynamic(() => import('./room-08/RetroConsole')),
  'daniel-09': dynamic(() => import('./room-09/Referee')),
  'daniel-10': dynamic(() => import('./room-10/DominoChain')),
  'daniel-11': dynamic(() => import('./room-11/StadiumLights')),
  'daniel-12': dynamic(() => import('./room-12/PokerFace')),
  'daniel-13': dynamic(() => import('./room-13/PenaltyShootout')),
  'daniel-14': dynamic(() => import('./room-14/TiltMaze')),
  'daniel-15': dynamic(() => import('./room-15/BoxingRing')),
  'daniel-16': dynamic(() => import('./room-16/Checkmate')),
  'daniel-17': dynamic(() => import('./room-17/JerseyNumbers')),
  'daniel-18': dynamic(() => import('./room-18/ColorCube')),
  'daniel-19': dynamic(() => import('./room-19/MovingHoop')),
  'daniel-20': dynamic(() => import('./room-20/GrandArena')),
};

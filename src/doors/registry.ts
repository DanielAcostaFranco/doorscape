import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

/**
 * Every playable door, by door ID. Each door lives in the folder of the team member who owns it:
 * src/doors/<member>/door-NN/ (3D room + its data). Door 21, the finale, belongs to the whole team.
 * Each room is code-split so only the current one loads.
 */
export const doorRooms: Record<string, ComponentType> = {
  'daniel-01': dynamic(() => import('./daniel/door-01/LockerRoom')), // Daniel
  'daniel-02': dynamic(() => import('./jenna/door-02/GiantSimon')), // Jenna
  'daniel-03': dynamic(() => import('./brynlee/door-03/TrophyRoom')), // Brynlee
  'daniel-04': dynamic(() => import('./andrew/door-04/Arcade')), // Andrew
  'daniel-05': dynamic(() => import('./boston/door-05/WeightRoom')), // Boston
  'boston-05': dynamic(() => import('./boston/door-05/WeightRoom')), // Boston mystery theme
  'daniel-06': dynamic(() => import('./boston/door-06/RollTheDice').then((room) => room.LegacySeance)), // Boston
  'boston-06': dynamic(() => import('./boston/door-06/RollTheDice')),
  'daniel-07': dynamic(() => import('./andrew/door-07/TacticsBoard')), // Andrew
  'daniel-08': dynamic(() => import('./brynlee/door-08/RetroConsole')), // Brynlee
  'daniel-09': dynamic(() => import('./jenna/door-09/Referee')), // Jenna
  'daniel-10': dynamic(() => import('./daniel/door-10/DominoChain')), // Daniel
  'daniel-11': dynamic(() => import('./daniel/door-11/StadiumLights')), // Daniel
  'daniel-12': dynamic(() => import('./jenna/door-12/PokerFace')), // Jenna
  'daniel-13': dynamic(() => import('./brynlee/door-13/PenaltyShootout')), // Brynlee
  'daniel-14': dynamic(() => import('./andrew/door-14/TiltMaze')), // Andrew
  'daniel-15': dynamic(() => import('./boston/door-15/HiddenArchive').then((room) => room.LegacyArchive)), // Boston
  'boston-15': dynamic(() => import('./boston/door-15/HiddenArchive')),
  'daniel-16': dynamic(() => import('./boston/door-16/ManorWitness').then((room) => room.LegacyManorWitness)), // Boston
  'boston-16': dynamic(() => import('./boston/door-16/ManorWitness')),
  'daniel-17': dynamic(() => import('./andrew/door-17/JerseyNumbers')), // Andrew
  'daniel-18': dynamic(() => import('./brynlee/door-18/ColorCube')), // Brynlee
  'daniel-19': dynamic(() => import('./jenna/door-19/MovingHoop')), // Jenna
  'daniel-20': dynamic(() => import('./daniel/door-20/GrandArena')), // Daniel
  'daniel-21': dynamic(() => import('./team/door-21/House')), // Team: the final door
};

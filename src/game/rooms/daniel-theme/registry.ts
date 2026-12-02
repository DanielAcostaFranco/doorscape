import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

/** Playable rooms by door ID. Each room is code-split so only the current one loads. */
export const danielRooms: Record<string, ComponentType> = {
  'daniel-01': dynamic(() => import('./room-01/LockerRoom')),
};

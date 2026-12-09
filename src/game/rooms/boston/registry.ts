import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

export const bostonRooms: Record<string, ComponentType> = {
  'boston-02': dynamic(() => import('./room-02/WidowsConservatory')),
};

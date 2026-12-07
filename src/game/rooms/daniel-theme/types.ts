/** Patch shapes used on jerseys and symbols across several doors. */
export type Shape = 'star' | 'circle' | 'triangle' | 'square';

export type WallDirection = 'North' | 'East' | 'South' | 'West';

export interface RoomWall {
  id: string;
  direction: WallDirection;
  name: string;
  description: string;
}

/** Something the player can inspect. Every object is reachable from the 3D view and from a keyboard list. */
export interface RoomObject {
  id: string;
  wallId: string;
  label: string;
  title: string;
  text: string;
}

export const ROOM_SIZE = 8;
export const ROOM_HEIGHT = 4;
export const HALF = ROOM_SIZE / 2;

/** Position and rotation that put a child group flat against a wall, facing into the room. */
export const wallPoses = {
  North: { position: [0, 0, -HALF], rotation: [0, 0, 0] },
  East: { position: [HALF, 0, 0], rotation: [0, -Math.PI / 2, 0] },
  South: { position: [0, 0, HALF], rotation: [0, Math.PI, 0] },
  West: { position: [-HALF, 0, 0], rotation: [0, Math.PI / 2, 0] },
} as const satisfies Record<WallDirection, { position: [number, number, number]; rotation: [number, number, number] }>;

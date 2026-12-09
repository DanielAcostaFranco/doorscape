import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import type { Shape } from '@/game/rooms/daniel-theme/types';

export type Stage = 'memory' | 'glory' | 'laser' | 'shot';
export const STAGES: Stage[] = ['memory', 'glory', 'laser', 'shot'];
export const STAGE_NAME: Record<Stage, string> = { memory: 'Memory', glory: 'Glory', laser: 'Light', shot: 'Final shot' };

export const SIMON_LENGTH = 6;

/** Championship banners on the west wall, left to right. */
export const banners: { shape: Shape; symbol: string; titles: number }[] = [
  { shape: 'circle', symbol: '●', titles: 1 },
  { shape: 'square', symbol: '■', titles: 9 },
  { shape: 'triangle', symbol: '▲', titles: 4 },
  { shape: 'star', symbol: '★', titles: 7 },
];

/** The lineup from Door 01 (triangle, star, circle), then the shape that is left over. */
export const GLORY_ORDER: Shape[] = ['triangle', 'star', 'circle', 'square'];
export const GLORY_CODE = GLORY_ORDER.map((shape) => banners.find((b) => b.shape === shape)!.titles);

export const FINAL_DISTANCE = [6];

/* Laser grid: the emitter fires right from (0,0). Mirrors toggle between "/" and "\". */
export type Mirror = { x: number; y: number };
export const MIRRORS: Mirror[] = [{ x: 2, y: 0 }, { x: 2, y: 2 }, { x: 5, y: 2 }, { x: 4, y: 0 }];
export const START_TILT: ('/' | '\\')[] = ['\\', '\\', '/', '/'];
export const TARGET = { x: 5, y: -1 };

/** Follows the beam across the grid. Returns the points it passes and whether it reached the target. */
export function trace(tilts: ('/' | '\\')[]) {
  let x = 0; let y = 0; let dx = 1; let dy = 0;
  const points: [number, number][] = [[0, 0]];
  for (let step = 0; step < 30; step += 1) {
    x += dx; y += dy;
    if (x === TARGET.x && y === TARGET.y) { points.push([x, y]); return { points, hit: true }; }
    if (x < -1 || x > 7 || y < -2 || y > 3) { points.push([x, y]); return { points, hit: false }; }
    const m = MIRRORS.findIndex((mm) => mm.x === x && mm.y === y);
    if (m >= 0) {
      points.push([x, y]);
      if (tilts[m] === '/') [dx, dy] = [dy, dx];
      else [dx, dy] = [-dy, -dx];
    }
  }
  return { points, hit: false };
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The Grand Exit', description: 'The last door. Four locks: Memory, Glory, Light and the Final shot.' },
  { id: 'east', direction: 'East', name: 'Memory', description: 'The giant Simon is back. The crowd is waiting for the referee’s whistle.' },
  { id: 'south', direction: 'South', name: 'Final shot', description: 'A hoop, a ball and a cheat sheet you have seen before.' },
  { id: 'west', direction: 'West', name: 'Glory & Light', description: 'Championship banners, a code panel, and a laser rig with mirrors.' },
];

export const objects: RoomObject[] = [
  { id: 'simon', wallId: 'east', label: 'Giant Simon', title: 'Memory', text: `A ${SIMON_LENGTH}-step sequence. It only starts when someone blows the referee's whistle at it.` },
  { id: 'whistle-bench', wallId: 'east', label: 'Whistle', title: 'Referee whistle', text: 'A whistle on the bench.' },
  { id: 'panel', wallId: 'west', label: 'Glory panel', title: 'Glory', text: '"Enter our titles in the order of the very first lineup you ever saw in this arena. The shape that was not in it goes last."' },
  { id: 'banners', wallId: 'west', label: 'Banners', title: 'Championship banners', text: 'Left to right: ● 1 title, ■ 9 titles, ▲ 4 titles, ★ 7 titles.' },
  { id: 'laser', wallId: 'west', label: 'Laser rig', title: 'Light', text: 'Plug the laser in (drag the plug to the socket), then click mirrors to flip them until the beam hits the sensor.' },
  { id: 'hoop', wallId: 'south', label: 'Hoop', title: 'Final shot', text: 'One basket from 6 metres, on a swaying hoop.' },
  { id: 'sheet', wallId: 'south', label: 'Cheat sheet', title: "Coach's cheat sheet", text: 'At 55°: 4 m → 7.2, 5 m → 7.8, 6 m → 8.5, 7 m → 9.0.' },
];

export const objective = 'Open all four locks on the Grand Exit: Memory, Glory, Light, and the Final shot.';

export const hints = [
  'Each wall is a lock. Memory needs the referee whistle (from Door 09, or on the bench) used on the Simon wall.',
  'Glory: the very first lineup was on the whiteboard in Door 01: triangle, star, circle. Square goes last → 4 7 1 9. Light: plug in the laser, then flip the mirrors.',
  'Light: the beam must go right, up, right, then down to the sensor (first mirror "/", second "/", third "\\"). Final shot: drag from the ball to the rim and lead the sliding hoop a little.',
];

import { landing, TOLERANCE } from './room';

export const SHOT_ANGLE = 55;
export const FLIGHT_TIME = 0.9;
export const RIM_Y = 2.5;
export const railX = (distance: number) => (distance - 5.5) * 1.6;
export const sway = (now: number) => Math.sin((now / 1000) * 1.2) * 0.5;

export interface ShotInput {
  control: 'notes' | 'aim';
  distance: number;
  angle: number;
  power: number;
  at: number;
  aimX?: number;
  aimY?: number;
}

function powerFor(target: number) {
  let best = 5;
  for (let p = 5; p <= 12; p += 0.01) if (Math.abs((landing(SHOT_ANGLE, p) ?? -9) - target) < Math.abs((landing(SHOT_ANGLE, best) ?? -9) - target)) best = p;
  return Number(best.toFixed(2));
}

/** The notes puzzle uses the player's settings; only the Arena's drag controls calculate power. */
export function resolveShot(input: ShotInput) {
  const aimed = input.control === 'aim';
  const angle = aimed ? SHOT_ANGLE : input.angle;
  const power = aimed && input.aimY !== undefined ? powerFor(input.distance + (input.aimY - RIM_Y) * 1.2) : input.power;
  const land = landing(angle, power);
  const deep = aimed && input.aimY !== undefined
    ? Math.abs(input.aimY - RIM_Y) <= 0.4
    : land !== null && Math.abs(land - input.distance) <= TOLERANCE;
  const aimX = aimed ? input.aimX ?? null : null;
  let closest = Infinity;
  if (aimX !== null) for (let t = 0; t <= FLIGHT_TIME; t += 0.05) closest = Math.min(closest, Math.abs(aimX - (railX(input.distance) + sway(input.at + t * 1000))));
  const wide = aimX !== null && closest > 0.5;
  return { angle, power, land, aimX, wide, made: deep && !wide };
}

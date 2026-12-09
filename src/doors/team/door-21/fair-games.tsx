'use client';

import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useRef, useState, type MutableRefObject, type ReactNode } from 'react';
import { Vector3, type Group, type Object3D } from 'three';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { useHold } from '@/game/rooms/daniel-theme/engine/interact';
import type { Vec3 } from '@/game/rooms/daniel-theme/kit';

/* Real fair games: the player aims with the mouse and throws with a power meter (hold, then let go).
   Everything here lives in wall-local coordinates (inside an OnWall group). */

/** The natural wobble of a hand holding a dart or a gun. */
export function sway(t: number, amount: number): [number, number] {
  return [(Math.sin(t * 1.3) * 0.75 + Math.sin(t * 3.1) * 0.25) * amount, (Math.cos(t * 1.1) * 0.75 + Math.sin(t * 2.3) * 0.25) * amount];
}

const now = () => performance.now() / 1000;

/** An invisible plane that turns pointer positions into wall-local aim points. */
function AimPlane({ position, size, rotation, onAim, handlers, onClick }: {
  position: Vec3; size: [number, number]; rotation?: Vec3; onAim: (p: Vector3) => void;
  handlers?: { onPointerDown: (e: ThreeEvent<PointerEvent>) => void; onPointerUp: (e: ThreeEvent<PointerEvent>) => void; onPointerLeave: () => void };
  onClick?: () => void;
}) {
  const ref = useRef<Object3D>(null);
  const toLocal = (e: ThreeEvent<PointerEvent>) => {
    const root = ref.current?.parent;
    if (!root) return null;
    return root.worldToLocal(e.point.clone());
  };
  return (
    <mesh
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerMove={(e) => { e.stopPropagation(); const p = toLocal(e); if (p) onAim(p); }}
      onPointerDown={(e) => { e.stopPropagation(); const p = toLocal(e); if (p) onAim(p); handlers?.onPointerDown(e); onClick?.(); }}
      onPointerUp={(e) => { e.stopPropagation(); handlers?.onPointerUp(e); }}
      onPointerLeave={() => handlers?.onPointerLeave()}
    >
      <planeGeometry args={size} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** A ring-shaped sight that sits on the target plane and sways with the hand. */
function Crosshair({ aim, amount, z, color = '#ffd34d', size = 0.09 }: { aim: MutableRefObject<Vector3>; amount: number; z: number; color?: string; size?: number }) {
  const ref = useRef<Group>(null);
  useFrame(() => {
    if (!ref.current) return;
    const [sx, sy] = sway(now(), amount);
    ref.current.position.set(aim.current.x + sx, aim.current.y + sy, z);
  });
  return (
    <group ref={ref}>
      <mesh><ringGeometry args={[size * 0.75, size, 28]} /><meshBasicMaterial color={color} transparent opacity={0.9} /></mesh>
      <mesh><circleGeometry args={[size * 0.15, 12]} /><meshBasicMaterial color={color} /></mesh>
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((r) => <mesh key={r} rotation={[0, 0, r]} position={[Math.cos(r) * size * 1.25, Math.sin(r) * size * 1.25, 0]}><planeGeometry args={[size * 0.5, size * 0.12]} /><meshBasicMaterial color={color} /></mesh>)}
    </group>
  );
}

interface Flight { from: Vector3; to: Vector3; t0: number; dur: number; arc: number; done: () => void }

/** Moves `obj` along an arc from `from` to `to`; calls `done` on arrival. */
function useFlight() {
  const flight = useRef<Flight | null>(null);
  const obj = useRef<Group>(null);
  const [flying, setFlying] = useState(false);
  useFrame(() => {
    const f = flight.current;
    if (!f || !obj.current) return;
    const k = Math.min((now() - f.t0) / f.dur, 1);
    obj.current.position.lerpVectors(f.from, f.to, k);
    obj.current.position.y += Math.sin(Math.PI * k) * f.arc;
    if (k >= 1) { flight.current = null; setFlying(false); f.done(); }
  });
  const launch = (from: Vector3, to: Vector3, dur: number, arc: number, done: () => void) => {
    flight.current = { from, to, t0: now(), dur, arc, done };
    setFlying(true);
  };
  return { obj, flying, launch };
}

/* ------------------------------------------------------------------ */
/* Balloon darts                                                       */
/* ------------------------------------------------------------------ */

export interface Balloon { position: Vec3; color: string }

function DartMesh({ color = '#e5484d' }: { color?: string }) {
  // Points along -z (towards the wall).
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <mesh><cylinderGeometry args={[0.012, 0.012, 0.22, 8]} /><meshStandardMaterial color="#c0c6cf" /></mesh>
      <mesh position={[0, 0.14, 0]}><coneGeometry args={[0.012, 0.06, 8]} /><meshStandardMaterial color="#6b6f80" /></mesh>
      {[0, Math.PI / 2].map((r) => <mesh key={r} position={[0, -0.11, 0]} rotation={[0, r, 0]}><boxGeometry args={[0.08, 0.07, 0.003]} /><meshStandardMaterial color={color} /></mesh>)}
    </group>
  );
}

/**
 * Aim at the balloon board with the mouse, hold to build up the throw, let go.
 * Too little power and the dart drops low (or falls short); too much and it flies high.
 */
export function DartGame({ active, balloons, popped, onPop, renderBalloon }: {
  active: boolean; balloons: Balloon[]; popped: number[]; onPop: (i: number) => void; renderBalloon: (b: Balloon) => ReactNode;
}) {
  const aim = useRef(new Vector3(0, 2.0, 0.3));
  const { obj, flying, launch } = useFlight();
  const [stuck, setStuck] = useState<Vec3[]>([]);
  const throwDart = (power: number) => {
    if (flying) return;
    const [sx, sy] = sway(now(), 0.06);
    const from = new Vector3(aim.current.x * 0.3, 1.35, 1.9);
    if (power < 0.3) {
      // Not enough: the dart drops onto the counter.
      launch(from, new Vector3(aim.current.x * 0.6, 1.0, 1.05), 0.45, 0.15, () => sfx('drop'));
      return;
    }
    const to = new Vector3(aim.current.x + sx, aim.current.y + sy + (power - 0.7) * 1.1, 0.22);
    launch(from, to, 0.38, 0.18, () => {
      const hit = balloons.findIndex((b, i) => !popped.includes(i) && Math.hypot(b.position[0] - to.x, b.position[1] - to.y) < 0.18);
      if (hit >= 0) { onPop(hit); return; }
      const onBoard = Math.abs(to.x) < 1.8 && Math.abs(to.y - 2.0) < 0.95;
      if (onBoard) { sfx('wood'); setStuck((s) => [...s.slice(-7), [to.x, to.y, 0.09]]); } else sfx('drop');
    });
  };
  const hold = useHold({ ms: 1100, pingPong: true, label: 'Power', onRelease: (p) => { if (active) throwDart(p); } });
  return (
    <>
      {balloons.map((b, i) => (popped.includes(i)
        ? <mesh key={i} position={b.position}><boxGeometry args={[0.08, 0.05, 0.02]} /><meshStandardMaterial color={b.color} /></mesh>
        : <group key={i} position={b.position}>{renderBalloon(b)}</group>))}
      {stuck.map((p, i) => <group key={i} position={p}><DartMesh color={['#e5484d', '#2d8fd8', '#f2d23a'][i % 3]} /></group>)}
      {active && (
        <>
          <AimPlane position={[0, 2.0, 0.3]} size={[3.8, 2.1]} onAim={(p) => aim.current.set(p.x, p.y, 0.3)} handlers={hold} />
          <Crosshair aim={aim} amount={0.06} z={0.32} />
        </>
      )}
      <group ref={obj} visible={flying}><DartMesh /></group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Milk bottles                                                        */
/* ------------------------------------------------------------------ */

/** Pyramid of six bottles on the stand: bottom row 0-2, middle 3-4, top 5. */
const BOTTLE_SPOTS: [number, number][] = [[-0.17, 0], [0, 0], [0.17, 0], [-0.085, 0.32], [0.085, 0.32], [0, 0.64]];
const SUPPORTS: Record<number, number[]> = { 3: [0, 1], 4: [1, 2], 5: [3, 4] };

/**
 * Aim at the pyramid, hold to build up the throw, let go. A good hard hit low in the middle brings
 * the whole pyramid down; a hit on the side only takes those bottles (and whatever stood on them).
 */
export function BottleGame({ active, standTop, standZ, renderBottle, onAllDown }: {
  active: boolean; standTop: number; standZ: number; renderBottle: () => ReactNode; onAllDown: () => void;
}) {
  const aim = useRef(new Vector3(0, standTop + 0.3, standZ + 0.35));
  const { obj, flying, launch } = useFlight();
  const [down, setDown] = useState<number[]>([]);
  const fallen = useRef<Record<number, { t0: number; dir: number }>>({});
  const bottleRefs = useRef<(Group | null)[]>([]);
  useFrame(() => {
    Object.entries(fallen.current).forEach(([k, f]) => {
      const g = bottleRefs.current[Number(k)];
      if (!g) return;
      const t = Math.min((now() - f.t0) / 0.45, 1);
      const [bx, by] = BOTTLE_SPOTS[Number(k)];
      g.rotation.x = -t * 1.45;
      g.rotation.z = f.dir * t * 0.6;
      g.position.set(bx + f.dir * t * 0.25, standTop + by * (1 - t) + 0.02, standZ - t * 0.2);
    });
  });
  const knock = (hitList: number[]) => {
    const next = new Set([...down, ...hitList]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const [k, sup] of Object.entries(SUPPORTS)) {
        if (!next.has(Number(k)) && sup.some((s) => next.has(s))) { next.add(Number(k)); changed = true; }
      }
    }
    const fresh = [...next].filter((k) => !down.includes(k));
    fresh.forEach((k) => { fallen.current[k] = { t0: now(), dir: BOTTLE_SPOTS[k][0] < 0 ? -1 : BOTTLE_SPOTS[k][0] > 0 ? 1 : (Math.random() < 0.5 ? -1 : 1) }; });
    if (fresh.length) sfx('thud');
    const all = [...next];
    setDown(all);
    if (all.length === BOTTLE_SPOTS.length) window.setTimeout(onAllDown, 500);
  };
  const throwBall = (power: number) => {
    if (down.length === BOTTLE_SPOTS.length) return;
    if (flying) return;
    const [sx, sy] = sway(now(), 0.05);
    const from = new Vector3(aim.current.x * 0.3, 1.4, standZ + 2.2);
    if (power < 0.3) {
      launch(from, new Vector3(aim.current.x * 0.5, 0.06, standZ + 1.0), 0.5, 0.25, () => sfx('bounce'));
      return;
    }
    const to = new Vector3(aim.current.x + sx, aim.current.y + sy + (power - 0.7) * 1.2, standZ);
    launch(from, to, 0.45, 0.25, () => {
      const hits = BOTTLE_SPOTS.map(([bx, by], k) => ({ k, dx: Math.abs(bx - to.x), dy: Math.abs(standTop + by + 0.16 - to.y) }))
        .filter(({ k, dx, dy }) => !down.includes(k) && dx < 0.12 && dy < 0.18)
        .map(({ k }) => k);
      if (!hits.length) { sfx('bounce'); return; }
      // A hard throw into the middle of the bottom row takes its neighbours too.
      const strong = power >= 0.55 && power <= 0.95;
      if (strong && hits.includes(1)) hits.push(0, 2);
      knock(hits);
    });
  };
  const hold = useHold({ ms: 1300, pingPong: true, label: 'Power', onRelease: (p) => { if (active) throwBall(p); } });
  return (
    <>
      {BOTTLE_SPOTS.map(([bx, by], k) => (
        <group key={k} ref={(g) => { bottleRefs.current[k] = g; }} position={[bx, standTop + by, standZ]}>{renderBottle()}</group>
      ))}
      {active && down.length < BOTTLE_SPOTS.length && (
        <>
          <AimPlane position={[0, standTop + 0.5, standZ + 0.35]} size={[2.2, 1.6]} onAim={(p) => aim.current.set(p.x, p.y, standZ + 0.35)} handlers={hold} />
          <Crosshair aim={aim} amount={0.05} z={standZ + 0.36} color="#e5484d" size={0.07} />
        </>
      )}
      <group ref={obj} visible={flying}><mesh><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#f4f4f4" /></mesh></group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shooting gallery                                                    */
/* ------------------------------------------------------------------ */

/** Where target `i` is on the rail at time `t` (seconds). Shared by the drawing and the hit test. */
export function targetX(i: number, count: number, railW: number, t: number) {
  return -railW / 2 + ((t * 0.45 + (i / count) * railW) % railW);
}

/**
 * Aim with the sight and click to fire. The cork takes a moment to arrive, so lead the moving targets.
 */
export function ShooterGame({ active, gun, railY, railW, count, alive, onHit, onMiss }: {
  active: boolean; gun: Vec3; railY: number; railW: number; count: number; alive: (i: number) => boolean; onHit: (i: number) => void; onMiss: () => void;
}) {
  const aim = useRef(new Vector3(0, railY + 0.2, 0.25));
  const { obj, flying, launch } = useFlight();
  const fire = () => {
    if (!active || flying) return;
    sfx('pop');
    const [sx, sy] = sway(now(), 0.035);
    const to = new Vector3(aim.current.x + sx, aim.current.y + sy, 0.22);
    const dur = 0.3;
    launch(new Vector3(gun[0] - 0.35, gun[1] + 0.08, gun[2] - 0.1), to, dur, 0.04, () => {
      const t = now();
      for (let i = 0; i < count; i += 1) {
        if (!alive(i)) continue;
        const x = targetX(i, count, railW, t);
        if (Math.abs(x - to.x) < 0.17 && Math.abs(railY + 0.18 - to.y) < 0.22) { onHit(i); return; }
      }
      onMiss();
    });
  };
  return (
    <>
      {active && (
        <>
          <AimPlane position={[0, 2.1, 0.25]} size={[5.2, 1.6]} onAim={(p) => aim.current.set(p.x, p.y, 0.25)} onClick={fire} />
          <Crosshair aim={aim} amount={0.035} z={0.27} color="#ff5a5a" />
        </>
      )}
      <group ref={obj} visible={flying}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.03, 0.05, 10]} /><meshStandardMaterial color="#c9a066" /></mesh>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hook a duck                                                         */
/* ------------------------------------------------------------------ */

const UP = new Vector3(0, 1, 0);

/** Points a unit-height cylinder group from `a` to `b` (both local). */
function placeStick(g: Group, a: Vector3, b: Vector3) {
  const dir = b.clone().sub(a);
  const len = dir.length();
  g.position.copy(a).add(b).multiplyScalar(0.5);
  g.quaternion.setFromUnitVectors(UP, dir.normalize());
  g.scale.set(1, len, 1);
}

/**
 * A fishing rod over the pond. Move the hook over the water; click to drop it.
 * If a duck's ring is right under the hook at that moment, you catch it.
 */
export function HookGame({ active, waterY, rodBase, rodTip, ducks, onCatch }: {
  active: boolean; waterY: number; rodBase: Vec3; rodTip: Vec3; ducks: MutableRefObject<(Group | null)[]>; onCatch: (i: number) => void;
}) {
  const hook = useRef(new Vector3(0.78, waterY + 0.35, 0));
  const hookObj = useRef<Group>(null);
  const line = useRef<Group>(null);
  const rod = useRef<Group>(null);
  const drop = useRef<number | null>(null);
  const root = useRef<Group>(null);
  const tip = new Vector3(...rodTip);
  useFrame(() => {
    if (rod.current) placeStick(rod.current, new Vector3(...rodBase), tip);
    if (!hookObj.current || !line.current) return;
    let y = waterY + 0.35;
    if (drop.current !== null) {
      const k = (now() - drop.current) / 0.5;
      y = waterY + 0.35 - Math.sin(Math.min(k, 1) * Math.PI) * 0.32;
      if (k >= 1) drop.current = null;
    }
    hookObj.current.position.set(hook.current.x, y, hook.current.z);
    placeStick(line.current, tip, new Vector3(hook.current.x, y + 0.04, hook.current.z));
  });
  const dropHook = () => {
    if (!active || drop.current !== null) return;
    drop.current = now();
    sfx('whoosh');
    window.setTimeout(() => {
      if (!root.current) return;
      const hookWorld = root.current.localToWorld(new Vector3(hook.current.x, waterY, hook.current.z));
      let best = -1; let bestD = 0.14;
      ducks.current.forEach((g, i) => {
        if (!g) return;
        const p = g.getWorldPosition(new Vector3());
        const d = Math.hypot(p.x - hookWorld.x, p.z - hookWorld.z);
        if (d < bestD) { best = i; bestD = d; }
      });
      if (best >= 0) onCatch(best); else sfx('pop');
    }, 250);
  };
  return (
    <group ref={root}>
      {active && (
        <>
          <AimPlane position={[0, waterY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} size={[2.3, 2.3]} onAim={(p) => {
            const r = Math.hypot(p.x, p.z);
            const k = r < 0.5 ? 0.5 / Math.max(r, 0.001) : r > 1.05 ? 1.05 / r : 1;
            hook.current.set(p.x * k, waterY + 0.35, p.z * k);
          }} onClick={dropHook} />
          <group ref={rod}><mesh position={[0, 0, 0]}><cylinderGeometry args={[0.012, 0.022, 1, 8]} /><meshStandardMaterial color="#8a5a34" /></mesh></group>
          <group ref={line}><mesh><cylinderGeometry args={[0.003, 0.003, 1, 4]} /><meshBasicMaterial color="#f6ead2" /></mesh></group>
          <group ref={hookObj}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.035, 0.008, 6, 14, Math.PI * 1.4]} /><meshStandardMaterial color="#c0c6cf" /></mesh>
          </group>
          {/* Shadow of the hook on the water, so you can see where it will land */}
          <HookShadow hook={hook} y={waterY + 0.012} />
        </>
      )}
    </group>
  );
}

function HookShadow({ hook, y }: { hook: MutableRefObject<Vector3>; y: number }) {
  const ref = useRef<Group>(null);
  useFrame(() => { if (ref.current) ref.current.position.set(hook.current.x, y, hook.current.z); });
  return (
    <group ref={ref}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.1, 0.13, 24]} /><meshBasicMaterial color="#1c2850" transparent opacity={0.5} /></mesh>
    </group>
  );
}

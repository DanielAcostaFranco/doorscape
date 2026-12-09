'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useEffect, useRef, useState } from 'react';
import { Matrix4, Plane, Vector3, type Group, type Mesh, type MeshBasicMaterial, type Object3D, type Ray } from 'three';
import { CHEAT_SHEET, COACH_NOTES, G, hints, HOOP_DISTANCES, objective, objects, RELEASE_HEIGHT, RIM_HEIGHT, STREAK, TOLERANCE, walls } from '@/doors/jenna/door-19/room';
import { FLIGHT_TIME, railX, resolveShot, RIM_Y, sway, type ShotInput } from './shot';
import { useCursor } from '@react-three/drei';
import { focusOn, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { focusStore, useStore } from '@/game/rooms/daniel-theme/engine/store';
import { Bleachers, Medal, TeamPoster, Towel, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { Box, ExitDoor, OnWall, PadlockMesh, RoomLights, RoomShell, Sign, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { useCanvasTexture, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import { beep } from '@/game/rooms/daniel-theme/widgets';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';

const palette: Palette = { wall: '#d6dde6', line: '#c4cdd8', band: '#c8433b', stripe: '#ffffff', floor: '#c9925a', ceiling: '#eef2f6', pattern: 'panels', floorSurface: 'court', bandSurface: 'tile' };

/* ---------- Reusable shot widget (also used by the Grand Arena) ---------- */

/** Seconds from release to the rim, and when the shot is scored. */
const RESOLVE_MS = 1350;
const RIM_Z = 0.45;
const RIM_R = 0.23;
/** Where the ball waits in the room, and where it sits (centered, in front of you) once you step up. */
const BALL_SPOT: [number, number, number] = [0, 1.45, 2.6];
// Keep the ball in front of the close-up camera, which sits about 5.2 m from the wall.
const SHOOTER: [number, number, number] = [0, 2.05, 3.3];
const FOCUS_ID = 'hoop-shot';

interface Flight { n: number; made: boolean; wide: boolean; aimX: number | null; land: number | null; distance: number; at: number }

/** Seconds since the last shot was released, or null if none is in the air. */
function sinceShot(flight: Flight | null) {
  return flight ? (performance.now() - flight.at) / 1000 : null;
}
/** The hoop's spot: it waits at the old distance until the ball is through. */
function hoopSpot(hoop: HoopState | undefined, distance: number) {
  const e = sinceShot(hoop?.flight ?? null);
  return hoop?.flight && e !== null && e < RESOLVE_MS / 1000 ? hoop.flight.distance : distance;
}

interface HoopOptions {
  control?: ShotInput['control'];
  distances: number[];
  needed: number;
  onWin: () => void;
  onMiss: (message: string) => void;
  onMake: (streak: number) => void;
}

/** Shot state lives in the room, so closing the panel doesn't lose the streak. */
export function useHoop({ distances, needed, onWin, onMiss, onMake, control = 'aim' }: HoopOptions) {
  const [power, setPower] = useState(7);
  const [angle, setAngle] = useState(45);
  const [streak, setStreak] = useState(0);
  const [shot, setShot] = useState(0);
  const [path, setPath] = useState<[number, number][]>([]);
  const distance = distances[shot % distances.length];

  const [flight, setFlight] = useState<Flight | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  /** Notes mode uses manual settings; the Arena keeps its pointer aiming. */
  function shoot(override?: { power?: number; aimX?: number; aimY?: number }) {
    if (inFlight.current || streak >= needed) return;
    inFlight.current = true;
    const at = performance.now();
    const { angle: useAngle, power: usePower, land, aimX, wide, made } = resolveShot({ control, distance, angle, power: override?.power ?? power, at, aimX: override?.aimX, aimY: override?.aimY });
    setFeedback(null);
    const a = (useAngle * Math.PI) / 180;
    const points: [number, number][] = [];
    for (let t = 0; t < 3; t += 0.02) {
      const x = usePower * Math.cos(a) * t;
      const y = RELEASE_HEIGHT + usePower * Math.sin(a) * t - (G * t * t) / 2;
      points.push([x, y]);
      if (y < 0 || x > 8.5) break;
    }
    setPath(points);
    setFlight((f) => ({ n: (f?.n ?? 0) + 1, made, wide, aimX, land, distance, at }));
    setBusy(true);
    sfx('whoosh');
    // The result lands with the ball: swish or clank at the rim, then the streak updates.
    window.setTimeout(() => sfx(made ? 'swish' : land === null ? 'bounce' : wide ? 'wood' : 'metal'), FLIGHT_TIME * 1000);
    window.setTimeout(() => {
      inFlight.current = false;
      setBusy(false);
      if (made) {
        beep(620, 200);
        const next = streak + 1;
        setStreak(next);
        setFeedback(`Basket! ${next} / ${needed} in a row.`);
        setShot((n) => n + 1);
        if (next >= needed) onWin();
        else onMake(next);
      } else {
        beep(150, 300);
        setStreak(0);
        setShot(0);
        const off = land === null ? 'It never reached the rim.' : land < distance ? `Short by ${(distance - land).toFixed(1)} m.` : `Long by ${(land - distance).toFixed(1)} m.`;
        const why = control === 'notes' ? `${off} Check your angle and power against the coach's notes.` : wide ? 'Wide! The hoop slid away. Aim a little ahead of it.' : land !== null && land > distance ? 'Off the backboard. Aim lower, right at the rim.' : `Clank! ${off} Aim a little higher.`;
        setFeedback(`${why} Streak reset.`);
        onMiss(`${why} The streak resets and the hoop goes back to the start.`);
      }
    }, RESOLVE_MS);
  }

  return { control, angle, setAngle, power, setPower, feedback, streak, needed, distance, path, shoot, flight, busy };
}

export type HoopState = ReturnType<typeof useHoop>;

export function HoopShot({ hoop, onShoot }: { hoop: HoopState; onShoot?: () => void }) {
  const { distance, path } = hoop;
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const scale = w / 8.5;
    const X = (m: number) => 20 + m * scale;
    const Y = (m: number) => h - 12 - m * scale;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#c9925a'; ctx.fillRect(0, h - 12, w, 12);
    ctx.fillStyle = '#ffffff88';
    for (let m = 1; m <= 8; m += 1) { ctx.fillRect(X(m) - 1, h - 12, 2, 6); ctx.fillText(`${m}`, X(m) - 3, h - 1); }
    ctx.fillStyle = '#f3ede3'; ctx.fillRect(X(0) - 4, Y(RELEASE_HEIGHT), 8, RELEASE_HEIGHT * scale);
    ctx.fillStyle = '#fff'; ctx.fillRect(X(distance) + TOLERANCE * scale + 6, Y(RIM_HEIGHT + 1.1), 4, 1.1 * scale);
    ctx.strokeStyle = '#f08a3c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(X(distance - 0.23), Y(RIM_HEIGHT)); ctx.lineTo(X(distance + 0.23), Y(RIM_HEIGHT)); ctx.stroke();
    if (path.length) {
      ctx.strokeStyle = '#ffd2ad'; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
      ctx.beginPath(); path.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); ctx.stroke(); ctx.setLineDash([]);
    }
  }, [path, distance]);

  return (
    <>
      {hoop.control === 'notes' && <>
        <p>Hoop distance: <b>{distance.toFixed(1)} m</b> · Streak {hoop.streak} / {hoop.needed}</p>
        <label className={ui.slider}>Angle: {hoop.angle}°
          <input aria-label="Shot angle" type="range" min={35} max={70} step={1} value={hoop.angle} disabled={hoop.busy} onChange={(e) => hoop.setAngle(Number(e.target.value))} />
        </label>
        <label className={ui.slider}>Power: {hoop.power.toFixed(2)}
          <input aria-label="Shot power" type="range" min={5} max={11} step={0.05} value={hoop.power} disabled={hoop.busy} onChange={(e) => hoop.setPower(Number(e.target.value))} />
        </label>
        <button type="button" className={ui.primary} disabled={hoop.busy || hoop.streak >= hoop.needed} onClick={() => { hoop.shoot(); onShoot?.(); }}>{hoop.busy ? 'Ball in flight…' : 'Shoot'}</button>
        {hoop.feedback && <p role="status">{hoop.feedback}</p>}
      </>}
      <canvas ref={canvas} width={340} height={170} className={ui.miniCanvas} aria-label={`Hoop at ${distance} m. Your last shot is the dashed line.`} />
    </>
  );
}

/* ---------- Room ---------- */

const basketballLeather: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#c96827'; ctx.fillRect(0, 0, w, h);
  for (let row = 0; row < h / 5; row += 1) {
    for (let col = 0; col < w / 5; col += 1) {
      const x = col * 5 + (row % 2) * 2.5;
      const y = row * 5;
      ctx.fillStyle = '#9e471c'; ctx.beginPath(); ctx.arc(x, y, 1.65, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e68b40'; ctx.beginPath(); ctx.arc(x - 0.35, y - 0.45, 1, 0, Math.PI * 2); ctx.fill();
    }
  }
};

function Basketball({ position = [0, 0, 0] }: { position?: Vec3 }) {
  const leather = useCanvasTexture(basketballLeather);
  const r = 0.12;
  return (
    <group position={position} rotation={[0.25, 0.4, -0.3]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[r, 48, 32]} /><meshStandardMaterial map={leather} bumpMap={leather} bumpScale={0.0007} roughness={0.88} /></mesh>
      {[0, Math.PI / 2].map((y) => (
        <mesh key={y} rotation={[0, y, 0]}><torusGeometry args={[r, 0.0022, 8, 64]} /><meshStandardMaterial color="#21160e" roughness={0.95} /></mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * r * 0.52, 0, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[r * Math.sqrt(1 - 0.52 ** 2), 0.002, 8, 64]} /><meshStandardMaterial color="#21160e" roughness={0.95} /></mesh>
      ))}
    </group>
  );
}

export function Hoop({ distance, hoop }: { distance: number; hoop?: HoopState }) {
  const ref = useRef<Group>(null);
  const net = useRef<Group>(null);
  const rim = useRef<Mesh>(null);
  const base = useRef(railX(distance));
  useFrame((_, delta) => {
    if (!ref.current) return;
    base.current += (railX(hoopSpot(hoop, distance)) - base.current) * Math.min(delta * 3, 1);
    ref.current.position.x = base.current + sway(performance.now());
    // The net stretches as the ball drops through; the rim shivers on a clank.
    const e = sinceShot(hoop?.flight ?? null);
    const f = hoop?.flight;
    const swish = f?.made && e !== null && e > FLIGHT_TIME - 0.05 && e < FLIGHT_TIME + 0.5 ? Math.sin(((e - FLIGHT_TIME + 0.05) / 0.55) * Math.PI) : 0;
    if (net.current) { net.current.scale.set(1 - swish * 0.12, 1 + swish * 0.45, 1 - swish * 0.12); }
    const clank = f && !f.made && f.land !== null && e !== null && e > FLIGHT_TIME && e < FLIGHT_TIME + 0.4 ? Math.sin((e - FLIGHT_TIME) * 60) * (1 - (e - FLIGHT_TIME) / 0.4) * 0.08 : 0;
    if (rim.current) rim.current.rotation.z = clank;
  });
  return (
    <>
      <Box size={[6.5, 0.08, 0.08]} position={[0, 3.3, 0.06]} color="#555" />
      <group ref={ref} position={[railX(distance), 0, 0]}>
        {hoop?.control === 'notes' && <Label text={`${distance.toFixed(1)} m`} position={[0, 3.55, 0.18]} size={0.16} color="#263241" />}
        <Box size={[1.6, 1.0, 0.05]} position={[0, 2.9, 0.15]} color="#ffffff" />
        <Box size={[0.6, 0.45, 0.01]} position={[0, 2.75, 0.18]} color="#c8433b" />
        <Box size={[0.06, 0.05, 0.22]} position={[0, RIM_Y, 0.28]} color="#f08a3c" />
        <mesh ref={rim} position={[0, RIM_Y, RIM_Z]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[RIM_R, 0.02, 10, 32]} />
          <meshStandardMaterial color="#f08a3c" />
        </mesh>
        <group ref={net} position={[0, RIM_Y, RIM_Z]}>
          <mesh position={[0, -0.2, 0]}>
            <cylinderGeometry args={[RIM_R, 0.15, 0.4, 16, 1, true]} />
            <meshStandardMaterial color="#ffffff" wireframe />
          </mesh>
        </group>
      </group>
    </>
  );
}

/** Where a pointer ray crosses the hoop's plane (x along the rail, y up the wall). */
function aimOnWall(ray: Ray, parent: Object3D | null) {
  if (!parent) return null;
  parent.updateWorldMatrix(true, false);
  const local = ray.clone().applyMatrix4(new Matrix4().copy(parent.matrixWorld).invert());
  const hit = local.intersectPlane(new Plane(new Vector3(0, 0, 1), -RIM_Z), new Vector3());
  return hit ? { x: Math.max(-3, Math.min(3, hit.x)), y: Math.max(0.5, Math.min(3.8, hit.y)) } : null;
}

/**
 * Click the ball to step up to the line (the camera moves behind it). Then drag from the ball
 * to where you want it to go, the hoop, and let go. The hoop keeps sliding, so lead it a little.
 */
export function ShooterBall({ hoop, disabled, onSetup }: { hoop: HoopState; disabled: boolean; onSetup?: () => void }) {
  const view = useRef<Group>(null);
  const ring = useRef<Mesh>(null);
  const marker = useRef<Group>(null);
  const drag = useRef<{ y: number; aim: { x: number; y: number } | null } | null>(null);
  const [hovered, setHovered] = useState(false);
  const ready = useStore(focusStore)?.id === FOCUS_ID;
  useCursor(hovered && !disabled, ready && hoop.control === 'aim' ? 'grab' : 'pointer');
  useFrame(({ clock }) => {
    if (ring.current) {
      const pulse = (Math.sin(clock.elapsedTime * 4) + 1) / 2;
      ring.current.visible = !ready && !disabled;
      ring.current.scale.setScalar(1 + pulse * 0.25);
      (ring.current.material as MeshBasicMaterial).opacity = 0.3 + pulse * 0.5;
    }
    if (marker.current) {
      const aim = drag.current?.aim;
      marker.current.visible = !!aim;
      if (aim) marker.current.position.set(aim.x, aim.y, RIM_Z + 0.03);
    }
  });

  function start() {
    if (!view.current) return;
    focusOn(FOCUS_ID, view.current, [5.2, 3.6], [0, 0.1, 1]);
    sfx('bounce');
  }

  return (
    <>
      <group ref={view} position={[0, 1.9, 0.3]} />
      {/* A crosshair where you are pointing. */}
      <group ref={marker} visible={false}>
        <mesh><ringGeometry args={[0.13, 0.17, 32]} /><meshBasicMaterial color="#ffd34d" transparent opacity={0.9} toneMapped={false} depthWrite={false} /></mesh>
        <mesh><circleGeometry args={[0.03, 12]} /><meshBasicMaterial color="#ffd34d" toneMapped={false} /></mesh>
      </group>
      {!hoop.busy && (
        <group
          position={ready ? SHOOTER : BALL_SPOT}
          onClick={(e) => { if (disabled) return; e.stopPropagation(); if (hoop.control === 'notes') { onSetup?.(); return; } if (!ready) start(); }}
          onPointerDown={(e) => {
            if (hoop.control === 'notes' || !ready || disabled) return;
            e.stopPropagation();
            (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId);
            drag.current = { y: e.nativeEvent.clientY, aim: null };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            const pulled = drag.current.y - e.nativeEvent.clientY;
            drag.current.aim = pulled > 15 ? aimOnWall(e.ray, e.eventObject.parent) : null;
          }}
          onPointerUp={(e) => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            e.stopPropagation();
            const aim = d.aim ?? aimOnWall(e.ray, e.eventObject.parent);
            if (!aim || d.y - e.nativeEvent.clientY < 15) return;
            hoop.shoot({ aimX: aim.x, aimY: aim.y });
          }}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <Basketball />
          <mesh ref={ring}><torusGeometry args={[0.17, 0.012, 8, 40]} /><meshBasicMaterial color="#ffd34d" transparent opacity={0.6} toneMapped={false} depthWrite={false} /></mesh>
        </group>
      )}
    </>
  );
}

/** Flies the ball from the shooter to the hoop: through the net on a make, off the rim or board on a miss. */
export function FlightBall({ hoop }: { hoop: HoopState }) {
  const ref = useRef<Group>(null);
  const impact = useRef<{ n: number; x: number; y: number; z: number } | null>(null);
  useFrame((_, delta) => {
    const f = hoop.flight;
    const e = sinceShot(f);
    if (!ref.current) return;
    if (!f || e === null || e > 2.1) { ref.current.visible = false; return; }
    ref.current.visible = true;
    ref.current.rotation.x -= delta * 9;
    const hx = railX(f.distance) + sway(performance.now());
    const short = f.land === null || f.land < f.distance;
    // Where the ball meets the hoop: dead center, the front rim, or the backboard.
    const target = f.made
      ? { x: hx, y: RIM_Y + 0.14, z: RIM_Z }
      : f.wide && f.aimX !== null && f.land !== null
        ? { x: f.aimX, y: RIM_Y + 0.35, z: Math.abs(f.aimX - hx) < 0.8 ? 0.3 : 0.15 }
        : f.land === null
        ? { x: hx * 0.7 + SHOOTER[0] * 0.3, y: 1.6, z: 1.3 }
        : short
          ? { x: hx, y: RIM_Y + 0.08, z: RIM_Z + RIM_R + 0.08 }
          : { x: hx, y: RIM_Y + 0.42, z: 0.32 };
    if (e <= FLIGHT_TIME) {
      const u = e / FLIGHT_TIME;
      const apex = f.land === null ? 0.8 : 1.5;
      ref.current.position.set(
        SHOOTER[0] + (target.x - SHOOTER[0]) * u,
        SHOOTER[1] + (target.y - SHOOTER[1]) * u + apex * 4 * u * (1 - u),
        SHOOTER[2] + (target.z - SHOOTER[2]) * u,
      );
      impact.current = { n: f.n, ...target };
      return;
    }
    const hit = impact.current && impact.current.n === f.n ? impact.current : { n: f.n, ...target };
    const after = e - FLIGHT_TIME;
    if (f.made) {
      // Through the hoop (riding along with it inside the net), then a drop to the floor.
      if (after < 0.35) {
        ref.current.position.set(hx, hit.y - (after / 0.35) * 0.55, RIM_Z);
        impact.current = { ...hit, x: hx };
      } else {
        const fall = after - 0.35;
        const y = Math.max(0.12, hit.y - 0.55 - 4.9 * fall * fall);
        ref.current.position.set(hit.x, y, RIM_Z + fall * 0.5);
      }
      return;
    }
    // A miss bounces back out toward the shooter and drops.
    const kick = hit.x >= 0 ? 0.35 : -0.35;
    ref.current.position.set(hit.x + kick * after, Math.max(0.12, hit.y + (short ? 0.9 : 1.6) * after - 4.9 * after * after), hit.z + 1.3 * after);
  });
  return <group ref={ref} visible={false}><Basketball /></group>;
}

/** A brass key. */
function KeyMesh() {
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh position={[0, 0.12, 0]}><torusGeometry args={[0.06, 0.018, 10, 24]} /><meshStandardMaterial color="#e0b23a" metalness={0.85} roughness={0.25} emissive="#5a3d00" /></mesh>
      <mesh position={[0, -0.04, 0]}><cylinderGeometry args={[0.014, 0.014, 0.22, 10]} /><meshStandardMaterial color="#e0b23a" metalness={0.85} roughness={0.25} emissive="#5a3d00" /></mesh>
      {[-0.1, -0.06].map((y) => <Box key={y} size={[0.05, 0.022, 0.02]} position={[0.03, y, 0]} color="#e0b23a" metal={0.85} rough={0.25} />)}
    </group>
  );
}

/** After the third basket a key drops out of the net and lands on the floor below. Click it to take it. */
function KeyDrop({ x, droppedAt, onTake }: { x: number; droppedAt: number; onTake: () => void }) {
  const ref = useRef<Group>(null);
  const glow = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const e = (performance.now() - droppedAt) / 1000;
    const fall = Math.max(0, e - 0.3);
    const y = Math.max(0.06, 2.2 - 4.9 * fall * fall);
    const landed = y <= 0.06;
    const bounce = landed ? Math.abs(Math.sin((fall - 0.62) * 9)) * 0.12 * Math.exp(-(fall - 0.62) * 3) : 0;
    ref.current.position.set(x, y + bounce, landed ? 0.75 : RIM_Z + Math.min(fall, 0.62) * 0.5);
    ref.current.rotation.y = landed ? Math.sin(clock.elapsedTime * 1.5) * 0.3 : e * 8;
    ref.current.rotation.x = landed ? -Math.PI / 2 + 0.25 : 0;
    if (glow.current) {
      glow.current.visible = landed;
      glow.current.position.set(x, 0.015, 0.75);
      glow.current.scale.setScalar(1 + (Math.sin(clock.elapsedTime * 4) + 1) * 0.15);
    }
  });
  return (
    <>
      <mesh ref={glow} rotation={[-Math.PI / 2, 0, 0]} visible={false}><ringGeometry args={[0.18, 0.24, 32]} /><meshBasicMaterial color="#ffd34d" transparent opacity={0.7} toneMapped={false} depthWrite={false} /></mesh>
      <group ref={ref} position={[x, 2.2, RIM_Z]}>
        <Interactive id="exit-key" position={[0, 0, 0]} onSelect={onTake} sound="metal"><KeyMesh /></Interactive>
      </group>
    </>
  );
}

function Scene({ select, solved, distance, streak, hoop, keyDrop, onTakeKey, onUseLock }: { select: (id: string) => void; solved: boolean; distance: number; streak: number; hoop: HoopState; keyDrop: { x: number; at: number } | null; onTakeKey: () => void; onUseLock: (item: string) => boolean }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="stadium" athleticEquipment cabinetDoorsOutward skip={['East', 'South.highL', 'South.sideL', 'North.highL', 'West.sideL', 'West.sideR']} />
      <ExitDoor solved={solved} color="#c8433b" lock={<Interactive id="exit-lock" position={[0, 0, 0]} onUse={onUseLock} sound="metal"><PadlockMesh /></Interactive>} />
      <OnWall dir="North">
        {Array.from({ length: STREAK }, (_, i) => (
          <mesh key={i} position={[-0.3 + i * 0.3, 3.25, 0.05]}><circleGeometry args={[0.1, 20]} /><meshBasicMaterial color={i < streak || solved ? '#3ad27a' : '#333'} toneMapped={false} /></mesh>
        ))}
        <TeamPoster position={[-2.4, 2.2, 0.02]} team="Hoop Dreams" number="23" color="#c8433b" accent="#fff" />
      </OnWall>
      <OnWall dir="East">
        <Interactive id="hoop" position={[0, 0, 0]} onSelect={select}><Hoop distance={distance} hoop={hoop} /></Interactive>
        {Array.from({ length: 4 }, (_, i) => <Label key={i} text={`${4 + i} m`} position={[(4 + i - 5.5) * 1.6, 1.45, 0.05]} size={0.09} color="#c8433b" />)}
        <ShooterBall hoop={hoop} disabled={solved || streak >= STREAK} onSetup={() => select('hoop')} />
        {keyDrop && <KeyDrop x={keyDrop.x} droppedAt={keyDrop.at} onTake={onTakeKey} />}
        <FlightBall hoop={hoop} />
      </OnWall>
      <OnWall dir="South">
        <Sign lines={['BASKET STREAK', `${streak} / ${STREAK}`]} position={[-3.07, 3.05, 0.04]} width={1.3} height={0.55} bg="#263241" fg="#ffd34d" />
        {Array.from({ length: streak }, (_, i) => (
          <group key={i} position={[-3.45 + i * 0.38, 2.3, 0.08]} scale={1.5}>
            <Medal position={[0, 0, 0]} ribbon="#c8433b" label={String(i + 1)} />
          </group>
        ))}
        <Interactive id="sheet" position={[0, 2.0, 0.04]}>
          <Box size={[2.2, 1.9, 0.03]} position={[0, 0, -0.01]} color="#8a5a33" surface="wood" radius={0.02} />
          <Sign lines={["COACH'S NOTES", 'ANGLE: 55°', ...CHEAT_SHEET.map(([d, p]) => `${d} m  →  ${p.toFixed(1)}`), 'Between distances?', 'Average the powers.']} position={[0, -0.05, 0.01]} width={1.9} height={1.6} bg="#ffffff" fg="#222" font="Courier New" />
        </Interactive>
        <Bleachers position={[0, 0, 0.4]} width={2} rows={2} />
      </OnWall>
      <OnWall dir="West">
        {[-1.15, 1.15].map((x) => (
          <group key={x}>
            {[0.22, 0.58].map((z) => <Box key={z} size={[0.05, 1.15, 0.05]} position={[x, 0.575, z]} color="#444" metal={0.6} />)}
          </group>
        ))}
        <Box size={[2.4, 0.06, 0.5]} position={[0, 0.6, 0.4]} color="#555" metal={0.6} />
        <Box size={[2.4, 0.06, 0.5]} position={[0, 1.1, 0.4]} color="#555" metal={0.6} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Basketball key={i} position={[-1 + (i % 4) * 0.66, 0.75 + Math.floor(i / 4) * 0.5, 0.4]} />)}
        <WaterBottle position={[1.6, 0, 0.6]} />
        <Towel position={[2.0, 0, 0.6]} color="#c8433b" />
      </OnWall>
    </>
  );
}

const ITEMS = { 'exit-key': { id: 'exit-key', label: 'Door key', icon: '🗝️' } };

export default function MovingHoop() {
  const puzzle = usePuzzle(19, { par: [120, 300], items: ITEMS, ownLock: true });
  // Three in a row drops a key out of the net. Take it to the padlock on the exit door.
  const [keyDrop, setKeyDrop] = useState<{ x: number; at: number } | null>(null);
  const [won, setWon] = useState(false);
  const hoop = useHoop({
    control: 'notes',
    distances: HOOP_DISTANCES,
    needed: STREAK,
    onMake: (n) => puzzle.say(`Swish! ${n} in a row. The hoop slides to a new spot.`),
    onMiss: (message) => puzzle.fail(message),
    onWin: () => {
      setWon(true);
      puzzle.say('Three in a row!', 'success');
      setKeyDrop({ x: railX(HOOP_DISTANCES[(STREAK - 1) % HOOP_DISTANCES.length]), at: performance.now() });
      window.setTimeout(() => focusStore.set(null), 900);
    },
  });
  const takeKey = () => { setKeyDrop(null); puzzle.addItem('exit-key'); };
  const openLock = (item: string) => {
    if (item !== 'exit-key') return false;
    puzzle.removeItem('exit-key');
    puzzle.solve();
    return true;
  };
  const streak = puzzle.solved || won ? STREAK : hoop.streak;

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      successText="Swish, swish, swish! Three in a row on a moving hoop."
      scene={<Scene select={puzzle.select} solved={puzzle.solved} distance={hoop.distance} streak={streak} hoop={hoop} keyDrop={keyDrop} onTakeKey={takeKey} onUseLock={openLock} />}
      hud={`Streak ${streak} / ${STREAK}`}
      notes={{ sheet: { headline: "Coach's notes", text: COACH_NOTES, signature: 'Coach' } }}
      widgets={{ hoop: () => <HoopShot hoop={hoop} onShoot={puzzle.close} /> }}
    />
  );
}

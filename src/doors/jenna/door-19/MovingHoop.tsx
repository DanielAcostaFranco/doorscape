'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useEffect, useRef, useState } from 'react';
import type { Group } from 'three';
import { CHEAT_SHEET, G, hints, HOOP_DISTANCES, landing, objective, objects, RELEASE_HEIGHT, RIM_HEIGHT, STREAK, TOLERANCE, walls } from '@/doors/jenna/door-19/room';
import { Line, useCursor } from '@react-three/drei';
import { Interactive, Label, useHold } from '@/game/rooms/daniel-theme/engine/interact';
import { Bleachers, Medal, TeamPoster, Towel, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { Box, ExitDoor, OnWall, RoomLights, RoomShell, Sign, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { useCanvasTexture, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import { beep } from '@/game/rooms/daniel-theme/widgets';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';

const palette: Palette = { wall: '#d6dde6', line: '#c4cdd8', band: '#c8433b', stripe: '#ffffff', floor: '#c9925a', ceiling: '#eef2f6', pattern: 'panels', floorSurface: 'court', bandSurface: 'tile' };

/* ---------- Reusable shot widget (also used by the Grand Arena) ---------- */

interface HoopOptions {
  distances: number[];
  needed: number;
  onWin: () => void;
  onMiss: (message: string) => void;
  onMake: (streak: number) => void;
}

/** Shot state lives in the room, so closing the panel doesn't lose the streak. */
export function useHoop({ distances, needed, onWin, onMiss, onMake }: HoopOptions) {
  const [angle, setAngle] = useState(55);
  const [power, setPower] = useState(7);
  const [streak, setStreak] = useState(0);
  const [shot, setShot] = useState(0);
  const [path, setPath] = useState<[number, number][]>([]);
  const distance = distances[shot % distances.length];

  const [flight, setFlight] = useState<{ n: number; made: boolean; land: number | null } | null>(null);

  function shoot(override?: { angle?: number; power?: number }) {
    const useAngle = override?.angle ?? angle;
    const usePower = override?.power ?? power;
    if (override?.power !== undefined) setPower(usePower);
    if (override?.angle !== undefined) setAngle(useAngle);
    const a = (useAngle * Math.PI) / 180;
    const points: [number, number][] = [];
    for (let t = 0; t < 3; t += 0.02) {
      const x = usePower * Math.cos(a) * t;
      const y = RELEASE_HEIGHT + usePower * Math.sin(a) * t - (G * t * t) / 2;
      points.push([x, y]);
      if (y < 0 || x > 8.5) break;
    }
    setPath(points);
    const land = landing(useAngle, usePower);
    const made = land !== null && Math.abs(land - distance) <= TOLERANCE;
    setFlight((f) => ({ n: (f?.n ?? 0) + 1, made, land }));
    sfx('swish');
    if (made) {
      beep(620, 200);
      const next = streak + 1;
      setStreak(next);
      setShot((n) => n + 1);
      if (next >= needed) onWin();
      else onMake(next);
    } else {
      beep(150, 300);
      setStreak(0);
      setShot(0);
      const off = land === null ? 'It never reached the rim.' : land < distance ? `Short by ${(distance - land).toFixed(1)} m.` : `Long by ${(land - distance).toFixed(1)} m.`;
      onMiss(`Clank! ${off} The streak resets and the hoop goes back to the start.`);
    }
  }

  return { angle, setAngle, power, setPower, streak, needed, distance, path, shoot, flight };
}

export type HoopState = ReturnType<typeof useHoop>;

export function HoopShot({ hoop }: { hoop: HoopState }) {
  const { angle, setAngle, power, setPower, distance, path, shoot } = hoop;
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
      <canvas ref={canvas} width={340} height={170} className={ui.miniCanvas} aria-hidden="true" />
      <label className={ui.slider}>Angle: {angle}°<input type="range" min={35} max={70} step={1} value={angle} onChange={(e) => setAngle(Number(e.target.value))} /></label>
      <label className={ui.slider}>Power: {power.toFixed(1)}<input type="range" min={5} max={12} step={0.1} value={power} onChange={(e) => setPower(Number(e.target.value))} /></label>
      <button type="button" className={ui.primary} onClick={() => shoot()}>Shoot</button>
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

function AimGuide({ angle, distance, active }: { angle: number; distance: number; active: boolean }) {
  const radians = angle * Math.PI / 180;
  const targetX = (distance - 5.5) * 1.6 - 0.6;
  const yaw = Math.atan2(-targetX, 2.25);
  const length = active ? 1.25 : 0.65;
  const arc: Vec3[] = Array.from({ length: 25 }, (_, i) => {
    const a = radians * i / 24;
    return [0, Math.sin(a) * 0.48, -Math.cos(a) * 0.48];
  });
  return (
    <group rotation={[0, yaw, 0]}>
      {active && <>
        <Line points={[[0, 0, -0.16], [0, 0, -0.72]]} color="#ffffff" lineWidth={1.5} dashed dashSize={0.05} gapSize={0.04} raycast={() => null} />
        <Line points={arc} color="#ffffff" lineWidth={2} raycast={() => null} />
      </>}
      <group rotation={[radians, 0, 0]}>
        <Line points={[[0, 0, -0.16], [0, 0, -length]]} color="#352511" lineWidth={active ? 8 : 6} raycast={() => null} />
        <Line points={[[0, 0, -0.16], [0, 0, -length]]} color="#ffd34d" lineWidth={active ? 4 : 3} raycast={() => null} />
        <mesh position={[0, 0, -length]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}><coneGeometry args={[0.045, 0.13, 16]} /><meshBasicMaterial color="#ffd34d" toneMapped={false} /></mesh>
      </group>
    </group>
  );
}

export function Hoop({ distance }: { distance: number }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const target = (distance - 5.5) * 1.6;
    ref.current.position.x += (target - ref.current.position.x) * Math.min(delta * 3, 1);
  });
  return (
    <>
      <Box size={[6.5, 0.08, 0.08]} position={[0, 3.3, 0.06]} color="#555" />
      <group ref={ref} position={[0, 0, 0]}>
        <Box size={[1.6, 1.0, 0.05]} position={[0, 2.9, 0.15]} color="#ffffff" />
        <Box size={[0.6, 0.45, 0.01]} position={[0, 2.75, 0.18]} color="#c8433b" />
        <mesh position={[0, 2.5, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.23, 0.02, 10, 32]} />
          <meshStandardMaterial color="#f08a3c" />
        </mesh>
        <mesh position={[0, 2.3, 0.45]}>
          <cylinderGeometry args={[0.23, 0.15, 0.4, 16, 1, true]} />
          <meshStandardMaterial color="#ffffff" wireframe />
        </mesh>
      </group>
    </>
  );
}

/** Hold on the ball to charge power, move the mouse up/down to change the angle, let go to shoot. */
export function ShooterBall({ hoop, disabled }: { hoop: HoopState; disabled: boolean }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !disabled, 'grab');
  const press = useRef<{ y: number; angle: number; startAngle: number } | null>(null);
  const [aimAngle, setAimAngle] = useState<number | null>(null);
  const hold = useHold({
    label: 'Power',
    ms: 1500,
    pingPong: true,
    onRelease: (v) => { if (!disabled) hoop.shoot({ power: Number((5 + v * 6).toFixed(1)), angle: press.current?.angle ?? hoop.angle }); press.current = null; setAimAngle(null); },
  });
  return (
    <group
      position={[0.6, 1.35, 2.7]}
      onPointerDown={(e) => { if (disabled) return; e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); press.current = { y: e.nativeEvent.clientY, angle: hoop.angle, startAngle: hoop.angle }; setAimAngle(hoop.angle); hold.onPointerDown(e); }}
      onPointerMove={(e) => { if (!press.current) return; e.stopPropagation(); press.current.angle = Math.max(35, Math.min(70, Math.round(press.current.startAngle - (e.nativeEvent.clientY - press.current.y) / 6))); setAimAngle(press.current.angle); }}
      onPointerUp={(e) => hold.onPointerUp(e)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Basketball />
      {!disabled && <AimGuide angle={aimAngle ?? hoop.angle} distance={hoop.distance} active={aimAngle !== null} />}
      <Label text={`${aimAngle ?? hoop.angle}°`} position={[0, 0.4, 0.1]} size={0.1} color="#ffd34d" />
    </group>
  );
}

/** Flies the ball from the shooter to the hoop (or past it) after each shot. */
export function FlightBall({ hoop }: { hoop: HoopState }) {
  const ref = useRef<Group>(null);
  const t0 = useRef<{ n: number; time: number } | null>(null);
  useFrame(({ clock }) => {
    const f = hoop.flight;
    if (!ref.current) return;
    if (!f) { ref.current.visible = false; return; }
    if (!t0.current || t0.current.n !== f.n) t0.current = { n: f.n, time: clock.elapsedTime };
    const t = Math.min((clock.elapsedTime - t0.current.time) / 1.1, 1);
    const hx = (hoop.distance - 5.5) * 1.6;
    const overshoot = f.made ? 0 : ((f.land ?? 0) - hoop.distance) * 0.4;
    const x = 0.6 + (hx - 0.6) * t;
    const z = 2.7 - (2.7 - 0.45 + overshoot) * t;
    const y = 1.35 + (2.5 - 1.35) * t + Math.sin(t * Math.PI) * 1.2 - (f.made ? 0 : t * t * 0.4);
    ref.current.visible = t < 1;
    ref.current.position.set(x, f.made && t > 0.85 ? y - (t - 0.85) * 2 : y, z);
  });
  return <group ref={ref}><Basketball /></group>;
}

function Scene({ select, solved, distance, streak, hoop }: { select: (id: string) => void; solved: boolean; distance: number; streak: number; hoop: HoopState }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="stadium" athleticEquipment cabinetDoorsOutward skip={['East', 'South.highL', 'South.sideL', 'North.highL', 'West.sideL', 'West.sideR']} />
      <ExitDoor solved={solved} color="#c8433b" />
      <OnWall dir="North">
        {Array.from({ length: STREAK }, (_, i) => (
          <mesh key={i} position={[-0.3 + i * 0.3, 3.25, 0.05]}><circleGeometry args={[0.1, 20]} /><meshBasicMaterial color={i < streak || solved ? '#3ad27a' : '#333'} toneMapped={false} /></mesh>
        ))}
        <TeamPoster position={[-2.4, 2.2, 0.02]} team="Hoop Dreams" number="23" color="#c8433b" accent="#fff" />
      </OnWall>
      <OnWall dir="East">
        <Interactive id="hoop" position={[0, 0, 0]} onSelect={select}><Hoop distance={distance} /></Interactive>
        {Array.from({ length: 4 }, (_, i) => <Label key={i} text={`${4 + i} m`} position={[(4 + i - 5.5) * 1.6, 1.45, 0.05]} size={0.09} color="#c8433b" />)}
        <ShooterBall hoop={hoop} disabled={solved} />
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
          <Sign lines={['AT 55°', ...CHEAT_SHEET.map(([d, p]) => `${d} m  →  ${p.toFixed(1)}`)]} position={[0, -0.05, 0.01]} width={1.9} height={1.6} bg="#ffffff" fg="#222" font="Courier New" />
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

export default function MovingHoop() {
  const puzzle = usePuzzle(19, { par: [120, 300], coachIntro: 'Hold the ball to charge (watch the meter), move the mouse up or down to aim, and let go. Three in a row!' });
  const hoop = useHoop({
    distances: HOOP_DISTANCES,
    needed: STREAK,
    onMake: (n) => puzzle.say(`Swish! ${n} in a row. The hoop slides to a new spot.`),
    onMiss: (message) => puzzle.fail(message),
    onWin: () => puzzle.solve(),
  });

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      successText="Swish, swish, swish! Three in a row on a moving hoop."
      scene={<Scene select={puzzle.select} solved={puzzle.solved} distance={hoop.distance} streak={puzzle.solved ? STREAK : hoop.streak} hoop={hoop} />}
      hud={`Streak ${puzzle.solved ? STREAK : hoop.streak} / ${STREAK}`}
      widgets={{ hoop: () => <HoopShot hoop={hoop} /> }}
    />
  );
}

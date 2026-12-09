'use client';

import { RoundedBox } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, type ReactNode } from 'react';
import { Color, DoubleSide, FrontSide, type AmbientLight, type DirectionalLight, type Group, type HemisphereLight, type Mesh, type PointLight } from 'three';
import { useCanvasTexture, type Draw } from './canvasTexture';
import { sfx } from './engine/audio';
import { EXIT_KEY, useGameContext } from './engine/game';
import { Mat, type Surface } from './engine/materials';
import { artStyle, useStore } from './engine/store';
import { ROOM_HEIGHT, ROOM_SIZE, wallPoses, type WallDirection } from './types';

export type Vec3 = [number, number, number];

/* ---------- Room shell ---------- */

export interface Palette {
  wall: string;
  line: string;
  band: string;
  stripe: string;
  floor: string;
  ceiling: string;
  pattern?: 'blocks' | 'panels' | 'plain';
  wallSurface?: Surface;
  bandSurface?: Surface;
  floorSurface?: Surface;
}

function Wall({ dir, palette }: { dir: WallDirection; palette: Palette }) {
  const pose = wallPoses[dir];
  const surface: Surface = palette.wallSurface ?? (palette.pattern === 'blocks' ? 'brick' : 'plaster');
  const band: Surface = palette.bandSurface ?? (palette.pattern === 'panels' ? 'wood' : 'tile');
  return (
    <group position={pose.position} rotation={pose.rotation}>
      <mesh position={[0, ROOM_HEIGHT / 2, 0]} receiveShadow userData={{ noShadow: false }}>
        <planeGeometry args={[ROOM_SIZE, ROOM_HEIGHT]} />
        <Mat surface={surface} color={palette.wall} repeat={surface === 'brick' ? [4, 2] : [3, 1.5]} />
      </mesh>
      <mesh position={[0, 0.6, 0.012]} receiveShadow>
        <planeGeometry args={[ROOM_SIZE, 1.2]} />
        <Mat surface={band} color={palette.band} repeat={band === 'tile' ? [8, 1.2] : [4, 0.6]} />
      </mesh>
      <mesh position={[0, 1.22, 0.03]}>
        <boxGeometry args={[ROOM_SIZE, 0.05, 0.05]} />
        <meshStandardMaterial color={palette.stripe} roughness={0.4} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.06, 0.025]}>
        <boxGeometry args={[ROOM_SIZE, 0.12, 0.04]} />
        <meshStandardMaterial color={palette.band} roughness={0.6} />
      </mesh>
      <mesh position={[0, ROOM_HEIGHT - 0.06, 0.04]}>
        <boxGeometry args={[ROOM_SIZE, 0.12, 0.08]} />
        <meshStandardMaterial color={palette.ceiling} roughness={0.8} />
      </mesh>
    </group>
  );
}

/** Lift dark colours so a flat-lit cartoon room never looks muddy; keeps the hue. */
function lift(hex: string, minL: number, sat = 0.75) {
  const c = new Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  // Painted look: a bit lighter if too dark, and calmer saturation so walls never shout.
  c.setHSL(hsl.h, Math.min(0.55, hsl.s * sat), Math.max(hsl.l, minL));
  return `#${c.getHexString()}`;
}

/** Storybook look: flat painted walls and trim, brighter versions of dark colours. */
function storybookPalette(p: Palette): Palette {
  const keepFloor = p.floorSurface === 'grass' || p.floorSurface === 'court';
  return {
    ...p,
    wall: lift(p.wall, 0.34),
    line: lift(p.line, 0.31),
    band: lift(p.band, 0.22),
    floor: lift(p.floor, 0.2, keepFloor ? 0.75 : 0.55),
    ceiling: lift(p.ceiling, 0.28),
    pattern: 'plain',
    wallSurface: 'plaster',
    bandSurface: 'plaster',
    floorSurface: keepFloor ? p.floorSurface : 'plaster',
  };
}

export function RoomShell({ palette: base, floorDecor }: { palette: Palette; floorDecor?: ReactNode }) {
  const game = useGameContext();
  const on = game?.lightsOn !== false;
  const storybook = useStore(artStyle) === 'storybook';
  const palette = useMemo(() => (storybook ? storybookPalette(base) : base), [storybook, base]);
  return (
    <group>
      {(['North', 'East', 'South', 'West'] as WallDirection[]).map((dir) => <Wall key={dir} dir={dir} palette={palette} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <Mat surface={palette.floorSurface ?? 'floorboards'} color={palette.floor} repeat={[2, 2]} />
      </mesh>
      {floorDecor}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM_HEIGHT, 0]}>
        <planeGeometry args={[ROOM_SIZE, ROOM_SIZE]} />
        <Mat surface="plaster" color={palette.ceiling} repeat={[2, 2]} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, ROOM_HEIGHT - 0.04, 0]}>
          <mesh><boxGeometry args={[0.55, 0.06, 2.7]} /><meshStandardMaterial color="#d9dde2" metalness={0.5} roughness={0.4} /></mesh>
          <mesh position={[0, -0.035, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{ noShadow: true }}>
            <planeGeometry args={[0.45, 2.6]} />
            <meshStandardMaterial color="#fff8e6" emissive="#fff4d6" emissiveIntensity={on ? (storybook ? 0.5 : 1.4) : 0} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Room lighting that reacts to the light switch and the UV flashlight. Includes a shadow-casting key light. */
export function RoomLights({ color = '#fff8ee', intensity = 18 }: { color?: string; intensity?: number }) {
  const game = useGameContext();
  const ambient = useRef<AmbientLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const point = useRef<PointLight>(null);
  const key = useRef<DirectionalLight>(null);
  useFrame((_, delta) => {
    const dark = game?.lightsOn === false;
    const uv = game?.tool === 'uv';
    const f = dark ? 0.04 : uv ? 0.35 : 1;
    const k = Math.min(delta * 4, 1);
    // Storybook art is lit evenly: lots of soft fill, a weak ceiling bulb (no hot spots to band).
    const sb = artStyle.get() === 'storybook';
    if (ambient.current) ambient.current.intensity += ((sb ? 1.5 : 0.55) * f - ambient.current.intensity) * k;
    if (hemi.current) hemi.current.intensity += ((sb ? 1.1 : 0.75) * f - hemi.current.intensity) * k;
    if (point.current) point.current.intensity += (intensity * (sb ? 0.12 : 1) * f - point.current.intensity) * k;
    if (key.current) key.current.intensity += ((sb ? 1.3 : 1.1) * f - key.current.intensity) * k;
  });
  return (
    <>
      <ambientLight ref={ambient} intensity={0.55} />
      <hemisphereLight ref={hemi} args={[color, '#4a3a2a', 0.75]} />
      <pointLight ref={point} position={[0, 3.6, 0]} intensity={intensity} distance={14} decay={1.6} color={color} />
      <directionalLight
        ref={key}
        position={[1.5, 3.9, 1]}
        intensity={1.6}
        color={color}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-camera-near={0.1}
        shadow-camera-far={10}
      />
    </>
  );
}

/** Children use wall-local coordinates: x runs left→right as the player sees the wall, y is up, z points into the room. */
export function OnWall({ dir, children }: { dir: WallDirection; children: ReactNode }) {
  const pose = wallPoses[dir];
  return <group position={pose.position} rotation={pose.rotation} userData={{ wall: dir }}>{children}</group>;
}

/* ---------- Simple meshes ---------- */

export function Box({ size, position, color, rotation, metal = 0.1, rough = 0.7, emissive, surface, radius }: { size: Vec3; position: Vec3; color: string; rotation?: Vec3; metal?: number; rough?: number; emissive?: string; surface?: Surface; radius?: number }) {
  const material = surface
    ? <Mat surface={surface} color={color} metalness={metal > 0.4 ? metal : undefined} emissive={emissive} />
    : <meshStandardMaterial color={color} metalness={metal} roughness={rough} emissive={emissive ?? '#000000'} />;
  if (radius) {
    return <RoundedBox args={size} radius={Math.min(radius, Math.min(...size) / 2 - 0.001)} smoothness={3} position={position} rotation={rotation}>{material}</RoundedBox>;
  }
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      {material}
    </mesh>
  );
}

/** A flat picture. `draw` must be stable (module level or memoized). */
export function Picture({ draw, position, width, height, rotation, transparent, basic, resolution = 256 }: { draw: Draw; position: Vec3; width: number; height: number; rotation?: Vec3; transparent?: boolean; basic?: boolean; resolution?: number }) {
  const texture = useCanvasTexture(draw, Math.round(width * resolution), Math.round(height * resolution));
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[width, height]} />
      {basic
        ? <meshBasicMaterial map={texture} transparent={transparent} alphaTest={transparent ? 0.1 : 0} toneMapped={false} side={DoubleSide} />
        : <meshStandardMaterial map={texture} transparent={transparent} alphaTest={transparent ? 0.1 : 0} roughness={0.75} side={transparent ? DoubleSide : FrontSide} />}
    </mesh>
  );
}

export interface SignProps {
  lines: string[];
  position: Vec3;
  width: number;
  height: number;
  bg?: string;
  fg?: string;
  font?: string;
  rotation?: Vec3;
  basic?: boolean;
  align?: CanvasTextAlign;
}

/** A poster or sign with one or more lines of text, with a faint paper texture. */
export function Sign({ lines, position, width, height, bg = '#f7f3e8', fg = '#1a2533', font = 'Arial', rotation, basic, align = 'center' }: SignProps) {
  const key = lines.join('\n');
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    const rows = key.split('\n');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.05;
    for (let i = 0; i < 400; i += 1) { ctx.fillStyle = i % 2 ? '#000' : '#fff'; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = fg;
    let size = (h / (rows.length + 0.6)) * 0.72;
    ctx.font = `bold ${size}px ${font}`;
    // Shrink until the widest row fits with a margin.
    while (size > 6 && Math.max(...rows.map((r) => ctx.measureText(r).width)) > w * 0.88) { size *= 0.94; ctx.font = `bold ${size}px ${font}`; }
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const x = align === 'left' ? w * 0.06 : w / 2;
    rows.forEach((row, i) => ctx.fillText(row, x, (h / rows.length) * (i + 0.5)));
  }, [key, bg, fg, font, align]);
  return <Picture draw={draw} position={position} width={width} height={height} rotation={rotation} basic={basic} />;
}

/** A sign inside a thin frame. */
export function Framed({ children, position, width, height, color = '#3b2a1d', rotation }: { children: ReactNode; position: Vec3; width: number; height: number; color?: string; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[width + 0.1, height + 0.1, 0.04]} position={[0, 0, -0.03]} color={color} surface="wood" radius={0.01} />
      <group position={[0, 0, 0.006]}>{children}</group>
    </group>
  );
}

/* ---------- Exit door ---------- */

const drawExit: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#1d7a43';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${h * 0.62}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXIT', w / 2, h / 2 + 4, w * 0.92);
};

/**
 * Exit door centered on the North wall. It swings open when `solved`.
 * `lock` is drawn on the door near the handle (door-local origin at the handle) and disappears once solved.
 */
/** The next room seen through an open exit: a warm hallway in one-point perspective with a lit door at the end. */
const drawNextRoom: Draw = (ctx, w, h) => {
  const cx = w / 2; const bw = w * 0.42; const bh = h * 0.5; const by = h * 0.3;
  const back = { l: cx - bw / 2, r: cx + bw / 2, t: by, b: by + bh };
  const quad = (pts: number[][], fill: string | CanvasGradient) => {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  };
  quad([[0, 0], [w, 0], [back.r, back.t], [back.l, back.t]], '#e9dcc4');
  const floor = ctx.createLinearGradient(0, h, 0, back.b);
  floor.addColorStop(0, '#a8774a'); floor.addColorStop(1, '#d9b58a');
  quad([[0, h], [w, h], [back.r, back.b], [back.l, back.b]], floor);
  const side = (x0: number, x1: number) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#d8c7a6'); g.addColorStop(1, '#f2e6cf'); return g; };
  quad([[0, 0], [back.l, back.t], [back.l, back.b], [0, h]], side(0, back.l));
  quad([[w, 0], [back.r, back.t], [back.r, back.b], [w, h]], side(w, back.r));
  ctx.fillStyle = '#fbf3e2'; ctx.fillRect(back.l, back.t, bw, bh);
  // Floor boards
  ctx.strokeStyle = '#8a5f3a55'; ctx.lineWidth = Math.max(1, w * 0.006);
  for (let i = 1; i < 6; i += 1) { const fx = (i / 6) * w; const bx = back.l + (i / 6) * bw; ctx.beginPath(); ctx.moveTo(fx, h); ctx.lineTo(bx, back.b); ctx.stroke(); }
  // Ceiling lights
  ctx.fillStyle = '#fffbe8';
  [0.12, 0.2].forEach((k) => { const y = k * h; const half = (w / 2) * (1 - k / 0.3 * 0.55) * 0.35; ctx.fillRect(cx - half, y, half * 2, h * 0.012); });
  // The next door, lit and waiting
  const dw = bw * 0.36; const dh = bh * 0.72;
  ctx.fillStyle = '#5a3d2a'; ctx.fillRect(cx - dw / 2 - w * 0.012, back.b - dh - w * 0.012, dw + w * 0.024, dh + w * 0.012);
  const glow = ctx.createLinearGradient(0, back.b - dh, 0, back.b);
  glow.addColorStop(0, '#fff6d8'); glow.addColorStop(1, '#ffd98a');
  ctx.fillStyle = glow; ctx.fillRect(cx - dw / 2, back.b - dh, dw, dh);
  // Soft light falling into the room
  const fall = ctx.createRadialGradient(cx, h, 0, cx, h, h * 0.7);
  fall.addColorStop(0, '#fff3d044'); fall.addColorStop(1, '#fff3d000');
  ctx.fillStyle = fall; ctx.fillRect(0, 0, w, h);
};

export function ExitDoor({ solved, color = '#5d7086', frame = '#39434f', lock, x = 0, bar = true }: { solved: boolean; color?: string; frame?: string; lock?: ReactNode; x?: number; bar?: boolean }) {
  const door = useRef<Group>(null);
  const game = useGameContext();
  // Solving the puzzle is not enough: the door only swings once it is unlocked.
  const open = solved && (game ? game.opened : true);
  // Rooms whose puzzle lives on the door keep their own lock; every other exit has a padlock for the key.
  const keyLock = !!game && !game.ownLock;
  const lockNode = open ? null : keyLock && (solved || !lock) ? <KeyPadlock /> : lock;
  useFrame((_, delta) => {
    if (!door.current) return;
    const target = open ? -1.35 : 0;
    door.current.rotation.y += (target - door.current.rotation.y) * Math.min(delta * 2, 1);
  });

  return (
    <OnWall dir="North">
      <group position={[x, 0, 0]} userData={{ exitDoor: true }}>
        {/* Through the doorway: a glimpse of the next room (a lit hallway). It sits in front of the wall's
            lower band and chair rail, so the opening never shows this room's wall carrying on behind it. */}
        <Picture draw={drawNextRoom} position={[0, 1.25, 0.06]} width={1.3} height={2.5} basic resolution={200} />
        {/* Click target for the open doorway: brings back the "next door / menu" choice. */}
        <mesh
          position={[0, 1.25, 0.065]}
          userData={{ noShadow: true }}
          onClick={(e) => { if (!open) return; e.stopPropagation(); game?.setShowComplete(true); }}
          onPointerOver={() => { if (open) document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = ''; }}
        >
          <planeGeometry args={[1.3, 2.5]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        {([[-0.72, 1.3, 0.14, 2.62], [0.72, 1.3, 0.14, 2.62], [0, 2.58, 1.58, 0.14]] as const).map(([fx, fy, w, h], i) => (
          <Box key={i} size={[w, h, 0.14]} position={[fx, fy, 0.05]} color={frame} metal={0.5} rough={0.4} radius={0.015} />
        ))}
        <group ref={door} position={[-0.65, 0, 0.05]}>
          <Box size={[1.3, 2.5, 0.07]} position={[0.65, 1.25, 0]} color={color} surface="brushed" metal={0.5} radius={0.01} />
          {[0.6, 1.9].map((y) => <Box key={y} size={[1.0, 0.7, 0.012]} position={[0.65, y - 0.1, 0.04]} color={color} metal={0.4} rough={0.5} radius={0.005} />)}
          <mesh position={[0.65, 1.95, 0.045]}>
            <planeGeometry args={[0.46, 0.32]} />
            <meshPhysicalMaterial color="#bfe4ff" roughness={0.05} metalness={0} transmission={0.6} thickness={0.02} emissive="#fff1cf" emissiveIntensity={0.4} />
          </mesh>
          {bar && <Box size={[0.9, 0.07, 0.07]} position={[0.65, 1.1, 0.09]} color="#c9ced6" metal={0.9} rough={0.2} radius={0.03} />}
          {bar && [0.25, 1.05].map((bx) => <Box key={bx} size={[0.05, 0.05, 0.06]} position={[bx, 1.1, 0.06]} color="#9aa1aa" metal={0.9} rough={0.3} />)}
          {lockNode && <group position={[1.12, 0.92, 0.12]}>{lockNode}</group>}
        </group>
        <group position={[0, 2.92, 0.06]}>
          <Box size={[0.86, 0.34, 0.08]} position={[0, 0, -0.03]} color="#222" radius={0.02} />
          <Picture draw={drawExit} position={[0, 0, 0.012]} width={0.8} height={0.28} basic />
        </group>
        <mesh position={[0, 0.005, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6, 0.8]} />
          <Mat surface="rubber" color="#2b2b2b" />
        </mesh>
      </group>
    </OnWall>
  );
}

/** The padlock on every exit. It glows once the player has the key, and a tap with the key opens the door. */
function KeyPadlock() {
  const game = useGameContext();
  const glow = useRef<Mesh>(null);
  const hasKey = !!game?.inventory.includes(EXIT_KEY);
  useFrame(({ clock }) => {
    if (!glow.current) return;
    glow.current.visible = hasKey;
    glow.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.08);
  });
  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        if (!game) return;
        if (game.inventory.includes(EXIT_KEY)) game.openDoor();
        else sfx('buzz');
      }}
      onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { document.body.style.cursor = ''; }}
    >
      <PadlockMesh />
      <mesh ref={glow} position={[0, 0.03, -0.01]} visible={false} userData={{ noShadow: true }}>
        <circleGeometry args={[0.2, 32]} />
        <meshBasicMaterial color="#ffd34d" transparent opacity={0.45} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* A bigger invisible target so the padlock is easy to tap on a phone. */}
      <mesh position={[0, 0.03, 0.05]} userData={{ noShadow: true }}>
        <planeGeometry args={[0.45, 0.5]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function PadlockMesh() {
  return (
    <group>
      <Box size={[0.2, 0.2, 0.08]} position={[0, 0, 0]} color="#d1a32a" metal={0.85} rough={0.25} radius={0.02} />
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.065, 0.017, 12, 28, Math.PI]} />
        <meshStandardMaterial color="#d4d8dd" metalness={0.95} roughness={0.15} />
      </mesh>
    </group>
  );
}

/** A small keypad / panel mounted next to a door. */
export function PanelMesh({ color = '#20262e', screen = '#3ad27a' }: { color?: string; screen?: string }) {
  return (
    <group>
      <Box size={[0.3, 0.42, 0.05]} position={[0, 0, 0]} color={color} metal={0.6} rough={0.35} radius={0.015} />
      <mesh position={[0, 0.13, 0.027]}>
        <planeGeometry args={[0.22, 0.08]} />
        <meshStandardMaterial color={screen} emissive={screen} emissiveIntensity={1.5} toneMapped={false} />
      </mesh>
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
        <Box key={`${r}${c}`} size={[0.05, 0.04, 0.015]} position={[-0.07 + c * 0.07, 0.02 - r * 0.07, 0.03]} color="#c7ccd3" radius={0.006} />
      )))}
    </group>
  );
}

/* A classic black-and-white ball: 12 pentagons centered on an icosahedron's corners, painted flat. */
const PHI = (1 + Math.sqrt(5)) / 2;
const ICOSA = [[0, 1, PHI], [0, 1, -PHI], [0, -1, PHI], [0, -1, -PHI], [1, PHI, 0], [1, -PHI, 0], [-1, PHI, 0], [-1, -PHI, 0], [PHI, 0, 1], [PHI, 0, -1], [-PHI, 0, 1], [-PHI, 0, -1]]
  .map((v) => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; });
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const NEIGHBORS = ICOSA.map((c) => ICOSA.filter((n) => n !== c && dot(c, n) > 0.4));
const PENTAGON = 0.34; // circumradius, as the sine of the angle from the pentagon's center
const SEAM = 0.018;

function soccerShade(v: number[]) {
  let best = 0;
  for (let i = 1; i < ICOSA.length; i += 1) if (dot(v, ICOSA[i]) > dot(v, ICOSA[best])) best = i;
  const c = ICOSA[best];
  const cv = dot(c, v);
  const p = [v[0] - c[0] * cv, v[1] - c[1] * cv, v[2] - c[2] * cv];
  const pl = Math.hypot(p[0], p[1], p[2]);
  // Angle to the nearest pentagon corner; the corners point at the neighboring pentagons.
  let nearest = -1;
  for (const n of NEIGHBORS[best]) {
    const nc = dot(c, n);
    const q = [n[0] - c[0] * nc, n[1] - c[1] * nc, n[2] - c[2] * nc];
    nearest = Math.max(nearest, pl ? dot(p, q) / (pl * Math.hypot(q[0], q[1], q[2])) : 1);
  }
  const off = Math.acos(Math.min(1, nearest));
  const edge = pl * Math.cos(Math.PI / 5 - off) - PENTAGON * Math.cos(Math.PI / 5);
  if (edge < -SEAM / 2) return 0; // pentagon
  if (edge < SEAM / 2) return 1; // seam around it
  // Seams between two hexagons run along the line joining neighboring pentagons.
  for (const n of NEIGHBORS[best]) {
    const axis = [c[1] * n[2] - c[2] * n[1], c[2] * n[0] - c[0] * n[2], c[0] * n[1] - c[1] * n[0]];
    const al = Math.hypot(axis[0], axis[1], axis[2]);
    if (Math.abs(dot(v, axis) / al) < SEAM / 2 && dot(v, n) > 0.5 && cv > 0.5) return 1;
  }
  return 2;
}

let soccerImage: ImageData | null = null;
const drawSoccer: Draw = (ctx, w, h) => {
  // Rooms have many soccer balls: paint the pattern once and reuse it.
  if (soccerImage && soccerImage.width === w && soccerImage.height === h) { ctx.putImageData(soccerImage, 0, 0); return; }
  const image = ctx.createImageData(w, h);
  const colors = [[24, 24, 26], [120, 124, 130], [246, 247, 245]];
  for (let row = 0; row < h; row += 1) {
    const theta = (Math.PI * (row + 0.5)) / h;
    for (let col = 0; col < w; col += 1) {
      const phi = (2 * Math.PI * (col + 0.5)) / w;
      // Same mapping as three's SphereGeometry, so the pattern wraps without stretching.
      const v = [-Math.cos(phi) * Math.sin(theta), Math.cos(theta), Math.sin(phi) * Math.sin(theta)];
      const [r, g, b] = colors[soccerShade(v)];
      const k = (row * w + col) * 4;
      image.data[k] = r; image.data[k + 1] = g; image.data[k + 2] = b; image.data[k + 3] = 255;
    }
  }
  soccerImage = image;
  ctx.putImageData(image, 0, 0);
};

function SoccerSkin({ radius }: { radius: number }) {
  const texture = useCanvasTexture(drawSoccer, 512, 256);
  return (
    <mesh>
      <sphereGeometry args={[radius, 40, 28]} />
      <meshStandardMaterial map={texture} roughness={0.45} />
    </mesh>
  );
}

export function Ball({ position, color = '#d9692b', radius = 0.12, kind = 'plain' }: { position: Vec3; color?: string; radius?: number; kind?: 'plain' | 'basket' | 'soccer' | 'tennis' }) {
  return (
    <group position={position}>
      {kind === 'soccer' ? <SoccerSkin radius={radius} /> : (
        <mesh>
          <sphereGeometry args={[radius, 32, 24]} />
          {kind === 'basket' ? <Mat surface="leather" color={color} /> : <meshStandardMaterial color={color} roughness={kind === 'tennis' ? 0.95 : 0.45} />}
        </mesh>
      )}
      {kind === 'basket' && [0, Math.PI / 2].map((r) => (
        <mesh key={r} rotation={[0, r, 0]}><torusGeometry args={[radius * 1.003, radius * 0.025, 6, 48]} /><meshStandardMaterial color="#1b1b1b" /></mesh>
      ))}
      {kind === 'basket' && <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius * 1.003, radius * 0.025, 6, 48]} /><meshStandardMaterial color="#1b1b1b" /></mesh>}
      {kind === 'tennis' && <mesh rotation={[0.6, 0, 0]}><torusGeometry args={[radius * 1.002, radius * 0.04, 6, 48]} /><meshStandardMaterial color="#f7f7f0" /></mesh>}
    </group>
  );
}

export function Table({ position, size = [2.2, 0.9], color = '#7b5232', height = 0.8, surface = 'wood' }: { position: Vec3; size?: [number, number]; color?: string; height?: number; surface?: Surface }) {
  const [w, d] = size;
  return (
    <group position={position}>
      <Box size={[w, 0.07, d]} position={[0, height, 0]} color={color} surface={surface} radius={0.02} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <Box key={i} size={[0.07, height, 0.07]} position={[sx * (w / 2 - 0.08), height / 2, sz * (d / 2 - 0.08)]} color="#2b2f36" metal={0.6} rough={0.4} radius={0.01} />
      ))}
    </group>
  );
}

/** A gold token that spins slowly. */
export function Coin({ position }: { position: Vec3 }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.y += delta * 1.5; });
  return (
    <group ref={ref} position={position}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.02, 32]} />
        <meshStandardMaterial color="#f2c230" metalness={0.95} roughness={0.2} emissive="#5a4100" emissiveIntensity={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.085, 0.008, 8, 32]} /><meshStandardMaterial color="#c99a10" metalness={1} roughness={0.25} /></mesh>
    </group>
  );
}

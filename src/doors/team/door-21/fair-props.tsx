'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Group, Mesh, MeshStandardMaterial } from 'three';
import { fitFont, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { Box, Picture, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { COLORS, BALLOON_ORDER } from './fair-data';

/* Everything here is decoration for the fair. Positions are wall-local (inside OnWall) and every
   prop rests on y = 0 unless it hangs on the wall. */

const STRIPE_A = '#d9473f';
const STRIPE_B = '#f6ead2';

/** A striped canvas panel flat on the wall, like the inside of a tent. */
export function TentCanvas({ position, width, height, a = STRIPE_A, b = STRIPE_B }: { position: Vec3; width: number; height: number; a?: string; b?: string }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    const n = Math.max(4, Math.round(width * 3));
    for (let i = 0; i < n; i += 1) { ctx.fillStyle = i % 2 ? b : a; ctx.fillRect((i * w) / n, 0, w / n + 1, h); }
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(0, h * 0.94, w, h * 0.06);
  }, [width, a, b]);
  return <Picture draw={draw} position={position} width={width} height={height} />;
}

/** A scalloped striped awning sticking out of the wall at the top. */
export function Awning({ position, width, depth = 0.5, a = STRIPE_A, b = STRIPE_B }: { position: Vec3; width: number; depth?: number; a?: string; b?: string }) {
  const n = Math.max(4, Math.round(width / 0.3));
  const w = width / n;
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[-width / 2 + w / 2 + i * w, 0, 0]}>
          <Box size={[w, 0.03, depth]} position={[0, 0, depth / 2]} rotation={[0.35, 0, 0]} color={i % 2 ? b : a} />
          <mesh position={[0, -0.17, depth * 0.94]} rotation={[0, 0, Math.PI]}><circleGeometry args={[w / 2, 12, 0, Math.PI]} /><meshStandardMaterial color={i % 2 ? b : a} side={2} /></mesh>
        </group>
      ))}
    </group>
  );
}

/** A string of bulbs that twinkle. Spans `width` along x, hanging from y. */
export function StringLights({ position, width, sag = 0.25, colors = ['#ffd34d', '#ff7a7a', '#7fd8ff', '#9dff7a'] }: { position: Vec3; width: number; sag?: number; colors?: string[] }) {
  const n = Math.max(6, Math.round(width / 0.35));
  const bulbs = useRef<(Mesh | null)[]>([]);
  useFrame(({ clock }) => {
    bulbs.current.forEach((m, i) => {
      if (!m) return;
      const mat = m.material as MeshStandardMaterial;
      mat.emissiveIntensity = 0.6 + 0.6 * Math.max(0, Math.sin(clock.elapsedTime * 2 + i * 1.7));
    });
  });
  const y = (t: number) => -sag * Math.sin(t * Math.PI);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const c = colors[i % colors.length];
        return (
          <mesh key={i} ref={(m) => { bulbs.current[i] = m; }} position={[-width / 2 + t * width, y(t) - 0.06, 0]}>
            <sphereGeometry args={[0.05, 10, 8]} />
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const t0 = i / 12; const t1 = (i + 1) / 12;
        const x0 = -width / 2 + t0 * width; const x1 = -width / 2 + t1 * width;
        const len = Math.hypot(x1 - x0, y(t1) - y(t0));
        return <mesh key={`w${i}`} position={[(x0 + x1) / 2, (y(t0) + y(t1)) / 2, 0]} rotation={[0, 0, Math.atan2(y(t1) - y(t0), x1 - x0)]}><boxGeometry args={[len, 0.008, 0.008]} /><meshStandardMaterial color="#222" /></mesh>;
      })}
    </group>
  );
}

/** A big painted sign with fitted text. */
export function FairSign({ position, text, width, height = 0.6, bg = '#2a2f5a', fg = '#ffd34d', border = '#ffd34d' }: { position: Vec3; text: string; width: number; height?: number; bg?: string; fg?: string; border?: string }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = border; ctx.lineWidth = h * 0.08; ctx.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fitFont(ctx, text, w * 0.84, h * 0.5, 'Georgia');
    ctx.fillText(text, w / 2, h * 0.54, w * 0.86);
  }, [text, bg, fg, border]);
  return <Picture draw={draw} position={position} width={width} height={height} />;
}

/** A kid's crayon drawing: three balloons, in the order the balloon booth wants. */
export const drawKidDrawing: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fbf8ef'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#3a8a3a'; ctx.lineWidth = h * 0.03; ctx.beginPath(); ctx.moveTo(0, h * 0.92); ctx.lineTo(w, h * 0.88); ctx.stroke();
  BALLOON_ORDER.forEach((c, i) => {
    const x = w * (0.22 + i * 0.28); const y = h * 0.36;
    ctx.fillStyle = COLORS[c]; ctx.beginPath(); ctx.ellipse(x, y, w * 0.1, h * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = h * 0.012; ctx.beginPath(); ctx.moveTo(x, y + h * 0.17); ctx.quadraticCurveTo(x + w * 0.04, h * 0.65, x, h * 0.86); ctx.stroke();
  });
  ctx.fillStyle = '#f2b366'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.84, h * 0.05, 0, Math.PI * 2); ctx.fill();
};

/** A ticket booth with a window, a striped roof and the kid's drawing taped to the side. */
export function TicketBooth({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box size={[1.2, 1.9, 0.9]} position={[0, 0.95, 0]} color="#c8433b" radius={0.03} />
      <Box size={[0.8, 0.6, 0.02]} position={[0, 1.25, 0.451]} color="#1f2a44" />
      <Box size={[0.9, 0.05, 0.2]} position={[0, 0.93, 0.5]} color="#f6ead2" />
      <FairSign position={[0, 1.72, 0.455]} text="TICKETS" width={1.0} height={0.26} />
      <mesh position={[0, 2.1, 0]}><coneGeometry args={[0.95, 0.5, 8]} /><meshStandardMaterial color={STRIPE_B} /></mesh>
      <mesh position={[0, 2.38, 0]}><sphereGeometry args={[0.06, 10, 8]} /><meshStandardMaterial color="#ffd34d" /></mesh>
      <group position={[0.35, 0.6, 0.455]} rotation={[0, 0, 0.04]}>
        <Picture draw={drawKidDrawing} position={[0, 0, 0]} width={0.42} height={0.32} />
      </group>
    </group>
  );
}

/** Popcorn cart on wheels: glass box full of popcorn. */
export function PopcornCart() {
  return (
    <group>
      {[-0.3, 0.3].map((x) => [-0.29, 0.29].map((z) => <mesh key={`${x}${z}`} position={[x, 0.16, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.16, 0.04, 18]} /><meshStandardMaterial color="#2a2a2a" /></mesh>))}
      <Box size={[0.9, 0.5, 0.55]} position={[0, 0.55, 0]} color="#c8433b" radius={0.03} />
      <mesh position={[0, 1.08, 0]}><boxGeometry args={[0.8, 0.55, 0.48]} /><meshStandardMaterial color="#dff2ff" transparent opacity={0.35} /></mesh>
      {Array.from({ length: 18 }, (_, i) => <mesh key={i} position={[-0.32 + (i % 6) * 0.13, 0.86 + Math.floor(i / 6) * 0.06, -0.12 + ((i * 7) % 5) * 0.06]}><sphereGeometry args={[0.05, 8, 6]} /><meshStandardMaterial color="#fff3c4" /></mesh>)}
      <Box size={[0.95, 0.06, 0.6]} position={[0, 1.39, 0]} color="#ffd34d" radius={0.02} />
      <FairSign position={[0, 1.55, 0]} text="POPCORN" width={0.8} height={0.22} bg="#c8433b" fg="#fff3c4" border="#fff3c4" />
    </group>
  );
}

/** Cotton candy stand with pink and blue clouds on sticks. */
export function CottonCandyStand({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box size={[0.9, 0.9, 0.5]} position={[0, 0.45, 0]} color="#f08acb" radius={0.03} />
      <Box size={[0.95, 0.05, 0.55]} position={[0, 0.92, 0]} color="#f6ead2" />
      {[[-0.25, '#ffc2e2'], [0, '#bfe6ff'], [0.25, '#ffc2e2']].map(([x, c]) => (
        <group key={x as number} position={[x as number, 0.95, 0]}>
          <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.01, 0.01, 0.3, 6]} /><meshStandardMaterial color="#f6ead2" /></mesh>
          <mesh position={[0, 0.36, 0]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.12, 14, 10]} /><meshStandardMaterial color={c as string} /></mesh>
        </group>
      ))}
    </group>
  );
}

/** A little carousel that turns slowly. Rests on y = 0, radius about 0.8. */
export function Carousel({ position }: { position: Vec3 }) {
  const spin = useRef<Group>(null);
  useFrame((_, dt) => { if (spin.current) spin.current.rotation.y += dt * 0.5; });
  const horse = ['#f6ead2', '#e5484d', '#2d8fd8', '#f2d23a'];
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.85, 0.9, 0.16, 28]} /><meshStandardMaterial color="#c9a227" /></mesh>
      <group ref={spin}>
        <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.8, 0.8, 0.04, 28]} /><meshStandardMaterial color="#f6ead2" /></mesh>
        <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.07, 0.07, 1.7, 10]} /><meshStandardMaterial color="#c9a227" /></mesh>
        <mesh position={[0, 1.95, 0]}><coneGeometry args={[0.95, 0.45, 16]} /><meshStandardMaterial color={STRIPE_A} /></mesh>
        {horse.map((c, i) => {
          const a = (i / horse.length) * Math.PI * 2;
          return (
            <group key={i} position={[Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55]} rotation={[0, -a, 0]}>
              <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.015, 0.015, 1.65, 6]} /><meshStandardMaterial color="#c9a227" /></mesh>
              <mesh position={[0, 0.72, 0]} scale={[0.6, 0.45, 1.1]}><sphereGeometry args={[0.18, 12, 10]} /><meshStandardMaterial color={c} /></mesh>
              <mesh position={[0, 0.88, 0.18]} scale={[0.5, 0.7, 0.7]}><sphereGeometry args={[0.12, 10, 8]} /><meshStandardMaterial color={c} /></mesh>
              {[-0.08, 0.08].map((z) => <mesh key={z} position={[0, 0.5, z]}><cylinderGeometry args={[0.02, 0.02, 0.3, 6]} /><meshStandardMaterial color={c} /></mesh>)}
            </group>
          );
        })}
      </group>
    </group>
  );
}

/** A small Ferris wheel that turns, its cabins staying upright. Rests on y = 0, about 2.6 m tall. */
export function FerrisWheel({ position }: { position: Vec3 }) {
  const wheel = useRef<Group>(null);
  const cabins = useRef<(Group | null)[]>([]);
  const n = 8;
  useFrame((_, dt) => {
    if (!wheel.current) return;
    wheel.current.rotation.z += dt * 0.25;
    cabins.current.forEach((c) => { if (c && wheel.current) c.rotation.z = -wheel.current.rotation.z; });
  });
  const colors = ['#e5484d', '#f2d23a', '#2d8fd8', '#3fae5a'];
  return (
    <group position={position}>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.45, 0.75, 0]} rotation={[0, 0, s * 0.35]}><cylinderGeometry args={[0.04, 0.05, 1.6, 8]} /><meshStandardMaterial color="#6b6f80" /></mesh>)}
      <group ref={wheel} position={[0, 1.5, 0.08]}>
        <mesh><torusGeometry args={[1.0, 0.03, 8, 40]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
        {Array.from({ length: n }, (_, i) => {
          const a = (i / n) * Math.PI * 2;
          return (
            <group key={i}>
              <mesh position={[Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0]} rotation={[0, 0, a + Math.PI / 2]}><boxGeometry args={[0.02, 1.0, 0.02]} /><meshStandardMaterial color="#e8dcc0" /></mesh>
              <group ref={(g) => { cabins.current[i] = g; }} position={[Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0.05]}>
                <Box size={[0.2, 0.16, 0.14]} position={[0, -0.12, 0]} color={colors[i % colors.length]} radius={0.03} />
              </group>
            </group>
          );
        })}
        <mesh><cylinderGeometry args={[0.08, 0.08, 0.1, 12]} /><meshStandardMaterial color="#c9a227" /></mesh>
      </group>
    </group>
  );
}

/** A plush teddy for the prize shelves. Rests on y = 0. */
export function Plush({ position, color = '#c9a066', scale = 1, rotation }: { position: Vec3; color?: string; scale?: number; rotation?: Vec3 }) {
  return (
    <group position={position} scale={scale} rotation={rotation}>
      <mesh position={[0, 0.14, 0]}><sphereGeometry args={[0.14, 14, 12]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, 0.34, 0.02]}><sphereGeometry args={[0.1, 14, 12]} /><meshStandardMaterial color={color} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.08, 0.43, 0]}><sphereGeometry args={[0.04, 10, 8]} /><meshStandardMaterial color={color} /></mesh>)}
      <mesh position={[0, 0.32, 0.11]}><sphereGeometry args={[0.035, 10, 8]} /><meshStandardMaterial color="#f6ead2" /></mesh>
    </group>
  );
}

/** A two-shelf prize stand full of plush toys. Floor-standing against the wall. */
export function PrizeShelf({ position, width = 1.8 }: { position: Vec3; width?: number }) {
  const colors = ['#f08acb', '#2d8fd8', '#f2d23a', '#3fae5a', '#e5484d', '#9a4ac8', '#c9a066'];
  const per = Math.max(3, Math.round(width / 0.32));
  return (
    <group position={position}>
      {[-width / 2 + 0.03, width / 2 - 0.03].map((x) => <Box key={x} size={[0.05, 1.7, 0.4]} position={[x, 0.85, 0]} color="#8a5a34" />)}
      {[0.45, 1.05, 1.65].map((y) => <Box key={y} size={[width, 0.05, 0.4]} position={[0, y, 0]} color="#8a5a34" />)}
      {[0.475, 1.075].map((y, row) => Array.from({ length: per }, (_, i) => (
        <Plush key={`${row}${i}`} position={[-width / 2 + 0.2 + i * ((width - 0.4) / (per - 1)), y, 0.02]} color={colors[(i + row * 3) % colors.length]} scale={row ? 0.85 : 1} />
      )))}
    </group>
  );
}

/** A bunch of party balloons tied to a weight on the floor. */
export function BalloonBunch({ position, colors = ['#e5484d', '#f2d23a', '#2d8fd8', '#3fae5a', '#9a4ac8'] }: { position: Vec3; colors?: string[] }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.05; });
  return (
    <group position={position}>
      <Box size={[0.14, 0.1, 0.14]} position={[0, 0.05, 0]} color="#6b6f80" radius={0.02} />
      <group ref={ref} position={[0, 0.1, 0]}>
        {colors.map((c, i) => {
          const x = (i - (colors.length - 1) / 2) * 0.16; const y = 1.45 + (i % 2) * 0.18;
          return (
            <group key={i}>
              <mesh position={[x / 2, y / 2, 0]} rotation={[0, 0, -Math.atan2(x, y)]}><cylinderGeometry args={[0.003, 0.003, Math.hypot(x, y), 4]} /><meshStandardMaterial color="#e8e8e8" /></mesh>
              <mesh position={[x, y + 0.14, 0]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.13, 14, 12]} /><meshStandardMaterial color={c} /></mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/** An old-style lamp post with a warm globe. */
export function LampPost({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.16, 0.2, 0.1, 14]} /><meshStandardMaterial color="#2a2f3a" /></mesh>
      <mesh position={[0, 1.3, 0]}><cylinderGeometry args={[0.04, 0.05, 2.5, 10]} /><meshStandardMaterial color="#2a2f3a" /></mesh>
      <mesh position={[0, 2.65, 0]}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color="#fff1cf" emissive="#ffd38a" emissiveIntensity={1.2} /></mesh>
    </group>
  );
}

/** A wooden crate stack with a striped cloth, for corners. */
export function HayBale({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.8, 0.42, 0.45]} position={[0, 0.21, 0]} color="#d8b860" radius={0.05} />
      {[-0.2, 0.2].map((x) => <Box key={x} size={[0.02, 0.43, 0.46]} position={[x, 0.21, 0]} color="#a8843a" />)}
    </group>
  );
}

/** A milk bottle (for the bottle toss). Rests on y = 0. */
export function MilkBottleMesh() {
  return (
    <group>
      <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.07, 0.08, 0.22, 16]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.035, 0.07, 0.08, 16]} /><meshStandardMaterial color="#f4f4f4" /></mesh>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.038, 0.038, 0.03, 12]} /><meshStandardMaterial color="#e5484d" /></mesh>
    </group>
  );
}

/** A rubber duck, facing +x. Rests on y = 0. */
export function DuckMesh({ color = '#f2d23a' }: { color?: string }) {
  return (
    <group>
      <mesh position={[0, 0.08, 0]} scale={[1.3, 0.8, 1]}><sphereGeometry args={[0.1, 14, 10]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0.08, 0.18, 0]}><sphereGeometry args={[0.065, 12, 10]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0.15, 0.17, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.03, 0.06, 8]} /><meshStandardMaterial color="#f08a3c" /></mesh>
      <mesh position={[0.1, 0.205, 0.045]}><sphereGeometry args={[0.012, 6, 6]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0.1, 0.205, -0.045]}><sphereGeometry args={[0.012, 6, 6]} /><meshBasicMaterial color="#111" /></mesh>
      <mesh position={[0, 0.09, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.035, 0.008, 6, 14]} /><meshStandardMaterial color="#6b6f80" /></mesh>
    </group>
  );
}

/** Fortune machine cabinet with a glowing crystal ball. Floor-standing. */
export function FortuneMachineMesh({ glow }: { glow: boolean }) {
  return (
    <group>
      <Box size={[0.8, 1.0, 0.55]} position={[0, 0.5, 0]} color="#4a2a6a" radius={0.03} />
      <Box size={[0.8, 0.9, 0.55]} position={[0, 1.45, 0]} color="#2a1a3a" radius={0.03} />
      <Box size={[0.66, 0.72, 0.02]} position={[0, 1.45, 0.28]} color="#1a1426" />
      <mesh position={[0, 1.38, 0.12]}><sphereGeometry args={[0.15, 20, 16]} /><meshStandardMaterial color="#9fd8ff" emissive="#7fb8ff" emissiveIntensity={glow ? 1.6 : 0.3} transparent opacity={0.85} /></mesh>
      {/* Sign board on top of the cabinet, then a little gold roof above it (no overlap) */}
      <Box size={[0.72, 0.2, 0.06]} position={[0, 2.0, 0.22]} color="#2a1a3a" radius={0.02} />
      <FairSign position={[0, 2.0, 0.256]} text="FORTUNE" width={0.64} height={0.15} bg="#2a1a3a" />
      <mesh position={[0, 2.27, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.55, 0.32, 4]} /><meshStandardMaterial color="#c9a227" /></mesh>
      <Box size={[0.2, 0.04, 0.03]} position={[0, 0.75, 0.29]} color="#c9a227" />
    </group>
  );
}

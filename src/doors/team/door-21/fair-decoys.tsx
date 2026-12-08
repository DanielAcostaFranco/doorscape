'use client';

import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group, Mesh } from 'three';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { FairSign } from './fair-props';

/* Fair games that react when you play them but give nothing: they are there to keep players busy.
   All rest on y = 0 (wall-local, inside OnWall) and face +z. */

/** Whack-a-mole cabinet: moles pop up at random; click to bonk them back down. */
export function WhackAMole({ id, position, rotation }: { id: string; position: Vec3; rotation?: Vec3 }) {
  const moles = useRef<(Mesh | null)[]>([]);
  const up = useRef<number[]>([0, 0, 0, 0, 0]);
  const next = useRef(0);
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    if (t > next.current) { up.current[Math.floor(Math.random() * 5)] = 1; next.current = t + 0.7 + Math.random() * 0.9; }
    moles.current.forEach((m, i) => {
      if (!m) return;
      const target = up.current[i] ? 0.1 : -0.04;
      m.position.y += (target - m.position.y) * Math.min(dt * 10, 1);
      if (up.current[i] && Math.random() < dt * 0.6) up.current[i] = 0;
    });
  });
  const bonk = () => {
    const i = up.current.findIndex((u) => u);
    if (i >= 0) { up.current[i] = 0; sfx('thud'); } else sfx('wood');
  };
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.9, 0.8, 0.6]} position={[0, 0.4, 0]} color="#2d8fd8" radius={0.03} />
      <Box size={[0.95, 0.05, 0.65]} position={[0, 0.82, 0]} color="#ffd34d" radius={0.01} />
      <FairSign position={[0, 0.55, 0.302]} text="WHACK!" width={0.7} height={0.2} bg="#1c2850" />
      <Interactive id={id} position={[0, 0.85, 0]} onSelect={bonk} sound={null}>
        {[[-0.28, -0.12], [0, -0.12], [0.28, -0.12], [-0.14, 0.13], [0.14, 0.13]].map(([x, z], i) => (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.08, 18]} /><meshStandardMaterial color="#111" /></mesh>
            <mesh ref={(m) => { moles.current[i] = m; }} position={[0, -0.04, 0]}><sphereGeometry args={[0.065, 14, 10]} /><meshStandardMaterial color="#8a5a34" /></mesh>
          </group>
        ))}
      </Interactive>
      {/* A soft mallet resting on top */}
      <group position={[0.38, 0.87, 0.22]} rotation={[0, 0.5, Math.PI / 2]}>
        <mesh><cylinderGeometry args={[0.015, 0.015, 0.3, 8]} /><meshStandardMaterial color="#a8743f" /></mesh>
        <mesh position={[0, 0.17, 0]}><cylinderGeometry args={[0.05, 0.05, 0.1, 12]} /><meshStandardMaterial color="#e5484d" /></mesh>
      </group>
    </group>
  );
}

/** Gumball machine on a stand: click to turn the crank and a gumball rolls out. */
export function GumballMachine({ id, position }: { id: string; position: Vec3 }) {
  const ball = useRef<Group>(null);
  const [drops, setDrops] = useState(0);
  const start = useRef(-10);
  useFrame(({ clock }) => {
    if (!ball.current) return;
    const t = clock.elapsedTime - start.current;
    ball.current.visible = t < 1.2;
    ball.current.position.set(0.0, Math.max(0.78, 0.95 - t * 0.6), 0.16 + Math.min(t, 0.6) * 0.1);
  });
  const colors = ['#e5484d', '#f2d23a', '#2d8fd8', '#3fae5a', '#f08acb', '#9a4ac8'];
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.05, 0.12, 0.7, 12]} /><meshStandardMaterial color="#c8433b" /></mesh>
      <Box size={[0.32, 0.22, 0.32]} position={[0, 0.81, 0]} color="#c8433b" radius={0.03} />
      <Interactive id={id} position={[0, 0, 0]} onSelect={() => { setDrops((d) => d + 1); sfx('tick'); window.setTimeout(() => sfx('bounce'), 400); }} sound={null}>
        <mesh position={[0, 1.08, 0]}><sphereGeometry args={[0.17, 20, 16]} /><meshStandardMaterial color="#dff2ff" transparent opacity={0.4} /></mesh>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[Math.cos(i * 1.7) * 0.08, 0.99 + (i % 4) * 0.04, Math.sin(i * 1.7) * 0.08]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={colors[i % colors.length]} /></mesh>
        ))}
        <mesh position={[0, 1.28, 0]}><cylinderGeometry args={[0.05, 0.06, 0.05, 12]} /><meshStandardMaterial color="#c8433b" /></mesh>
        <mesh position={[0.0, 0.8, 0.165]} rotation={[0, 0, drops * 1.6]}><torusGeometry args={[0.03, 0.008, 6, 12]} /><meshStandardMaterial color="#c0c6cf" /></mesh>
      </Interactive>
      <group ref={ball} visible={false}>
        <mesh><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color={colors[drops % colors.length]} /></mesh>
      </group>
      <DropClock drops={drops} onDrop={(t) => { start.current = t; }} />
    </group>
  );
}

/** Reports the clock time whenever `drops` changes (keeps the gumball animation in sync). */
function DropClock({ drops, onDrop }: { drops: number; onDrop: (t: number) => void }) {
  const last = useRef(drops);
  useFrame(({ clock }) => { if (last.current !== drops) { last.current = drops; onDrop(clock.elapsedTime); } });
  return null;
}

/** Ring toss: a table of bottles. Click to toss a ring, which bounces off and lands on the table. */
export function RingToss({ id, position }: { id: string; position: Vec3 }) {
  const ring = useRef<Group>(null);
  const [tosses, setTosses] = useState(0);
  const start = useRef(-10);
  const last = useRef(0);
  useFrame(({ clock }) => {
    if (last.current !== tosses) { last.current = tosses; start.current = clock.elapsedTime; }
    if (!ring.current) return;
    const t = clock.elapsedTime - start.current;
    const k = Math.min(t / 0.6, 1);
    const side = tosses % 2 ? 1 : -1;
    ring.current.position.set(side * 0.25 * k, 0.75 + Math.sin(Math.PI * k) * 0.5 + (1 - k) * 0.2, 0.9 - k * 0.75);
    ring.current.rotation.x = Math.PI / 2 + k * 6;
  });
  const bottles = ['#3fae5a', '#2d8fd8', '#3fae5a', '#e5484d', '#3fae5a', '#2d8fd8', '#3fae5a', '#e5484d', '#3fae5a'];
  return (
    <group position={position}>
      <Box size={[0.9, 0.7, 0.6]} position={[0, 0.35, 0]} color="#f6ead2" radius={0.02} />
      <Box size={[0.95, 0.04, 0.65]} position={[0, 0.72, 0]} color="#c8433b" />
      <Interactive id={id} position={[0, 0.74, 0]} onSelect={() => { setTosses((n) => n + 1); window.setTimeout(() => sfx('glass'), 450); }} sound="whoosh">
        {bottles.map((c, i) => (
          <group key={i} position={[-0.27 + (i % 3) * 0.27, 0, -0.18 + Math.floor(i / 3) * 0.18]}>
            <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.035, 0.04, 0.18, 10]} /><meshStandardMaterial color={c} transparent opacity={0.85} /></mesh>
            <mesh position={[0, 0.21, 0]}><cylinderGeometry args={[0.012, 0.03, 0.07, 10]} /><meshStandardMaterial color={c} transparent opacity={0.85} /></mesh>
          </group>
        ))}
      </Interactive>
      <group ref={ring} position={[0, 0.76, 0.15]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh><torusGeometry args={[0.06, 0.012, 8, 20]} /><meshStandardMaterial color="#f2d23a" /></mesh>
      </group>
      <FairSign position={[0, 0.45, 0.302]} text="RING A BOTTLE" width={0.8} height={0.16} bg="#c8433b" />
    </group>
  );
}

/** Lemonade stand with a jug and cups. */
export function LemonadeStand({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box size={[0.8, 0.85, 0.45]} position={[0, 0.425, 0]} color="#f2d23a" radius={0.03} />
      <Box size={[0.85, 0.04, 0.5]} position={[0, 0.87, 0]} color="#f6ead2" />
      <mesh position={[-0.15, 1.0, 0]}><cylinderGeometry args={[0.08, 0.09, 0.22, 14]} /><meshStandardMaterial color="#fff3a0" transparent opacity={0.75} /></mesh>
      {[0.08, 0.2, 0.32].map((x) => <mesh key={x} position={[x, 0.93, 0.08]}><cylinderGeometry args={[0.035, 0.03, 0.09, 10]} /><meshStandardMaterial color="#fff3a0" /></mesh>)}
      <FairSign position={[0, 0.6, 0.228]} text="LEMONADE" width={0.7} height={0.18} bg="#3fae5a" fg="#fff3a0" border="#fff3a0" />
    </group>
  );
}

/** A wooden barrel. */
export function Barrel({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.22, 0.2, 0.6, 18]} /><meshStandardMaterial color="#8a5a34" /></mesh>
      {[0.08, 0.3, 0.52].map((y) => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.215, 0.01, 6, 20]} /><meshStandardMaterial color="#3a3a3a" /></mesh>)}
    </group>
  );
}

/** A striped popcorn box, dropped on the floor. */
export function PopcornBox({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.07, 0.05, 0.16, 8]} /><meshStandardMaterial color="#e5484d" /></mesh>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos(i * 1.6) * 0.03, 0.17, Math.sin(i * 1.6) * 0.03]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#fff3c4" /></mesh>)}
    </group>
  );
}

/** A heap of plush prizes on the floor. */
export function PlushPile({ position, colors = ['#f08acb', '#2d8fd8', '#f2d23a', '#3fae5a', '#9a4ac8'] }: { position: Vec3; colors?: string[] }) {
  return (
    <group position={position}>
      {colors.map((c, i) => {
        const a = i * 1.3;
        const r = i === 0 ? 0 : 0.18;
        return (
          <group key={i} position={[Math.cos(a) * r, i === 0 ? 0.18 : 0, Math.sin(a) * r * 0.7]} rotation={[0, -a, i === 0 ? 0 : 0.2]}>
            <mesh position={[0, 0.12, 0]}><sphereGeometry args={[0.12, 12, 10]} /><meshStandardMaterial color={c} /></mesh>
            <mesh position={[0, 0.28, 0.02]}><sphereGeometry args={[0.085, 12, 10]} /><meshStandardMaterial color={c} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

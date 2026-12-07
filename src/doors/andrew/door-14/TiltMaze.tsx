'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { BallCollider, CuboidCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Euler, Quaternion } from 'three';
import { findStart, levels, objective, objects, walls } from '@/doors/andrew/door-14/room';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { Books, Plant, Shelf } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#d8e8f0', line: '#c4d9e4', band: '#2a4a6a', stripe: '#9fe0ff', floor: '#8a6a4a', ceiling: '#eef6fa', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };
const CELL = 0.22;
const CENTER: [number, number, number] = [2.05, 1.0, 0];
const BASE = new Quaternion().setFromEuler(new Euler(0, -Math.PI / 2, 0));
const MAX_TILT = 0.13;

/** Shared tilt so the drag handler and the physics body read the same value without re-rendering. */
const tilt = { x: 0, z: 0, target: { x: 0, z: 0 } };

function boardLocal(grid: string[], r: number, c: number): [number, number] {
  return [(c - grid[0].length / 2 + 0.5) * CELL, (r - grid.length / 2 + 0.5) * CELL];
}
function toWorld([x, z]: [number, number], y: number): [number, number, number] {
  return [CENTER[0] - z, CENTER[1] + y, CENTER[2] + x];
}

function Board({ grid, onHole, onGoal }: { grid: string[]; onHole: () => void; onGoal: () => void }) {
  const body = useRef<RapierRigidBody>(null);
  const ball = useRef<RapierRigidBody>(null);
  const start = useMemo(() => boardLocal(grid, ...findStart(grid)), [grid]);
  const cells = useMemo(() => grid.flatMap((line, r) => [...line].map((ch, c) => ({ ch, r, c, pos: boardLocal(grid, r, c) }))), [grid]);
  const done = useRef(false);

  const reset = () => {
    ball.current?.setTranslation({ x: toWorld(start, 0.12)[0], y: toWorld(start, 0.12)[1], z: toWorld(start, 0.12)[2] }, true);
    ball.current?.setLinvel({ x: 0, y: 0, z: 0 }, true);
    ball.current?.setAngvel({ x: 0, y: 0, z: 0 }, true);
  };

  useFrame((_, delta) => {
    tilt.x += (tilt.target.x - tilt.x) * Math.min(delta * 6, 1);
    tilt.z += (tilt.target.z - tilt.z) * Math.min(delta * 6, 1);
    const q = BASE.clone().multiply(new Quaternion().setFromEuler(new Euler(tilt.x, 0, tilt.z)));
    body.current?.setNextKinematicRotation(q);
    const p = ball.current?.translation();
    if (p && p.y < CENTER[1] - 0.6) { reset(); onHole(); }
  });

  const w = grid[0].length * CELL;
  const d = grid.length * CELL;
  return (
    <>
      <RigidBody ref={body} type="kinematicPosition" colliders={false} position={CENTER} quaternion={BASE.toArray() as [number, number, number, number]}>
        <CuboidCollider args={[w / 2, 0.02, d / 2]} position={[0, -0.02, 0]} />
        <mesh position={[0, -0.03, 0]}><boxGeometry args={[w + 0.1, 0.04, d + 0.1]} /><Mat surface="wood" color="#6b4a2a" /></mesh>
        <mesh position={[0, 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[w, d]} /><Mat surface="wood" color="#d9b47e" /></mesh>
        {cells.map(({ ch, r, c, pos: [x, z] }) => {
          if (ch === '#') return (
            <group key={`${r}-${c}`}>
              <CuboidCollider args={[CELL / 2, 0.06, CELL / 2]} position={[x, 0.06, z]} />
              <mesh position={[x, 0.06, z]}><boxGeometry args={[CELL, 0.12, CELL]} /><Mat surface="wood" color="#7a5232" /></mesh>
            </group>
          );
          if (ch === 'O') return (
            <group key={`${r}-${c}`}>
              <CuboidCollider sensor args={[CELL * 0.3, 0.03, CELL * 0.3]} position={[x, 0.03, z]} onIntersectionEnter={() => { sfx('thud'); reset(); onHole(); }} />
              <mesh position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[CELL * 0.4, 24]} /><meshStandardMaterial color="#050505" /></mesh>
            </group>
          );
          if (ch === 'G') return (
            <group key={`${r}-${c}`}>
              <CuboidCollider sensor args={[CELL * 0.3, 0.04, CELL * 0.3]} position={[x, 0.04, z]} onIntersectionEnter={() => { if (!done.current) { done.current = true; onGoal(); } }} />
              <mesh position={[x, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[CELL * 0.42, 24]} /><meshStandardMaterial color="#3ad27a" emissive="#1a7a3a" emissiveIntensity={1.5} /></mesh>
              <mesh position={[x, 0.14, z]}><coneGeometry args={[0.03, 0.1, 3]} /><meshStandardMaterial color="#c8433b" /></mesh>
            </group>
          );
          return null;
        })}
      </RigidBody>
      <RigidBody ref={ball} colliders={false} position={toWorld(start, 0.12)} linearDamping={0.25} angularDamping={0.3} ccd>
        <BallCollider args={[0.055]} mass={0.2} friction={0.4} />
        <mesh><sphereGeometry args={[0.055, 32, 24]} /><meshStandardMaterial color="#e8edf2" metalness={1} roughness={0.08} /></mesh>
      </RigidBody>
    </>
  );
}

function TiltPad() {
  const start = useRef<[number, number] | null>(null);
  return (
    <mesh
      position={[0, 1.25, 1.95]}
      rotation={[-Math.PI / 2.4, 0, 0]}
      onPointerDown={(e) => { e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); start.current = [e.nativeEvent.clientX, e.nativeEvent.clientY]; }}
      onPointerMove={(e) => {
        if (!start.current) return;
        e.stopPropagation();
        const dx = (e.nativeEvent.clientX - start.current[0]) / 160;
        const dy = (e.nativeEvent.clientY - start.current[1]) / 160;
        tilt.target.z = -Math.max(-1, Math.min(1, dx)) * MAX_TILT;
        tilt.target.x = Math.max(-1, Math.min(1, dy)) * MAX_TILT;
      }}
      onPointerUp={() => { start.current = null; tilt.target.x = 0; tilt.target.z = 0; }}
      userData={{ noShadow: true }}
    >
      <planeGeometry args={[2.8, 2.4]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

const drawView: Draw = (ctx, w, h) => {
  const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5f9fd6'); sky.addColorStop(1, '#cfe6f5');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  [[0.2, 0.2, 0.09], [0.28, 0.17, 0.07], [0.7, 0.28, 0.1], [0.79, 0.25, 0.07]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.ellipse(w * x, h * y, w * r, h * r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); });
  // City skyline
  let x = 0; let seed = 3;
  while (x < w) { seed = (seed * 9301 + 49297) % 233280; const bw = w * (0.05 + (seed / 233280) * 0.07); const bh = h * (0.18 + ((seed * 7) % 100) / 100 * 0.3); ctx.fillStyle = ['#7d8fa3', '#6b7d92', '#8a9bb0'][seed % 3]; ctx.fillRect(x, h - bh, bw, bh); ctx.fillStyle = '#dfe9f2'; for (let wy = h - bh + 8; wy < h - 6; wy += 12) for (let wx = x + 4; wx < x + bw - 6; wx += 10) if ((wx + wy + seed) % 3) ctx.fillRect(wx, wy, 4, 5); x += bw + 2; }
  ctx.fillStyle = '#5f8f4f'; ctx.fillRect(0, h * 0.93, w, h * 0.07);
};

function Scene({ solved, level, onHole, onGoal }: { solved: boolean; level: number; onHole: () => void; onGoal: () => void }) {
  const grid = levels[Math.min(level, levels.length - 1)];
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="lounge" skip={['South.sideR', 'North.sideL']} />
      <ExitDoor solved={solved} color="#2a4a6a" />
      <OnWall dir="North">
        {[0, 1].map((i) => <mesh key={i} position={[1.3 + i * 0.35, 1.3, 0.1]}><sphereGeometry args={[0.1, 20, 14]} /><meshStandardMaterial color={i < level || solved ? '#e8edf2' : '#333'} metalness={0.9} roughness={0.15} /></mesh>)}
        <Plant position={[-2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="East">
        <Box size={[0.3, 0.95, 0.3]} position={[0, 0.475, 1.95]} color="#3b2a1d" surface="wood" />
        <Box size={[1.2, 0.05, 1.0]} position={[0, 0.02, 1.95]} color="#3b2a1d" surface="wood" />
        <Interactive id="maze" position={[0, 2.0, 1.95]}><Sign lines={['TILT ME']} position={[0, 0, 0]} width={0.8} height={0.22} bg="#2a4a6a" fg="#e8f6ff" /></Interactive>
        <TiltPad />
      </OnWall>
      <Physics key={level} gravity={[0, -9.81, 0]}>
        <Board grid={grid} onHole={onHole} onGoal={onGoal} />
      </Physics>
      <OnWall dir="South">
        <Interactive id="sign" position={[0, 2.2, 0.03]}>
          <Framed position={[0, 0, 0]} width={2.6} height={1.2}><Sign lines={['MARBLE RULES', 'Tilt the table to roll the marble', 'Avoid the holes. Reach the flag.']} position={[0, 0, 0]} width={2.6} height={1.2} bg="#2a4a6a" fg="#e8f6ff" /></Framed>
        </Interactive>
        <Shelf position={[2.2, 1.4, 0]} width={1.4}><Books position={[-0.6, 0, -0.05]} count={10} seed={7} /></Shelf>
      </OnWall>
      <OnWall dir="West">
        <Box size={[2.4, 1.8, 0.08]} position={[0, 2.1, 0.03]} color="#e9e4da" surface="wood" radius={0.02} />
        <Picture draw={drawView} position={[0, 2.1, 0.075]} width={2.2} height={1.6} basic resolution={220} />
        <Box size={[0.06, 1.6, 0.03]} position={[0, 2.1, 0.09]} color="#e9e4da" radius={0.01} />
        <Box size={[2.2, 0.06, 0.03]} position={[0, 2.1, 0.09]} color="#e9e4da" radius={0.01} />
        <Box size={[2.6, 0.06, 0.22]} position={[0, 1.18, 0.1]} color="#e9e4da" surface="wood" radius={0.01} />
        {[-1.45, 1.45].map((x) => <Box key={x} size={[0.45, 2.1, 0.06]} position={[x, 2.05, 0.12]} color="#2a4a6a" surface="fabric" radius={0.02} />)}
        <Box size={[3.4, 0.05, 0.05]} position={[0, 3.12, 0.14]} color="#888" metal={0.8} radius={0.02} />
        <Plant position={[0.8, 1.21, 0.15]} scale={0.45} />
      </OnWall>
    </>
  );
}

export default function TiltMaze() {
  const puzzle = usePuzzle(14, { par: [120, 300], coachIntro: 'Look down at the table (↓) and drag on it to tilt. Gentle! The marble has real weight.' });
  const [level, setLevel] = useState(0);
  const [falls, setFalls] = useState(0);
  useEffect(() => () => { tilt.target.x = 0; tilt.target.z = 0; }, []);

  const onGoal = () => {
    sfx('ding');
    if (level + 1 >= levels.length) { setLevel(levels.length); puzzle.solve(); }
    else { setLevel(level + 1); puzzle.say('Level 1 cleared! The table flips to level 2.', 'success'); }
  };
  const onHole = () => { setFalls((n) => n + 1); if (falls % 3 === 2) puzzle.coachSay('Smaller tilts! Let the marble roll slowly.', 3000); };

  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const map: Record<string, [number, number]> = { ArrowUp: [-1, 0], w: [-1, 0], ArrowDown: [1, 0], s: [1, 0], ArrowLeft: [0, 1], a: [0, 1], ArrowRight: [0, -1], d: [0, -1] };
    const m = map[e.key];
    if (!m) return;
    e.preventDefault();
    tilt.target.x = m[0] * MAX_TILT;
    tilt.target.z = m[1] * MAX_TILT;
    window.setTimeout(() => { tilt.target.x = 0; tilt.target.z = 0; }, 350);
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects.map((o) => (o.id === 'maze' ? { ...o, text: 'Drag on the table to tilt it (or use the keys below). The marble rolls with real physics. Two levels.' } : o))}
      objective={objective}
      hints={['Look down (↓) to see the whole table. Drag a little, then let go: the table levels out again.', 'Short taps work better than long tilts. Use walls to stop the marble.', 'Level 1: go right, then down the right side to the flag. Level 2: zigzag down the left, then across the bottom.']}
      par={[120, 300]}
      hud={`Level ${Math.min(level + 1, levels.length)} / ${levels.length} · falls ${falls}`}
      successText="Both marbles home. The cups by the door click into place and the lock lets go."
      scene={<Scene solved={puzzle.solved} level={level} onHole={onHole} onGoal={onGoal} />}
      widgets={{
        maze: () => (
          <div data-capture-keys tabIndex={0} onKeyDown={key} style={{ display: 'grid', gap: 6, justifyItems: 'center', outline: 'none' }} aria-label="Tilt with arrow keys or W A S D">
            {[['▲', 'ArrowUp'], ['◀', 'ArrowLeft'], ['▶', 'ArrowRight'], ['▼', 'ArrowDown']].map(([label, k]) => (
              <button key={k} type="button" className={ui.tile} onClick={() => key({ key: k, preventDefault: () => undefined } as unknown as KeyboardEvent<HTMLDivElement>)}>{label}</button>
            ))}
          </div>
        ),
      }}
    />
  );
}

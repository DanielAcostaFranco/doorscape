'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { BallCollider, CuboidCollider, CylinderCollider, Physics, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Quaternion, Vector3 } from 'three';
import { END, firstBreak, hints, objective, objects, orient, pile, SLOTS, START, walls, type Placed, type Tile } from '@/doors/daniel/door-10/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Draggable, DropZone, FocusArea, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { BallProp, Books, Crate, Plant, Shelf, Trophy } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#efe6d3', line: '#e0d4bb', band: '#2b2b2b', stripe: '#c8433b', floor: '#7a5a3a', ceiling: '#f3ecdf', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };

/* Domino run along the table on the west wall (wall-local x). */
const TABLE_Y = 0.835;
const DW = 0.05;
const DH = 0.3;
const DD = 0.15;
const RUN_X = [-1.6, -1.42, -1.24, -1.06, -0.88];
/** Flat layout (before the push): tiles end to end so touching halves sit side by side. */
const FL = 0.26;
const FW = 0.13;
const FT = 0.035;
const FLAT_X = [-1.62, -1.35, -1.08, -0.81, -0.54];
const FLAT_Z = 1.08;
const LOOSE_X = [-1.75, -1.47, -1.19, -0.91, -0.63, -0.35];
const LOOSE_Z = 0.5;
const BALL_X = -0.55;
const PINS: [number, number][] = [[1.25, 0], [1.4, -0.09], [1.4, 0.09], [1.55, -0.18], [1.55, 0], [1.55, 0.18]];

const PIP: Record<number, [number, number][]> = {
  0: [], 1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.28, 0.2], [0.72, 0.2], [0.28, 0.5], [0.72, 0.5], [0.28, 0.8], [0.72, 0.8]],
};

function dominoDrawing([a, b]: Tile): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#d9d3c2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(w * 0.1, h * 0.49, w * 0.8, h * 0.02);
    [a, b].forEach((n, half) => PIP[n].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(w * (0.1 + x * 0.8), h * (half * 0.5 + 0.05 + y * 0.4), w * 0.08, 0, Math.PI * 2); ctx.fill(); }));
  };
}

/** Face of a tile lying flat: left half | right half, read left to right like a classic domino line. */
function dominoDrawingFlat([a, b]: Tile): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#d9d3c2'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1a1a1a'; ctx.fillRect(w * 0.495, h * 0.12, w * 0.01, h * 0.76);
    [a, b].forEach((n, half) => PIP[n].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(w * (half * 0.5 + 0.06 + y * 0.38), h * (0.1 + x * 0.8), h * 0.08, 0, Math.PI * 2); ctx.fill(); }));
  };
}

/** A tile lying flat on the table, long side left to right. */
function FlatDomino({ tile }: { tile: Tile }) {
  const draw = useMemo(() => dominoDrawingFlat(tile), [tile]);
  return (
    <group>
      <Box size={[FL, FT, FW]} position={[0, FT / 2, 0]} color="#cfc9b8" radius={0.008} />
      <Picture draw={draw} position={[0, FT + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} width={FL * 0.96} height={FW * 0.92} resolution={700} />
    </group>
  );
}

function DominoMesh({ tile }: { tile: Tile }) {
  const draw = useMemo(() => dominoDrawing(tile), [tile]);
  return (
    <group>
      <Box size={[DW, DH, DD]} position={[0, 0, 0]} color="#cfc9b8" radius={0.008} />
      <Picture draw={draw} position={[0, 0, DD / 2 + 0.001]} width={DW * 0.9} height={DH * 0.95} resolution={600} />
      <Picture draw={draw} position={[DW / 2 + 0.001, 0, 0]} rotation={[0, Math.PI / 2, 0]} width={DD * 0.9} height={DH * 0.95} resolution={400} />
    </group>
  );
}

/** World-space pose of a point given in west-wall local coordinates. */
const WEST = { pos: new Vector3(-4, 0, 0), rot: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), Math.PI / 2) };
const toWorld = (x: number, y: number, z: number): [number, number, number] => {
  const v = new Vector3(x, y, z).applyQuaternion(WEST.rot).add(WEST.pos);
  return [v.x, v.y, v.z];
};
const WALL_EULER: [number, number, number] = [0, Math.PI / 2, 0];

function PhysicsRun({ tiles, breakAt, onPinsDown }: { tiles: Tile[]; breakAt: number; onPinsDown: () => void }) {
  const first = useRef<RapierRigidBody>(null);
  const last = useRef<RapierRigidBody>(null);
  const ball = useRef<RapierRigidBody>(null);
  const kicked = useRef(false);
  const pins = useRef<(RapierRigidBody | null)[]>([]);
  const fired = useRef(false);
  useEffect(() => {
    const id = window.setTimeout(() => {
      const p = toWorld(RUN_X[0], TABLE_Y + DH * 0.9, 0.8);
      first.current?.applyImpulseAtPoint({ x: 0, y: 0, z: -0.08 }, { x: p[0], y: p[1], z: p[2] }, true);
      sfx('wood', 1.6);
    }, 300);
    const kick = window.setTimeout(() => {
      if (kicked.current || breakAt < tiles.length) return;
      kicked.current = true;
      ball.current?.wakeUp();
      ball.current?.applyImpulse({ x: 0, y: 0, z: -0.9 }, true);
      sfx('bounce');
    }, 1600);
    return () => { window.clearTimeout(id); window.clearTimeout(kick); };
  }, [breakAt, tiles.length]);

  useFrame(() => {
    if (!kicked.current && last.current && breakAt >= tiles.length) {
      const q = last.current.rotation();
      if (new Vector3(0, 1, 0).applyQuaternion(new Quaternion(q.x, q.y, q.z, q.w)).y < 0.85) {
        kicked.current = true;
        ball.current?.applyImpulse({ x: 0, y: 0, z: -0.9 }, true);
        sfx('bounce');
      }
    }
    if (fired.current) return;
    const down = pins.current.filter((rb) => {
      if (!rb) return false;
      const q = rb.rotation();
      const up = new Vector3(0, 1, 0).applyQuaternion(new Quaternion(q.x, q.y, q.z, q.w));
      return up.y < 0.6;
    }).length;
    if (down >= 3) { fired.current = true; sfx('cheer'); onPinsDown(); }
  });

  return (
    <>
      <RigidBody type="fixed" colliders={false} position={toWorld(-1.1, TABLE_Y - 0.035, 0.8)} rotation={WALL_EULER}>
        <CuboidCollider args={[0.8, 0.035, 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={toWorld(0.4, 0.43, 0.8)} rotation={[-0.51, Math.PI / 2, 0]}>
        <CuboidCollider args={[0.82, 0.02, 0.2]} />
      </RigidBody>
      <RigidBody type="fixed" colliders={false} position={[0, -0.05, 0]}><CuboidCollider args={[5, 0.05, 5]} /></RigidBody>
      {tiles.map((tile, i) => (
        <RigidBody key={i} ref={i === 0 ? first : i === tiles.length - 1 ? last : undefined} type={i > breakAt ? 'fixed' : 'dynamic'} colliders={false} position={toWorld(RUN_X[i], TABLE_Y + DH / 2, 0.8)} rotation={WALL_EULER} friction={0.6}>
          <CuboidCollider args={[DW / 2, DH / 2, DD / 2]} mass={0.15} />
          <DominoMesh tile={tile} />
        </RigidBody>
      ))}
      <RigidBody ref={ball} colliders={false} position={toWorld(BALL_X, TABLE_Y + 0.07, 0.8)} restitution={0.2} friction={0.3} linearDamping={0.05}>
        <BallCollider args={[0.07]} mass={0.6} />
        <mesh><sphereGeometry args={[0.07, 32, 20]} /><Mat surface="plastic" color="#1a1a1a" /></mesh>
      </RigidBody>
      {PINS.map(([x, dz], i) => (
        <RigidBody key={i} ref={(rb) => { pins.current[i] = rb; }} colliders={false} position={toWorld(x, 0.19, 0.8 + dz)} friction={0.5}>
          <CylinderCollider args={[0.18, 0.045]} mass={0.08} />
          <mesh><cylinderGeometry args={[0.03, 0.045, 0.36, 16]} /><meshStandardMaterial color="#f7f7f2" roughness={0.3} /></mesh>
          <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.032, 0.032, 0.03, 16]} /><meshStandardMaterial color="#c8433b" /></mesh>
        </RigidBody>
      ))}
    </>
  );
}

function StaticRun({ chain, flip, place, push }: { chain: Placed[]; flip: (i: number) => void; place: (id: string, zone: string) => boolean; push: () => void }) {
  return (
    <OnWall dir="West">
      <FocusArea id="domino-table" center={[-1.05, TABLE_Y, 0.95]} size={[1.9, 1.0]} from={[0, 1.7, 0.9]}>
      {/* Invisible top so a click anywhere on the table zooms in. */}
      <mesh position={[-1.1, TABLE_Y + 0.001, 0.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 1.0]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh>
      <Interactive id="first-domino" position={[FLAT_X[0], TABLE_Y, FLAT_Z]} onSelect={push} sound="wood"><FlatDomino tile={START} /></Interactive>
      {/* Loose tiles waiting at the back of the table */}
      {pile.filter((p) => !chain.some((c) => c.id === p.id)).map((p) => (
        <Draggable key={p.id} id={`loose-${p.id}`} position={[LOOSE_X[pile.indexOf(p)], TABLE_Y, LOOSE_Z]} onDrop={(z) => place(p.id, z)} sound="wood">
          <FlatDomino tile={p.tile} />
        </Draggable>
      ))}
      <DropZone id="pile" position={[-1.05, TABLE_Y + 0.05, LOOSE_Z]} radius={0.25} size={[1.7, 0.2]} rotation={[-Math.PI / 2, 0, 0]} visible={false} />
      {Array.from({ length: SLOTS }, (_, i) => (
        <group key={i}>
          <DropZone id={`gap-${i}`} position={[FLAT_X[i + 1], TABLE_Y + 0.05, FLAT_Z]} radius={0.13} size={[FL, FW]} rotation={[-Math.PI / 2, 0, 0]} accepts={(item) => i === chain.length && item.startsWith("loose-")} />
          {chain[i] ? (
            <Draggable id={`placed-${chain[i].id}`} position={[FLAT_X[i + 1], TABLE_Y, FLAT_Z]} onDrop={(z) => place(chain[i].id, z)}>
              <group onDoubleClick={(e) => { e.stopPropagation(); flip(i); }}><FlatDomino tile={chain[i].tile} /></group>
            </Draggable>
          ) : (
            <mesh position={[FLAT_X[i + 1], TABLE_Y + 0.002, FLAT_Z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[FL, FW]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.18} /></mesh>
          )}
        </group>
      ))}
      <group position={[FLAT_X[4], TABLE_Y, FLAT_Z]}><FlatDomino tile={END} /></group>
      <mesh position={[BALL_X, TABLE_Y + 0.07, 0.8]}><sphereGeometry args={[0.07, 32, 20]} /><Mat surface="plastic" color="#1a1a1a" /></mesh>
      {PINS.map(([x, dz], i) => (
        <group key={i} position={[x, 0.19, 0.8 + dz]}>
          <mesh><cylinderGeometry args={[0.03, 0.045, 0.36, 16]} /><meshStandardMaterial color="#f7f7f2" roughness={0.3} /></mesh>
          <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.032, 0.032, 0.03, 16]} /><meshStandardMaterial color="#c8433b" /></mesh>
        </group>
      ))}
      </FocusArea>
    </OnWall>
  );
}

function Scene({ solved, chain, running, breakAt, flip, place, push, onPinsDown }: { solved: boolean; chain: Placed[]; running: number; breakAt: number; flip: (i: number) => void; place: (id: string, zone: string) => boolean; push: () => void; onPinsDown: () => void }) {
  const tiles: Tile[] = [START, ...chain.map((c) => c.tile), END];
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="lounge" skip={['West.sideR', 'West.floorR', 'North.sideL', 'East.sideL', 'East.sideR', 'South.sideL', 'West.sideL']} />
      <ExitDoor solved={solved} color="#2b2b2b" />
      <OnWall dir="North">
        <Framed position={[2.3, 1.9, 0.03]} width={1.2} height={0.8}><Sign lines={['PINS DOWN', '= DOOR OPEN']} position={[0, 0, 0]} width={1.2} height={0.8} bg="#2b2b2b" fg="#f2f2f2" /></Framed>
        <Plant position={[-2.5, 0, 0.4]} />
      </OnWall>
      <OnWall dir="West">
        <Table position={[-1.1, 0, 0.8]} size={[1.6, 1.0]} color="#2f6b4a" surface="felt" />
        <group position={[0.4, 0.43, 0.8]} rotation={[0, 0, -0.51]}>
          <Box size={[1.64, 0.04, 0.4]} position={[0, 0, 0]} color="#c9a26b" surface="wood" radius={0.01} />
          {[-0.2, 0.2].map((z) => <Box key={z} size={[1.64, 0.08, 0.02]} position={[0, 0.04, z]} color="#8a6440" surface="wood" />)}
        </group>
        <Box size={[1.4, 0.02, 1.0]} position={[1.7, 0.01, 0.8]} color="#e8d9b8" surface="floorboards" />
        <Interactive id="run" position={[-1.1, TABLE_Y + 0.02, 0.4]}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.3]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></Interactive>
        <Label text="DOMINO RUN →" position={[-1.1, 2.4, 0.02]} size={0.18} color="#2b2b2b" />
      </OnWall>
      {running > 0
        ? <Physics key={running} gravity={[0, -9.81, 0]}><PhysicsRun tiles={tiles} breakAt={breakAt} onPinsDown={onPinsDown} /></Physics>
        : <StaticRun chain={chain} flip={flip} place={place} push={push} />}
      <OnWall dir="South">
        <Interactive id="note" position={[0, 2, 0.03]}>
          <Framed position={[0, 0, 0]} width={2.1} height={1.1}><Sign lines={['Fill the gap with 3 tiles.', 'Touching halves must match.', 'Double-click to flip a tile.', 'Then push the first domino.']} position={[0, 0, 0]} width={2.1} height={1.1} bg="#fbf6ea" fg="#2b2b2b" font="Georgia" /></Framed>
        </Interactive>
        <Interactive id="box" position={[0, 0, 0.9]}>
          <Crate position={[0, 0, 0]} size={0.5} />
        </Interactive>
        <Shelf position={[-2.2, 1.6, 0]} width={1.6}><Books position={[-0.7, 0, -0.05]} count={12} seed={4} /></Shelf>
      </OnWall>
      <OnWall dir="East">
        {[0.8, 1.7, 2.6].map((y) => <Box key={y} size={[5, 0.06, 0.45]} position={[0, y, 0.22]} color="#5a3a22" surface="wood" />)}
        {/* Top shelf: club trophies and a couple of balls */}
        {[-1.8, -0.6, 0.6, 1.8].map((x, i) => <Trophy key={x} position={[x, 2.63, 0.22]} style={(['cup', 'star', 'ball', 'cup'] as const)[i]} scale={0.8} />)}
        <BallProp position={[-1.2, 2.75, 0.22]} color="#d9692b" kind="basket" />
        <BallProp position={[1.2, 2.74, 0.22]} color="#f4f4f4" kind="soccer" radius={0.11} />
        {GAME_STACKS.map((stack, i) => {
          let y = i < 5 ? 0.83 : 1.73;
          return (
            <group key={i} position={[-1.9 + (i % 5) * 0.95, 0, 0.22]}>
              {stack.map(([name, color, h], k) => {
                const box = (
                  <group key={name} position={[(k % 2 ? 0.03 : -0.02), y + h / 2, 0]} rotation={[0, (k % 3 - 1) * 0.04, 0]}>
                    <Box size={[0.66, h, 0.36]} position={[0, 0, 0]} color={color} surface="paper" radius={0.008} />
                    <Label text={name} position={[0, 0, 0.181]} size={Math.min(h * 0.55, 0.06)} color="#fff8e8" />
                  </group>
                );
                y += h;
                return box;
              })}
            </group>
          );
        })}
      </OnWall>
    </>
  );
}

const GAME_STACKS: [string, string, number][][] = [
  [['DOMINO', '#c8433b', 0.1], ['LUDO', '#2d63c8', 0.08], ['CHECKERS', '#2b2b2b', 0.09]],
  [['CHESS', '#3b2a1d', 0.12], ['BINGO', '#d39a1f', 0.08]],
  [['YAHTZEE', '#7a4a9a', 0.1], ['MAHJONG', '#2f8f57', 0.12], ['DARTS', '#c8433b', 0.07]],
  [['TRIVIA', '#2d63c8', 0.11]],
  [['POKER', '#1d4a35', 0.08], ['JENGA', '#c8a060', 0.14]],
  [['PUZZLE 1000', '#d39a1f', 0.1], ['PUZZLE 500', '#2f8f57', 0.09]],
  [['BACKGAMMON', '#5a1f2b', 0.12], ['GO', '#2b2b2b', 0.08], ['CARDS', '#c8433b', 0.06]],
  [['TABLE SOCCER', '#2f8f57', 0.14]],
  [['DICE', '#7a4a9a', 0.08], ['RISK', '#3b2a1d', 0.11], ['UNO', '#c8433b', 0.07]],
  [['SNAKES', '#2d63c8', 0.1], ['LADDERS', '#d39a1f', 0.1]],
];

export default function DominoChain() {
  const puzzle = usePuzzle(10, { par: [150, 360], coachIntro: 'Finish the domino run, push it, and let physics do the rest. If the pins go down, so does the lock.' });
  const [chain, setChain] = useState<Placed[]>([]);
  const [running, setRunning] = useState(0);
  const [breakAt, setBreakAt] = useState(99);

  function add(id: string) {
    if (chain.length >= SLOTS || chain.some((c) => c.id === id)) return;
    const tile = pile.find((p) => p.id === id)!.tile;
    const end = chain.length ? chain[chain.length - 1].tile[1] : START[1];
    setChain([...chain, { id, tile: orient(tile, end) }]);
    sfx('wood');
  }
  const flip = (index: number) => { setChain(chain.map((p, i) => (i === index ? { ...p, tile: [p.tile[1], p.tile[0]] } : p))); sfx('click'); };
  const place = (id: string, zone: string) => {
    const inChain = chain.some((c) => c.id === id);
    if (zone.startsWith('gap-') && !inChain) { add(id); return true; }
    if ((zone === 'box' || zone === 'pile') && inChain) { setChain(chain.filter((c) => c.id !== id)); sfx('wood'); return true; }
    return false;
  };

  function push() {
    if (running > 0 || puzzle.solved) return;
    if (chain.length < SLOTS) { puzzle.fail(`The run has a gap. Place ${SLOTS - chain.length} more tile${SLOTS - chain.length > 1 ? 's' : ''}.`); return; }
    const broken = firstBreak(chain);
    setBreakAt(broken === -1 ? 99 : broken - 1);
    setRunning((n) => n + 1);
    puzzle.close();
    if (broken !== -1) window.setTimeout(() => { puzzle.fail(`Clack, clack… the run stops at tile ${broken + 1}: those halves don't match. The run resets.`); setRunning(0); }, 3200);
    else window.setTimeout(() => puzzle.solve(), 6000);
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={[...objects, { id: 'box', wallId: 'south', label: 'Domino box', title: 'Domino box', text: 'Six loose tiles. Pick three for the gap.' }]}
      objective={objective}
      hints={hints}
      par={[150, 360]}
      successText="[6|2] [2|5] [5|3] [3|4] [4|1]. Every domino falls, the ball rolls down the ramp, and STRIKE!"
      hud={running ? '🎳 Running…' : `🁢 ${chain.length} / ${SLOTS} tiles`}
      scene={<Scene solved={puzzle.solved} chain={chain} running={running} breakAt={breakAt} flip={flip} place={place} push={push} onPinsDown={() => puzzle.solve()} />}
      widgets={{
        run: () => runControls(),
        box: () => runControls(),
      }}
    />
  );

  function runControls() {
    return (
      <>
        <div className={ui.row}>{chain.map((p, i) => <button key={p.id} type="button" className={ui.tile} onClick={() => flip(i)} aria-label={`Flip tile ${i + 1}`}>⇄ {p.tile[0]}|{p.tile[1]}</button>)}</div>
        <div className={ui.row}>{pile.map((p) => <button key={p.id} type="button" className={ui.tile} disabled={chain.some((c) => c.id === p.id) || chain.length >= SLOTS || running > 0} onClick={() => add(p.id)}>{p.tile[0]}|{p.tile[1]}</button>)}</div>
        <div className={ui.row}>
          <button type="button" className={ui.secondary} onClick={() => setChain(chain.slice(0, -1))} disabled={!chain.length || running > 0}>Undo</button>
          <button type="button" className={ui.primary} onClick={push} disabled={running > 0}>Push the first domino</button>
        </div>
      </>
    );
  }
}

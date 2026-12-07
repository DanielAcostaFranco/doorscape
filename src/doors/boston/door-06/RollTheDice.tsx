'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useMemo, useRef, useState } from 'react';
import { Euler, type Group } from 'three';
import { brokenRule, DARTS, DICE, hints, objective, objects, walls } from '@/doors/boston/door-06/room';
import { useCanvasTexture, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Draggable, DropZone, FocusArea, HiddenInk, Interactive, Label, Openable, useHold } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { holdMeter } from '@/game/rooms/daniel-theme/engine/store';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, Dartboard, Pennant, Plant, Rug, Shelf, StickyNote, TeamPoster } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#2f6b55', line: '#357a61', band: '#12291f', stripe: '#e8c26a', floor: '#5a3b26', ceiling: '#a8b5ad', pattern: 'panels', bandSurface: 'wood' };
const FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
const ITEMS = { uv: { id: 'uv', label: 'UV flashlight', icon: '🔦', description: 'Shows invisible ink.' } };

const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]], 2: [[0.27, 0.27], [0.73, 0.73]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
};
const faceDraw = (n: number): Draw => (ctx, w, h) => {
  ctx.fillStyle = '#f7f5ef'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = n === 1 ? '#c8102e' : '#1a1a1a';
  PIPS[n].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x * w, y * h, w * 0.085, 0, Math.PI * 2); ctx.fill(); });
};
const FACE_DRAWS = [1, 2, 3, 4, 5, 6].map(faceDraw);
/** Box face order +x, -x, +y, -y, +z, -z → die values (opposites add to 7). */
const FACE_VALUES = [3, 4, 1, 6, 2, 5];
const UP: Record<number, [number, number, number]> = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };

function Die({ value, rolling, locked }: { value: number; rolling: number; locked: boolean }) {
  const t = FACE_DRAWS.map((d) => useCanvasTexture(d, 128, 128)); // eslint-disable-line react-hooks/rules-of-hooks
  const ref = useRef<Group>(null);
  const spin = useRef({ rolling: 0, until: 0 });
  const target = useMemo(() => new Euler(...UP[value]), [value]);
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    if (rolling !== spin.current.rolling) spin.current = { rolling, until: clock.elapsedTime + 0.7 };
    if (clock.elapsedTime < spin.current.until && !locked) {
      ref.current.rotation.x += delta * 14; ref.current.rotation.z += delta * 11;
      ref.current.position.y = 0.2 + Math.abs(Math.sin(clock.elapsedTime * 12)) * 0.15;
    } else {
      ref.current.rotation.x += (target.x - ref.current.rotation.x) * Math.min(delta * 12, 1);
      ref.current.rotation.y += (target.y - ref.current.rotation.y) * Math.min(delta * 12, 1);
      ref.current.rotation.z += (target.z - ref.current.rotation.z) * Math.min(delta * 12, 1);
      ref.current.position.y += (0.2 - ref.current.position.y) * Math.min(delta * 12, 1);
    }
  });
  return (
    <group ref={ref} position={[0, 0.2, 0]}>
      <mesh>
        <boxGeometry args={[0.36, 0.36, 0.36]} />
        {FACE_VALUES.map((v, slot) => <meshStandardMaterial key={slot} attach={`material-${slot}`} map={t[v - 1]} roughness={0.35} />)}
      </mesh>
      {locked && <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.04, 12, 8]} /><meshStandardMaterial color="#c8433b" emissive="#c8433b" emissiveIntensity={2} toneMapped={false} /></mesh>}
    </group>
  );
}

function Cup() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const m = holdMeter.get();
    ref.current.rotation.z = m ? Math.sin(clock.elapsedTime * 30) * 0.25 : 0;
    ref.current.position.y = m ? 0.95 + Math.abs(Math.sin(clock.elapsedTime * 20)) * 0.06 : 0.83;
  });
  return (
    <group ref={ref} position={[1.75, 0.83, 0.8]}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.14, 0.11, 0.3, 28, 1, true]} /><Mat surface="leather" color="#5a2a1a" /></mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.11, 28]} /><Mat surface="leather" color="#3a1a10" /></mesh>
    </group>
  );
}

function Scene({ solved, values, rolling, locked, order, swap, toggleLock, holdCup, spins, spin, drawerOpen, uvTaken, takeUv }: {
  solved: boolean; values: number[]; rolling: number; locked: boolean[]; order: number[]; swap: (die: number, zone: string) => boolean; toggleLock: (i: number) => void;
  holdCup: ReturnType<typeof useHold>; spins: number; spin: () => void; drawerOpen: boolean; uvTaken: boolean; takeUv: () => void;
}) {
  return (
    <>
      <RoomLights color="#fff2d8" />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3.2, 2.4]} color="#1d4a35" border="#e8c26a" />} />
      <Dressing theme="lounge" skip={['South.sideL', 'South.sideR', 'West.sideL', 'West.sideR', 'North.sideR', 'East.highL', 'East.highR', 'South.highR']} />
      <ExitDoor solved={solved} color="#7a2f2f" frame="#e8c26a" />
      <OnWall dir="North">
        {[0, 1, 2, 3].map((i) => <Box key={i} size={[0.22, 0.22, 0.05]} position={[1.4 + i * 0.28, 1.3, 0.03]} color={solved ? '#3ad27a' : '#111'} emissive={solved ? '#1a6a3a' : '#000'} radius={0.02} />)}
        <TeamPoster position={[-2.4, 2.1, 0.02]} team="High Rollers" number="6" color="#12291f" accent="#e8c26a" />
        <Plant position={[2.7, 0, 0.4]} scale={0.9} />
      </OnWall>
      <OnWall dir="West">
        <FocusArea id="dice-area" center={[0, 0.85, 0.8]} size={[3.8, 2.0]} from={[0, 1.3, 1]}>
        <Table position={[0, 0, 0.8]} size={[3.4, 1.2]} color="#1d6b45" surface="felt" />
        <Interactive id="felt" position={[-1.2, 0.84, 0.6]}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 0.3]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></Interactive>
        <HiddenInk text={'RULE 3: big → small,\nleft to right'} position={[-1.2, 0.842, 0.6]} rotation={[-Math.PI / 2, 0, 0]} size={0.09} />
        {order.map((die, slot) => (
          <Draggable key={die} id={`die-${die}`} position={[-0.75 + slot * 0.55, 0.84, 0.8]} onDrop={(zone) => swap(die, zone)} sound="wood">
            <group onDoubleClick={(e) => { e.stopPropagation(); toggleLock(die); }}>
              <Die value={values[die]} rolling={rolling} locked={locked[die]} />
            </group>
          </Draggable>
        ))}
        {Array.from({ length: DICE }, (_, slot) => <DropZone key={slot} id={`slot-${slot}`} position={[-0.75 + slot * 0.55, 1.05, 0.8]} radius={0.25} size={[0.45, 0.45]} rotation={[-Math.PI / 2, 0, 0]} />)}
        <group {...holdCup}><Interactive id="dice" position={[0, 0, 0]} onSelect={() => undefined}><Cup /></Interactive></group>
        <Interactive id="underside" position={[0.3, 0.7, 0.9]}><StickyNote position={[0, 0, 0]} text={'RULE 2:\nno twins'} rotation={[Math.PI / 2, 0, 0.1]} size={0.22} /></Interactive>
        </FocusArea>
      </OnWall>
      <OnWall dir="East">
        <Interactive id="darts" position={[0, 2.0, 0.04]} scale={1.5}>
          <Dartboard position={[0, 0, 0]} />
          {[[0.07, 0.17], [-0.15, -0.02], [-0.1, -0.2]].map(([x, y], i) => (
            <group key={i} position={[x, y, 0.06]} rotation={[0.2, -0.2 + i * 0.15, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.06]}><cylinderGeometry args={[0.006, 0.01, 0.12, 8]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} /></mesh>
              <mesh position={[0, 0, 0.14]}><boxGeometry args={[0.05, 0.002, 0.05]} /><meshStandardMaterial color={['#c8433b', '#2d63c8', '#f2c230'][i]} /></mesh>
            </group>
          ))}
          <Label text={'RULE 1: the dice score\nwhat the darts score'} position={[0, -0.42, 0]} size={0.07} color="#f3ede3" font="'Chalkboard', 'Comic Sans MS', Arial" />
        </Interactive>
        <Sign lines={[`DARTS: ${DARTS.join(' · ')}`]} position={[2.2, 2.6, 0.03]} width={1.4} height={0.3} bg="#12291f" fg="#e8c26a" font="Courier New" />
        <Shelf position={[-2.2, 1.7, 0]} width={1.6}><Books position={[-0.7, 0, -0.05]} count={10} seed={6} /></Shelf>
        <Shelf position={[-2.2, 2.4, 0]} width={1.6}><Books position={[-0.7, 0, -0.05]} count={9} seed={9} /></Shelf>
        <Pennant position={[2.2, 1.7, 0.02]} text="GAME NIGHT" color="#e8c26a" fg="#12291f" width={1.2} />
      </OnWall>
      <OnWall dir="South">
        <Sign lines={['HOUSE OF', 'DICE']} position={[0, 2.7, 0.03]} width={2.2} height={0.8} bg="#12291f" fg="#e8c26a" font="Georgia" />
        {[-2.3, 2.3].map((x, i) => <Framed key={x} position={[x, 2.2, 0.03]} width={0.7} height={0.95} color="#e8c26a"><Sign lines={[i ? 'K ♠' : 'A ♥']} position={[0, 0, 0]} width={0.7} height={0.95} bg="#f7f3e8" fg={i ? '#111' : '#c8433b'} font="Georgia" /></Framed>)}
        <Interactive id="foosball" position={[0, 0, 0.9]} onSelect={spin} sound="wood">
          <Box size={[2.2, 0.35, 1.1]} position={[0, 0.85, 0]} color="#3b2a1d" surface="wood" radius={0.02} />
          <mesh position={[0, 1.031, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.0, 0.95]} /><Mat surface="grass" color="#2f8f57" /></mesh>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => <Box key={`${sx}${sz}`} size={[0.08, 0.7, 0.08]} position={[sx * 1, 0.35, sz * 0.5]} color="#222" />)}
          {[-0.7, -0.25, 0.25, 0.7].map((x, i) => (
            <group key={x} position={[x, 1.12, 0]} rotation={[0, 0, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.015, 0.015, 1.5, 10]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} /></mesh>
              <group rotation={[0, 0, (spins * Math.PI * 2) / 3 + i]}>
                {[-0.25, 0, 0.25].map((z) => <Box key={z} size={[0.05, 0.16, 0.04]} position={[0, -0.06, z]} color={i % 2 ? '#c8433b' : '#2d63c8'} radius={0.01} />)}
              </group>
            </group>
          ))}
          <Openable open={drawerOpen} kind="drawer" position={[0, 0.6, 0.55]} amount={0.3}>
            <Box size={[0.5, 0.15, 0.3]} position={[0, 0, -0.15]} color="#5a3a22" surface="wood" />
          </Openable>
        </Interactive>
        {drawerOpen && !uvTaken && (
          <Interactive id="uv-light" position={[0, 0.72, 1.6]} onSelect={takeUv} sound={null}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.04, 0.22, 16]} /><meshStandardMaterial color="#3a2a6a" metalness={0.6} roughness={0.3} /></mesh>
            <mesh position={[0.12, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.02, 16]} /><meshStandardMaterial color="#c77dff" emissive="#c77dff" emissiveIntensity={2} toneMapped={false} /></mesh>
          </Interactive>
        )}
      </OnWall>
    </>
  );
}

export default function RollTheDice() {
  const puzzle = usePuzzle(6, { items: ITEMS, par: [180, 420], coachIntro: 'Three house rules are hidden in this room. Find them all before you roll in.' });
  const [values, setValues] = useState([1, 1, 1, 1]);
  const [locked, setLocked] = useState([false, false, false, false]);
  const [order, setOrder] = useState([0, 1, 2, 3]);
  const [rolling, setRolling] = useState(0);
  const [spins, setSpins] = useState(0);
  const [uvTaken, setUvTaken] = useState(false);
  const drawerOpen = spins >= 3;

  const holdCup = useHold({
    label: 'Shake the cup',
    ms: 900,
    onRelease: (v) => {
      if (v < 0.3) { puzzle.say('Shake it longer!', null); return; }
      setValues((list) => list.map((val, i) => (locked[i] ? val : 1 + Math.floor(Math.random() * 6))));
      setRolling((n) => n + 1);
      sfx('wood', 1.3); window.setTimeout(() => sfx('wood', 1.6), 120); window.setTimeout(() => sfx('wood', 1.2), 260);
    },
  });

  const swap = (die: number, zone: string) => {
    const slot = Number(zone.split('-')[1]);
    const from = order.indexOf(die);
    if (from === slot) return false;
    const next = [...order];
    [next[from], next[slot]] = [next[slot], next[from]];
    setOrder(next);
    return true;
  };
  const toggleLock = (die: number) => { setLocked((l) => l.map((v, i) => (i === die ? !v : v))); sfx('click'); };
  const spin = () => {
    const next = spins + 1;
    setSpins(next);
    sfx('whoosh');
    if (next === 3) { sfx('unlock'); puzzle.coachSay('Click! A little drawer popped open under the goal.'); }
  };
  const takeUv = () => { setUvTaken(true); puzzle.unlockTool('uv'); puzzle.coachSay('A UV flashlight! Pick it from the tools on the left and shine it around.'); };

  const shown = order.map((die) => values[die]);

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[180, 420]}
      successText="6, 5, 4, 3: eighteen like the darts, no twins, biggest to smallest. The dice lock clicks open."
      intercept={(id) => { if (id === 'foosball') { spin(); return true; } return false; }}
      scene={<Scene solved={puzzle.solved} values={values} rolling={rolling} locked={locked} order={order} swap={swap} toggleLock={toggleLock} holdCup={holdCup} spins={spins} spin={spin} drawerOpen={drawerOpen} uvTaken={uvTaken} takeUv={takeUv} />}
      notes={{ underside: { headline: 'RULE 2', text: 'No twins.', color: '#ffe27a' } }}
      widgets={{
        dice: () => (
          <>
            <div className={ui.row}>
              {order.map((die, slot) => (
                <button key={die} type="button" className={`${ui.tile} ${ui.big}`} aria-pressed={locked[die]} onClick={() => toggleLock(die)} aria-label={`Position ${slot + 1}: ${values[die]}${locked[die] ? ', locked' : ''}`}>{FACES[values[die] - 1]}</button>
              ))}
            </div>
            <div className={ui.row}>
              {[0, 1, 2].map((slot) => <button key={slot} type="button" className={ui.secondary} onClick={() => swap(order[slot], `slot-${slot + 1}`)}>Swap {slot + 1}↔{slot + 2}</button>)}
            </div>
            <div className={ui.row}>
              <button type="button" className={ui.secondary} {...holdCup} style={{ touchAction: 'none' }}>Hold to shake</button>
              <button type="button" className={ui.primary} onClick={() => { const rule = brokenRule(shown); if (rule) puzzle.fail(rule); else puzzle.solve(); }}>Roll them in</button>
            </div>
          </>
        ),
      }}
    />
  );
}

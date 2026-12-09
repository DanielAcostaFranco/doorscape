'use client';

import { Line } from '@react-three/drei';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useState, useSyncExternalStore } from 'react';
import { pads } from '@/doors/jenna/door-02/room';
import { CHEAT_SHEET } from '@/doors/jenna/door-19/room';
import { banners, FINAL_DISTANCE, GLORY_CODE, hints, MIRRORS, objective, objects, SIMON_LENGTH, STAGE_NAME, STAGES, START_TILT, TARGET, trace, walls, type Stage } from '@/doors/daniel/door-20/room';
import { useCompletedDoorIds } from '@/state/useProgress';
import { drawShape, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import type { Item } from '@/game/rooms/daniel-theme/engine/game';
import { Draggable, DropZone, FocusArea, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, OnWall, PanelMesh, Picture, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Bench, Pennant, Plant } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { FlightBall, Hoop, HoopShot, ShooterBall, useHoop } from '@/doors/jenna/door-19/MovingHoop';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import { ControlledDials, SimonPads, useSimon } from '@/game/rooms/daniel-theme/widgets';

const palette: Palette = { wall: '#1b2233', line: '#222b40', band: '#0e121c', stripe: '#d4af37', floor: '#6b4a2f', ceiling: '#121826', pattern: 'panels', wallSurface: 'concrete', bandSurface: 'wood', floorSurface: 'court' };
const ITEMS: Record<string, Item> = { whistle: { id: 'whistle', label: 'Referee whistle', icon: '📯', description: 'From Door 09.' } };
const CELL = 0.3;
const LASER_ORIGIN: [number, number] = [-1.9, 0.85];
const gridPos = (x: number, y: number): [number, number, number] => [LASER_ORIGIN[0] + x * CELL, LASER_ORIGIN[1] + y * CELL, 0.12];

const padDrawings: Draw[] = pads.map((pad) => (ctx, w, h) => {
  ctx.fillStyle = pad.color; ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 40); ctx.fill();
  ctx.fillStyle = '#fff'; drawShape(ctx, pad.shape, w / 2, h / 2, w * 0.28); ctx.fill();
});

const bannerDrawings: Draw[] = banners.map((b) => (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#5a1f2b';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h * 0.82); ctx.lineTo(w / 2, h); ctx.lineTo(0, h * 0.82); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d4af37'; drawShape(ctx, b.shape, w / 2, h * 0.28, w * 0.22); ctx.fill();
  ctx.font = `bold ${w * 0.32}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(b.titles), w / 2, h * 0.58, w * 0.92);
  ctx.font = `${w * 0.1}px Georgia`; ctx.fillText(b.titles === 1 ? 'TITLE' : 'TITLES', w / 2, h * 0.73, w * 0.92);
});

interface SceneProps {
  solved: boolean; done: Stage[]; lit: number | null; pressPad: (i: number) => void; applyToSimon: (item: string) => boolean;
  whistleOnBench: boolean; takeWhistle: () => void; plugged: boolean; plug: () => boolean; tilts: ('/' | '\\')[]; flipMirror: (i: number) => void;
  hoop: ReturnType<typeof useHoop>; glory: number[]; setGlory: (d: number[]) => void;
}

function Scene(p: SceneProps) {
  const beam = trace(p.tilts);
  return (
    <>
      <RoomLights color="#fff1d6" intensity={20} />
      <RoomShell palette={palette} />
      <Dressing theme="arena" skip={['South.sideR', 'West.highL', 'West.highR', 'North.sideR', 'North.highR', 'East.sideL', 'East.sideR', 'West.sideL']} />
      <ExitDoor solved={p.solved} color="#d4af37" frame="#5a1f2b" />
      <OnWall dir="North">
        <Sign lines={['THE GRAND ARENA']} position={[0, 3.45, 0.03]} width={3} height={0.4} bg="#0e121c" fg="#d4af37" font="Georgia" basic />
        {STAGES.map((stage, i) => (
          <group key={stage} position={[-2.75 + i * 0.42, 1.75, 0.05]}>
            <mesh><circleGeometry args={[0.15, 24]} /><meshStandardMaterial color={p.done.includes(stage) ? '#3ad27a' : '#3a0c0c'} emissive={p.done.includes(stage) ? '#3ad27a' : '#000'} emissiveIntensity={2} toneMapped={false} /></mesh>
            <Label text={STAGE_NAME[stage]} position={[0, -0.24, 0]} size={0.06} color="#c9d4ff" />
          </group>
        ))}
        <Pennant position={[2.3, 2.9, 0.02]} text="FINALS" color="#d4af37" fg="#0e121c" width={1.2} />
        <Plant position={[2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="East">
        <Box size={[3.2, 2.8, 0.12]} position={[0, 1.95, 0.06]} color="#0b0d16" metal={0.4} radius={0.06} />
        <Interactive id="simon" position={[0, 1.95, 0.14]} onUse={p.applyToSimon} onSelect={() => undefined}>
          {pads.map((pad, i) => (
            <group key={pad.shape} position={[i % 2 === 0 ? -0.7 : 0.7, i < 2 ? 0.65 : -0.65, p.lit === i ? 0.1 : 0]} scale={p.lit === i ? 1.1 : 1}>
              <Interactive id={`pad-${i}`} onSelect={() => p.pressPad(i)} onUse={p.applyToSimon} sound={null}>
                {/* Lit pad: a white halo behind it and a bright wash on top. Others dim while one is lit. */}
                {p.lit === i && <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.45, 1.35]} /><meshBasicMaterial color="#fffbe0" toneMapped={false} /></mesh>}
                <Picture draw={padDrawings[i]} position={[0, 0, 0]} width={1.25} height={1.15} basic />
                {p.lit === i && <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.25, 1.15]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.35} toneMapped={false} depthWrite={false} /></mesh>}
                {p.lit !== null && p.lit !== i && <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.25, 1.15]} /><meshBasicMaterial color="#000" transparent opacity={0.6} depthWrite={false} /></mesh>}
              </Interactive>
              {p.lit === i && <pointLight position={[0, 0, 0.6]} intensity={6} distance={3} color={pad.color} />}
            </group>
          ))}
        </Interactive>
        {p.done.includes('memory') && <Sign lines={['✓ MEMORY']} position={[0, 3.55, 0.05]} width={1.4} height={0.3} bg="#0e121c" fg="#3ad27a" basic />}
        <Bench position={[0, 0, 1.2]} length={2.4} />
        {p.whistleOnBench && (
          <Interactive id="whistle-bench" position={[0.6, 0.53, 1.2]} onSelect={p.takeWhistle} sound={null}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.03, 0.09, 16]} /><meshStandardMaterial color="#c0c6cf" metalness={0.95} roughness={0.15} /></mesh>
          </Interactive>
        )}
      </OnWall>
      <OnWall dir="West">
        <Interactive id="banners" position={[0, 2.6, 0.04]}>
          {banners.map((b, i) => <Picture key={b.shape} draw={bannerDrawings[i]} position={[-2.1 + i * 1.4, 0, 0]} width={0.9} height={1.35} transparent />)}
        </Interactive>
        <Interactive id="panel" position={[2.4, 1.0, 0.08]} focus={[1.2, 1.2]}><group scale={2}><PanelMesh screen={p.done.includes('glory') ? '#3ad27a' : '#d4af37'} /></group></Interactive>
        <FocusArea id="laser-area" center={[-0.8, 0.85, 0.04]} size={[3.1, 1.9]}>
        <Interactive id="laser" position={[-1.0, 0.9, 0.04]}>
          <Box size={[2.6, 1.3, 0.04]} position={[0, 0.05, 0]} color="#0b0d16" metal={0.5} radius={0.03} />
        </Interactive>
          <Box size={[0.2, 0.12, 0.12]} position={[LASER_ORIGIN[0] - 0.1, LASER_ORIGIN[1], 0.12]} color="#c8433b" metal={0.6} radius={0.02} />
          {MIRRORS.map((m, i) => (
            <Interactive key={i} id={`mirror-${i}`} position={gridPos(m.x, m.y)} onSelect={() => p.flipMirror(i)} sound="glass">
              <group rotation={[0, 0, p.tilts[i] === '/' ? Math.PI / 4 : -Math.PI / 4]}>
                <Box size={[0.26, 0.03, 0.08]} position={[0, 0, 0]} color="#dfe8ef" metal={1} rough={0.05} />
              </group>
            </Interactive>
          ))}
          <mesh position={gridPos(TARGET.x, TARGET.y)}><circleGeometry args={[0.08, 24]} /><meshStandardMaterial color={p.done.includes('laser') ? '#3ad27a' : '#ffd34d'} emissive={p.done.includes('laser') ? '#3ad27a' : '#5a4100'} emissiveIntensity={2} toneMapped={false} /></mesh>
          {p.plugged && beam.points.length > 1 && <Line points={beam.points.map(([x, y]) => gridPos(x, y))} color="#ff2a2a" lineWidth={3} toneMapped={false} />}
          <Box size={[0.12, 0.16, 0.04]} position={[-0.2, 0.15, 0.04]} color="#f2f2ee" radius={0.01} />
          <Label text="SOCKET" position={[-0.2, 0.32, 0.05]} size={0.05} color="#c9d4ff" />
          {!p.plugged && (
            <>
              <Line points={[[LASER_ORIGIN[0] - 0.2, LASER_ORIGIN[1], 0.1], [-1.2, 0.3, 0.3], [0.4, 0.15, 0.4]]} color="#111" lineWidth={3} />
              <Draggable id="plug" position={[0.4, 0.15, 0.4]} onDrop={() => p.plug()} sound="plastic"><Box size={[0.06, 0.08, 0.06]} position={[0, 0, 0]} color="#f2c230" radius={0.01} /></Draggable>
              <DropZone id="socket" position={[-0.2, 0.15, 0.08]} radius={0.2} size={[0.2, 0.2]} accepts={(id) => id === 'plug'} />
            </>
          )}
          {p.plugged && <Line points={[[LASER_ORIGIN[0] - 0.2, LASER_ORIGIN[1], 0.1], [-1.0, 0.3, 0.2], [-0.2, 0.15, 0.08]]} color="#111" lineWidth={3} />}
        </FocusArea>
      </OnWall>
      <OnWall dir="South">
        <Interactive id="hoop" position={[-0.6, 0, 0]}><Hoop distance={FINAL_DISTANCE[0]} hoop={p.hoop} /></Interactive>
        <group position={[-0.6, 0, 0]}><ShooterBall hoop={p.hoop} disabled={p.done.includes('shot')} /><FlightBall hoop={p.hoop} /></group>
        <Interactive id="sheet" position={[2.5, 1.5, 0.04]}>
          <Sign lines={['AT 55°', ...CHEAT_SHEET.map(([d, pw]) => `${d} m → ${pw.toFixed(1)}`)]} position={[0, 0, 0]} width={1.2} height={1.1} bg="#ffffff" fg="#222" font="Courier New" />
        </Interactive>
      </OnWall>
    </>
  );
}

function GrandArenaRoom({ hasWhistle }: { hasWhistle: boolean }) {
  const puzzle = usePuzzle(20, { items: ITEMS, startItems: hasWhistle ? ['whistle'] : [], par: [420, 900], coachIntro: hasWhistle ? 'The final! You still have the referee whistle from Door 09: you will need it.' : 'The final! Four locks stand between you and glory.' });
  const [done, setDone] = useState<Stage[]>([]);
  const [whistleOnBench, setWhistleOnBench] = useState(!hasWhistle);
  const [simonArmed, setSimonArmed] = useState(false);
  const [plugged, setPlugged] = useState(false);
  const [tilts, setTilts] = useState(START_TILT);
  const [glory, setGlory] = useState([0, 0, 0, 0]);

  function complete(stage: Stage) {
    if (done.includes(stage)) return;
    const next = [...done, stage];
    setDone(next);
    sfx('cheer');
    if (next.length === STAGES.length) puzzle.solve();
    else puzzle.say(`${STAGE_NAME[stage]} lock open! ${next.length} of ${STAGES.length}.`, 'unlock');
  }

  const simon = useSimon({ pads, length: SIMON_LENGTH, onWin: () => complete('memory'), onFail: () => { setSimonArmed(false); puzzle.fail('Wrong pad! The crowd boos. Blow the whistle to try again.'); } });
  const hoop = useHoop({ distances: FINAL_DISTANCE, needed: 1, onMake: () => {}, onMiss: (m) => puzzle.fail(m.replace(' The streak resets and the hoop goes back to the start.', ' Try again.')), onWin: () => complete('shot') });

  const applyToSimon = (item: string) => {
    if (item !== 'whistle' || done.includes('memory')) return false;
    sfx('whistle');
    puzzle.hold(null); // Free the hand so the pads can be pressed.
    setSimonArmed(true);
    window.setTimeout(() => simon.start(), 700);
    return true;
  };
  const flipMirror = (i: number) => {
    if (!plugged) { puzzle.coachSay('The laser has no power. Plug it in first.', 3000); return; }
    const next = tilts.map((t, k) => (k === i ? (t === '/' ? '\\' : '/') : t)) as typeof tilts;
    setTilts(next);
    if (trace(next).hit) complete('laser');
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[420, 900]}
      dust="#ffe9a8"
      successText="Memory, Glory, Light and the Final shot. The Grand Exit opens: only the final door is left: the Midnight Fair."
      hud={`🏆 Locks ${done.length} / ${STAGES.length}`}
      intercept={(id) => {
        if (id === 'whistle-bench') { setWhistleOnBench(false); puzzle.addItem('whistle'); return true; }
        if (id === 'simon' && puzzle.inHand) { applyToSimon(puzzle.inHand); return true; }
        return false;
      }}
      scene={(
        <Scene
          solved={puzzle.solved} done={done} lit={simon.lit} pressPad={(i) => simon.press(i)} applyToSimon={applyToSimon}
          whistleOnBench={whistleOnBench} takeWhistle={() => { setWhistleOnBench(false); puzzle.addItem('whistle'); puzzle.coachSay('Hold the whistle (click it below) and click the Simon wall.'); }}
          plugged={plugged} plug={() => { setPlugged(true); sfx('click'); puzzle.coachSay('The laser hums to life. Flip the mirrors!'); return true; }}
          tilts={tilts} flipMirror={flipMirror} hoop={hoop} glory={glory} setGlory={setGlory}
        />
      )}
      widgets={{
        simon: () => (done.includes('memory') ? null : simonArmed ? <SimonPads simon={simon} pads={pads} /> : null),
        panel: () => (done.includes('glory') ? null : <ControlledDials values={glory} onChange={setGlory} button="Enter" onSubmit={() => (glory.every((d, i) => d === GLORY_CODE[i]) ? complete('glory') : puzzle.fail('ACCESS DENIED. Think back to the very first lineup.'))} />),
        laser: () => (
          <>
            <div className={ui.row}>{tilts.map((t, i) => <button key={i} type="button" className={`${ui.tile} ${ui.big}`} onClick={() => flipMirror(i)} aria-label={`Mirror ${i + 1}: ${t === '/' ? 'slash' : 'backslash'}`}>{t}</button>)}</div>
          </>
        ),
        hoop: () => (done.includes('shot') ? null : <HoopShot hoop={hoop} />),
      }}
    />
  );
}

const subscribeHydration = () => () => {};

export default function GrandArena() {
  const completed = useCompletedDoorIds();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  return hydrated ? <GrandArenaRoom hasWhistle={completed.includes('daniel-09')} /> : null;
}

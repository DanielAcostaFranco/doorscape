'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useRef, useState } from 'react';
import type { Group, Mesh } from 'three';
import { diveFor, hints, KEEPER_NEXT, KICKS, objective, objects, SIDE_NAME, walls, type Side } from '@/doors/brynlee/door-13/room';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { useCursor } from '@react-three/drei';
import { Ball, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { Bleachers, Cone, Pennant, Person, TeamPoster, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import { beep } from '@/game/rooms/daniel-theme/widgets';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';

const palette: Palette = { wall: '#cfe3f2', line: '#bdd4e6', band: '#1d6b45', stripe: '#ffffff', floor: '#2f8f57', ceiling: '#e8f1f8', pattern: 'plain', floorSurface: 'grass', bandSurface: 'tile' };
const X: Record<Side, number> = { L: -1.1, C: 0, R: 1.1 };

const drawNet: Draw = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(240,244,248,0.85)'; ctx.lineWidth = 1.5;
  const step = 9;
  for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
};

function Keeper({ dive }: { dive: Side | null }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const tx = dive ? X[dive] : 0;
    const tr = dive === 'L' ? 0.9 : dive === 'R' ? -0.9 : 0;
    ref.current.position.x += (tx - ref.current.position.x) * Math.min(delta * 8, 1);
    ref.current.rotation.z += (tr - ref.current.rotation.z) * Math.min(delta * 8, 1);
  });
  return (
    <group ref={ref} position={[0, 0, 0.6]}>
      <Person shirt="#f2c230" shorts="#111" socks="#f2c230" number="1" arms="out" gloves="#2fbf71" />
    </group>
  );
}

function SwipeBall({ onShoot, hidden }: { onShoot: (side: Side) => void; hidden: boolean }) {
  const start = useRef<[number, number] | null>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !hidden, 'grab');
  if (hidden) return null;
  return (
    <group
      position={[0, 0.13, 0.95]}
      onPointerDown={(e) => { e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); start.current = [e.nativeEvent.clientX, e.nativeEvent.clientY]; }}
      onPointerUp={(e) => {
        if (!start.current) return;
        e.stopPropagation();
        const dx = e.nativeEvent.clientX - start.current[0];
        const dy = e.nativeEvent.clientY - start.current[1];
        start.current = null;
        if (dy > -30) return;
        onShoot(dx < -40 ? 'L' : dx > 40 ? 'R' : 'C');
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Ball position={[0, 0, 0]} kind="soccer" color="#ffffff" radius={0.13} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}><circleGeometry args={[0.18, 24]} /><meshBasicMaterial color="#fff" /></mesh>
    </group>
  );
}

function ShotBall({ aim, shot }: { aim: Side | null; shot: number }) {
  const ref = useRef<Mesh>(null);
  const t0 = useRef<{ shot: number; time: number } | null>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    if (!aim) { ref.current.visible = false; return; }
    if (!t0.current || t0.current.shot !== shot) t0.current = { shot, time: clock.elapsedTime };
    const t = Math.min((clock.elapsedTime - t0.current.time) / 0.45, 1);
    ref.current.visible = true;
    ref.current.position.set(X[aim] * t, 0.15 + Math.sin(t * Math.PI) * 0.5 + t * 0.45, 0.95 - t * 0.6);
  });
  return <mesh ref={ref}><sphereGeometry args={[0.12, 24, 16]} /><meshStandardMaterial color="#ffffff" roughness={0.4} /></mesh>;
}

function Scene({ select, solved, scored, dive, aim, shot, onShoot, flying }: { select: (id: string) => void; solved: boolean; scored: number; dive: Side | null; aim: Side | null; shot: number; onShoot: (side: Side) => void; flying: boolean }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="stadium" skip={['South.sideL', 'South.sideR', 'South.floorL', 'South.floorR', 'East.sideL', 'East.sideR', 'South.highL', 'West.sideL', 'South.highR']} hideTrash={['dress-North-floorR', 'dress-East-floorL']} hideSideTables={['dress-West-sideR']} coatRackShirtColor="#f2c230" />
      <ExitDoor solved={solved} color="#1d6b45" />
      <OnWall dir="North">
        {Array.from({ length: KICKS }, (_, i) => (
          <mesh key={i} position={[-0.6 + i * 0.3, 3.25, 0.05]}>
            <circleGeometry args={[0.1, 20]} />
            <meshBasicMaterial color={i < scored ? '#3ad27a' : '#333'} toneMapped={false} />
          </mesh>
        ))}
      </OnWall>
      <OnWall dir="East">
        <mesh position={[0, 2.0, 0.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 3.92, 20]} /><meshStandardMaterial color="#f4f6f8" roughness={0.35} /></mesh>
        {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.0, 0.4]}><cylinderGeometry args={[0.06, 0.06, 2.0, 20]} /><meshStandardMaterial color="#f4f6f8" roughness={0.35} /></mesh>)}
        {/* Net: back, roof and sides */}
        <Picture draw={drawNet} position={[0, 1.0, 0.06]} width={3.8} height={2} transparent resolution={160} />
        <Picture draw={drawNet} position={[0, 2.0, 0.23]} rotation={[Math.PI / 2, 0, 0]} width={3.8} height={0.34} transparent resolution={160} />
        {[-1.9, 1.9].map((x) => <Picture key={x} draw={drawNet} position={[x, 1.0, 0.23]} rotation={[0, Math.PI / 2, 0]} width={0.34} height={2} transparent resolution={160} />)}
        <Interactive id="keeper" onSelect={select} position={[0, 0, 0]}><Keeper dive={dive} /></Interactive>
        <ShotBall aim={aim} shot={shot} />
        <SwipeBall onShoot={onShoot} hidden={flying || solved} />
        <Interactive id="spot" position={[0, 0.02, 1.4]} onSelect={select}><mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 0.5]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></Interactive>
      </OnWall>
      <OnWall dir="South">
        <Bleachers position={[0, 0, 0]} width={5.4} rows={3} color="#1d6b45" alt="#ffffff" />
        <Pennant position={[-2.2, 2.9, 0.02]} text="HOME" color="#1d6b45" fg="#fff" width={1.2} />
        <Sign lines={['PENALTY SHOOTOUT']} position={[1.2, 3.1, 0.03]} width={2.6} height={0.5} bg="#1d6b45" fg="#fff" />
      </OnWall>
      <OnWall dir="West">
        <Table position={[0, 0, 0.6]} size={[1.8, 0.8]} />
        <WaterBottle position={[0.6, 0.83, 0.6]} />
        <TeamPoster position={[2.4, 2.2, 0.02]} team="The Wall" number="1" color="#f2c230" accent="#111" width={0.8} />
        <Cone position={[-2.6, 0, 0.5]} />
        <Interactive id="report" onSelect={select} position={[0, 2.3, 0.03]}>
          <Sign lines={['SCOUTING REPORT', 'KEEPER\'S NEXT MOVES (YOUR VIEW)', KEEPER_NEXT.map((side) => SIDE_NAME[side].toUpperCase()).join(' · '), 'SHOOT THE OPPOSITE SIDE']} position={[0, 0, 0]} width={3} height={1.6} bg="#fffdf2" fg="#1a2533" font="Courier New" />
        </Interactive>
      </OnWall>
    </>
  );
}

export default function PenaltyShootout() {
  const puzzle = usePuzzle(13, { par: [120, 300], coachIntro: 'Five penalties in a row. Swipe the ball toward the corner you want, and study the keeper first!' });
  const [kick, setKick] = useState(0);
  const [shot, setShot] = useState({ n: 0, aim: null as Side | null, dive: null as Side | null });
  const [flying, setFlying] = useState(false);

  function shoot(aim: Side) {
    if (flying) return;
    const dive = diveFor(kick);
    setShot({ n: shot.n + 1, aim, dive });
    setFlying(true);
    sfx('thud');
    window.setTimeout(() => { setFlying(false); setShot((s) => ({ ...s, aim: null, dive: null })); }, 1400);
    if (aim === dive) sfx('leather'); else window.setTimeout(() => sfx('cheer'), 450);
    if (aim === dive) {
      beep(140, 400);
      setKick(0);
      puzzle.fail(`Saved! He dived ${SIDE_NAME[dive].toLowerCase()} (your view). The keeper resets: back to kick 1.`);
    } else if (kick + 1 === KICKS) {
      beep(660, 300);
      setKick(KICKS);
      puzzle.solve();
    } else {
      beep(520, 200);
      setKick(kick + 1);
      puzzle.say(`GOAL! He dived ${SIDE_NAME[dive].toLowerCase()}. ${kick + 1} of ${KICKS}.`);
    }
  }

  const shootControls = (
    <>
      <div className={ui.row}>
        {(['L', 'C', 'R'] as Side[]).map((side) => <button key={side} type="button" className={`${ui.tile} ${ui.big}`} style={{ minWidth: 90 }} onClick={() => shoot(side)}>{SIDE_NAME[side]}</button>)}
      </div>
    </>
  );

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      successText="Five for five. The keeper never broke his pattern, and you read it perfectly."
      scene={<Scene select={puzzle.select} solved={puzzle.solved} scored={kick} dive={shot.dive} aim={shot.aim} shot={shot.n} onShoot={shoot} flying={flying} />}
      par={[120, 300]}
      hud={`Goals ${kick} / ${KICKS}`}
      widgets={{
        keeper: () => shootControls,
        spot: () => shootControls,
      }}
    />
  );
}

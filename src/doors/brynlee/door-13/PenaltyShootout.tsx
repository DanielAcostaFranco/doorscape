'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useRef, useState } from 'react';
import { Matrix4, Plane, Vector3, type Group, type Mesh, type MeshBasicMaterial, type Object3D, type Ray } from 'three';
import { diveFor, hints, KEEPER_NEXT, KICKS, objective, objects, SIDE_NAME, walls, type Side } from '@/doors/brynlee/door-13/room';
import { focusOn, Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { focusStore, useStore } from '@/game/rooms/daniel-theme/engine/store';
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
/** The goal and keeper are drawn smaller and pushed to the wall so the spot feels about 11 m away. */
const GOAL_SCALE = 0.72;
const SPOT_Z = 1.5;
/** The goal, in its own (unscaled) units: back net near the wall, posts out front, keeper on the line. */
const GOAL_OFFSET = 0.04;
const LINE = 0.8;
const BACK = 0.06;
const KEEPER_Z = 0.9;
const world = (localZ: number) => GOAL_OFFSET + localZ * GOAL_SCALE;
/** The goal mouth, in East-wall coordinates. */
const MOUTH_Z = world(LINE);
const MOUTH_HALF = 1.86 * GOAL_SCALE;
const MOUTH_TOP = 1.95 * GOAL_SCALE;
type Target = [number, number];

/** Keep a shot inside the frame, just off the posts and bar. */
function clampTarget([x, y]: Target): Target {
  return [Math.max(-MOUTH_HALF + 0.12, Math.min(MOUTH_HALF - 0.12, x)), Math.max(0.13, Math.min(MOUTH_TOP - 0.12, y))];
}
/** Which third of the goal a shot goes to. */
function sideOf([x]: Target): Side {
  const third = MOUTH_HALF / 3;
  return x < -third ? 'L' : x > third ? 'R' : 'C';
}
function defaultTarget(side: Side): Target {
  return [X[side] * 1.0 * GOAL_SCALE, (side === 'C' ? 1.05 : 0.75) * GOAL_SCALE];
}
/** Where a pointer ray crosses the goal mouth, in the wall's own coordinates. */
function rayToMouth(ray: Ray, wall: Object3D | null | undefined): Target | null {
  if (!wall) return null;
  wall.updateWorldMatrix(true, false);
  const local = ray.clone().applyMatrix4(new Matrix4().copy(wall.matrixWorld).invert());
  const hit = local.intersectPlane(new Plane(new Vector3(0, 0, 1), -MOUTH_Z), new Vector3());
  return hit ? [hit.x, hit.y] : null;
}

const drawNet: Draw = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(240,244,248,0.85)'; ctx.lineWidth = 1.5;
  const step = 9;
  for (let x = 0; x <= w; x += step) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += step) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
};

interface Pose { x: number; y: number; rot: number }

/** How the keeper dives. On a save he lines his glove up with the ball. */
function keeperPose(dive: Side | null, target: Target | null, saved: boolean): Pose {
  if (!dive) return { x: 0, y: 0, rot: 0 };
  if (!saved || !target) return { x: X[dive], y: 0, rot: dive === 'L' ? 0.9 : dive === 'R' ? -0.9 : 0 };
  const tx = target[0] / GOAL_SCALE;
  const ty = target[1] / GOAL_SCALE;
  if (dive === 'C') return { x: tx, y: Math.max(0, ty - 1.25), rot: Math.max(-0.45, Math.min(0.45, -tx * 0.8)) };
  // His glove sits 0.77 out and 1.19 up from his feet; tip over until it is at the ball's height.
  const s = dive === 'L' ? -1 : 1;
  const tilt = Math.max(0.1, Math.min(1.45, Math.acos(Math.max(-1, Math.min(1, ty / 1.417))) - 0.574));
  const reachY = 1.417 * Math.cos(tilt + 0.574);
  const reachX = 0.77 * Math.cos(tilt) + 1.19 * Math.sin(tilt);
  return { x: tx - s * reachX, y: Math.max(0, ty - reachY), rot: -s * tilt };
}

function Keeper({ pose }: { pose: Pose }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const k = Math.min(delta * 9, 1);
    ref.current.position.x += (pose.x - ref.current.position.x) * k;
    ref.current.position.y += (pose.y - ref.current.position.y) * k;
    ref.current.rotation.z += (pose.rot - ref.current.rotation.z) * k;
  });
  return (
    <group ref={ref} position={[0, 0, KEEPER_Z]}>
      <Person shirt="#f2c230" shorts="#111" socks="#f2c230" number="1" arms="out" gloves="#2fbf71" />
    </group>
  );
}

/** Seconds since the current shot was struck (null when no shot is live). */
function useShotClock(shot: number, live: boolean) {
  const t0 = useRef<{ shot: number; time: number } | null>(null);
  return (now: number) => {
    if (!live) return null;
    if (!t0.current || t0.current.shot !== shot) t0.current = { shot, time: now };
    return now - t0.current.time;
  };
}

const CONTACT = 0.42;

/** Posts, bar and nets. The back net balloons when a shot hits it. */
function GoalFrame({ shot, scored }: { shot: number; scored: boolean }) {
  const back = useRef<Group>(null);
  const since = useShotClock(shot, scored);
  useFrame(({ clock }) => {
    if (!back.current) return;
    const e = since(clock.elapsedTime);
    const after = e === null ? -1 : e - CONTACT;
    const push = after >= 0 && after < 0.8 ? Math.sin(Math.min(after / 0.12, 1) * Math.PI / 2) * Math.exp(-after * 5) : 0;
    back.current.position.z = BACK - push * 0.05;
    back.current.scale.set(1 + push * 0.04, 1 + push * 0.04, 1);
  });
  const depth = LINE - BACK;
  const mid = (LINE + BACK) / 2;
  return (
    <>
      <mesh position={[0, 2.0, LINE]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 3.92, 20]} /><meshStandardMaterial color="#f4f6f8" roughness={0.35} /></mesh>
      {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 1.0, LINE]}><cylinderGeometry args={[0.06, 0.06, 2.0, 20]} /><meshStandardMaterial color="#f4f6f8" roughness={0.35} /></mesh>)}
      {/* Back stanchions so the goal reads as a box with depth. */}
      {[-1.9, 1.9].map((x) => <mesh key={`b${x}`} position={[x, 2.0, mid]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.03, 0.03, depth, 10]} /><meshStandardMaterial color="#d9dee3" /></mesh>)}
      <group ref={back} position={[0, 0, BACK]}>
        <Picture draw={drawNet} position={[0, 1.0, 0]} width={3.8} height={2} transparent resolution={160} />
      </group>
      <Picture draw={drawNet} position={[0, 2.0, mid]} rotation={[Math.PI / 2, 0, 0]} width={3.8} height={depth} transparent resolution={160} />
      {[-1.9, 1.9].map((x) => <Picture key={x} draw={drawNet} position={[x, 1.0, mid]} rotation={[0, Math.PI / 2, 0]} width={depth} height={2} transparent resolution={160} />)}
    </>
  );
}

function SwipeBall({ onShoot, onStart, ready, hidden }: { onShoot: (target: Target) => void; onStart: () => void; ready: boolean; hidden: boolean }) {
  const start = useRef<[number, number] | null>(null);
  const ring = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !hidden, ready ? 'grab' : 'pointer');
  useFrame(({ clock }) => {
    if (!ring.current) return;
    // A soft pulse under the ball until the shootout starts.
    const pulse = ready ? 0 : (Math.sin(clock.elapsedTime * 4) + 1) / 2;
    ring.current.scale.setScalar(1 + pulse * 0.35);
    (ring.current.material as MeshBasicMaterial).opacity = ready ? 0 : 0.25 + pulse * 0.5;
  });
  if (hidden) return null;
  return (
    <group
      position={[0, 0.13, SPOT_Z]}
      onClick={(e) => { if (ready) return; e.stopPropagation(); onStart(); }}
      onPointerDown={(e) => { if (!ready) return; e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); start.current = [e.nativeEvent.clientX, e.nativeEvent.clientY]; }}
      onPointerUp={(e) => {
        if (!start.current) return;
        e.stopPropagation();
        const dx = e.nativeEvent.clientX - start.current[0];
        const dy = e.nativeEvent.clientY - start.current[1];
        start.current = null;
        if (dy > -30) return;
        // The ball goes where you let go: follow the release ray into the goal mouth.
        const hit = rayToMouth(e.ray, e.eventObject.parent);
        onShoot(hit && hit[1] > 0 ? hit : defaultTarget(dx < -40 ? 'L' : dx > 40 ? 'R' : 'C'));
      }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <Ball position={[0, 0, 0]} kind="soccer" color="#ffffff" radius={0.13} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}><circleGeometry args={[0.16, 24]} /><meshBasicMaterial color="#e8f2ea" /></mesh>
      <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.115, 0]}><ringGeometry args={[0.2, 0.26, 32]} /><meshBasicMaterial color="#ffe066" transparent opacity={0.5} toneMapped={false} depthWrite={false} /></mesh>
    </group>
  );
}

function ShotBall({ target, saved, shot }: { target: Target | null; saved: boolean; shot: number }) {
  const ref = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const since = useShotClock(shot, target !== null);
  useFrame(({ clock }, delta) => {
    if (!ref.current || !shadow.current) return;
    const elapsed = since(clock.elapsedTime);
    if (!target || elapsed === null) { ref.current.visible = false; shadow.current.visible = false; return; }
    const [tx, ty] = target;
    // A goal runs on into the back net; a save is stopped at the keeper's glove.
    const tz = saved ? world(KEEPER_Z) + 0.1 : world(BACK) + 0.15;
    const t = Math.min(elapsed / CONTACT, 1);
    let x = tx * t;
    let y = 0.13 + (ty - 0.13) * t + Math.sin(t * Math.PI) * 0.12;
    let z = SPOT_Z + (tz - SPOT_Z) * t;
    let spin = 14;
    if (t >= 1) {
      const after = elapsed - CONTACT;
      if (saved) {
        // Parried: knocked wide and back out, then it drops and bounces.
        const out = tx < -0.05 ? -1 : tx > 0.05 ? 1 : 0;
        x = tx + out * 0.55 * after;
        z = tz + 0.9 * after;
        const fly = ty + 1.3 * after - 4.9 * after * after;
        y = fly > 0.13 ? fly : 0.13 + Math.abs(Math.sin(after * 9)) * 0.08 * Math.exp(-after * 3);
        spin = 6;
      } else {
        // In: it sinks into the net, drops to the grass and rolls a little.
        const drop = Math.max(0, after - 0.08);
        z = tz - Math.min(after / 0.08, 1) * 0.04 + Math.max(0, drop - 0.3) * 0.25;
        const fall = ty - 4.9 * drop * drop;
        y = fall > 0.13 ? fall : 0.13 + Math.abs(Math.sin((drop - Math.sqrt(Math.max(0, ty - 0.13) / 4.9)) * 10)) * 0.07 * Math.exp(-drop * 4);
        spin = after < 0.1 ? 2 : 4;
      }
    }
    ref.current.visible = true;
    ref.current.position.set(x, y, z);
    ref.current.rotation.x -= spin * delta;
    // A soft shadow on the grass sells the height and depth of the shot.
    shadow.current.visible = true;
    shadow.current.position.set(x, 0.014, z);
    const lift = Math.min(Math.max(y - 0.13, 0) / 1.5, 1);
    shadow.current.scale.setScalar(1 + lift * 0.6);
    (shadow.current.material as MeshBasicMaterial).opacity = 0.4 * (1 - lift * 0.7);
  });
  return (
    <>
      <group ref={ref} visible={false}><Ball position={[0, 0, 0]} kind="soccer" color="#ffffff" radius={0.13} /></group>
      <mesh ref={shadow} rotation={[-Math.PI / 2, 0, 0]} visible={false}><circleGeometry args={[0.13, 24]} /><meshBasicMaterial color="#000" transparent opacity={0.4} depthWrite={false} /></mesh>
    </>
  );
}

function Scene({ select, solved, scored, dive, target, shot, onShoot, flying }: { select: (id: string) => void; solved: boolean; scored: number; dive: Side | null; target: Target | null; shot: number; onShoot: (target: Target) => void; flying: boolean }) {
  const goalView = useRef<Group>(null);
  const saved = dive !== null && target !== null && sideOf(target) === dive;
  const ready = useStore(focusStore)?.id === 'penalty';
  function start() {
    if (!goalView.current) return;
    // The shooter's view: behind the ball, looking at the goal.
    focusOn('penalty', goalView.current, [4.3, 3.2], [0, 0.2, 1]);
    sfx('whistle');
  }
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
        <group scale={GOAL_SCALE} position={[0, 0, GOAL_OFFSET]}>
          <GoalFrame shot={shot} scored={target !== null && !saved} />
          <Interactive id="keeper" onSelect={select} position={[0, 0, 0]}><Keeper pose={keeperPose(dive, target, saved)} /></Interactive>
        </group>
        {/* Goal line, six-yard box and the penalty spot, so the distance reads on the grass. */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, MOUTH_Z]}><planeGeometry args={[3.92 * GOAL_SCALE + 1.6, 0.04]} /><meshBasicMaterial color="#fff" /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, MOUTH_Z + 0.42]}><planeGeometry args={[3.4, 0.04]} /><meshBasicMaterial color="#fff" /></mesh>
        {[-1.7, 1.7].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, MOUTH_Z + 0.21]}><planeGeometry args={[0.04, 0.42]} /><meshBasicMaterial color="#fff" /></mesh>)}
        <ShotBall target={target} saved={saved} shot={shot} />
        {/* Click anywhere in the goal mouth to shoot right there. */}
        {ready && !flying && !solved && (
          <mesh position={[0, MOUTH_TOP / 2, MOUTH_Z + 0.01]} onClick={(e) => { e.stopPropagation(); const hit = rayToMouth(e.ray, e.eventObject.parent); if (hit) onShoot(hit); }}>
            <planeGeometry args={[MOUTH_HALF * 2, MOUTH_TOP]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        )}
        <group ref={goalView} position={[0, 0.75, MOUTH_Z - 0.15]} />
        <SwipeBall onShoot={onShoot} onStart={start} ready={ready} hidden={flying || solved} />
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
  const puzzle = usePuzzle(13, { par: [120, 300], coachIntro: 'Five penalties in a row. Click the ball to step up, then swipe it toward the corner you want. Study the keeper first!' });
  const [kick, setKick] = useState(0);
  const [shot, setShot] = useState({ n: 0, target: null as Target | null, dive: null as Side | null });
  const [flying, setFlying] = useState(false);

  function shoot(aimed: Target | Side) {
    if (flying) return;
    const target = clampTarget(typeof aimed === 'string' ? defaultTarget(aimed) : aimed);
    const aim = sideOf(target);
    const dive = diveFor(kick);
    setShot({ n: shot.n + 1, target, dive });
    setFlying(true);
    sfx('thud');
    window.setTimeout(() => { setFlying(false); setShot((s) => ({ ...s, target: null, dive: null })); }, 1400);
    window.setTimeout(() => sfx(aim === dive ? 'leather' : 'cheer'), 420);
    if (aim === dive) {
      beep(140, 400);
      setKick(0);
      puzzle.fail(`Saved! He dived ${SIDE_NAME[dive].toLowerCase()} (your view). The keeper resets: back to kick 1.`);
    } else if (kick + 1 === KICKS) {
      beep(660, 300);
      setKick(KICKS);
      puzzle.solve();
      window.setTimeout(() => focusStore.set(null), 1200);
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
      scene={<Scene select={puzzle.select} solved={puzzle.solved} scored={kick} dive={shot.dive} target={shot.target} shot={shot.n} onShoot={shoot} flying={flying} />}
      par={[120, 300]}
      hud={`Goals ${kick} / ${KICKS}`}
      widgets={{
        keeper: () => shootControls,
        spot: () => shootControls,
      }}
    />
  );
}

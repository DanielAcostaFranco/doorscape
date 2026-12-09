'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Group } from 'three';
import {
  areaInfo, ARRIVE_FACING, BALLOON_ORDER, BALLOONS, COLORS, DUCK_ORDER, DUCKS, fairHints, fairObjective, finalDoor,
  GALLERY_TARGETS, GOLD_TARGETS, MASH_MS, MASH_TAPS, SHAKES_TO_DROP, SHAPES, TICKETS, type FairArea,
} from './fair-data';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import type { Item } from '@/game/rooms/daniel-theme/engine/game';
import { FocusArea, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { focusStore, holdMeter, viewStore } from '@/game/rooms/daniel-theme/engine/store';
import { Box, ExitDoor, OnWall, RoomLights, RoomShell, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { CardBox, SideTable } from '@/game/rooms/daniel-theme/dressing';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { beep } from '@/game/rooms/daniel-theme/widgets';
import { Archway } from './decor';
import {
  Awning, BalloonBunch, Carousel, CottonCandyStand, DuckMesh, FairSign, FerrisWheel, FortuneMachineMesh, HayBale, LampPost,
  MilkBottleMesh, Plush, PopcornCart, PrizeShelf, StringLights, TentCanvas, TicketBooth,
} from './fair-props';
import { BottleGame, DartGame, HookGame, ShooterGame, targetX } from './fair-games';
import { Barrel, GumballMachine, LemonadeStand, PlushPile, PopcornBox, RingToss, WhackAMole } from './fair-decoys';
import { Bench, TrashCan } from '@/game/rooms/daniel-theme/props';

/* ------------------------------------------------------------------ */
/* Palettes and items                                                  */
/* ------------------------------------------------------------------ */

const PALETTE: Record<FairArea, Palette> = {
  midway: { wall: '#2c3f78', line: '#26366a', band: '#1c2850', stripe: '#ffd34d', floor: '#4f8a3f', ceiling: '#1a2244', pattern: 'plain', floorSurface: 'grass' },
  balloons: { wall: '#d9473f', line: '#c23d36', band: '#8a2a26', stripe: '#ffd34d', floor: '#8a6440', ceiling: '#f6ead2', pattern: 'plain' },
  ducks: { wall: '#2d8fd8', line: '#2780c2', band: '#1c5a8a', stripe: '#f6ead2', floor: '#8a6440', ceiling: '#f6ead2', pattern: 'plain' },
  gallery: { wall: '#3fae5a', line: '#379a4f', band: '#24553a', stripe: '#ffd34d', floor: '#8a6440', ceiling: '#f6ead2', pattern: 'plain' },
};

const ITEMS: Record<string, Item> = {
  coin: { id: 'coin', label: 'Fair coin', icon: '🪙' },
  mallet: { id: 'mallet', label: 'Mallet', icon: '🔨' },
  hook: { id: 'hook', label: 'Duck hook', icon: '🪝' },
  corks: { id: 'corks', label: 'Corks', icon: '🍾' },
  softball: { id: 'softball', label: 'Softball', icon: '⚾' },
  ...Object.fromEntries(TICKETS.map((t) => [t, { id: t, label: 'Golden ticket', icon: '🎟️' }])),
};

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** An open tent entrance to another area. */
function Doorway({ id, to, icon, onEnter }: { id: string; to: FairArea; icon: string; onEnter: () => void }) {
  return (
    <Interactive id={id} position={[0, 0, 0]} onSelect={onEnter} sound="whoosh">
      <Archway beyond={PALETTE[to].wall} floor={PALETTE[to].floor} trim="#ffd34d" door={PALETTE[to].line} icon={icon} />
    </Interactive>
  );
}

/** Something to pick up: a medallion that bobs. */
function Pickup({ id, icon, color = '#ffd34d', position, onTake }: { id: string; icon: string; color?: string; position: Vec3; onTake: () => void }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) { ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * 2) * 0.02; ref.current.rotation.y = Math.sin(clock.elapsedTime) * 0.4; } });
  return (
    <group ref={ref} position={position}>
      <Interactive id={id} onSelect={onTake} sound="pickup">
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.11, 0.11, 0.03, 32]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
        <Label text={icon} position={[0, 0, 0.017]} size={0.13} />
      </Interactive>
    </group>
  );
}

/** A quick wobble, restarted each time `kick` changes. */
function useWobble(kick: number, amount = 0.12) {
  const ref = useRef<Group>(null);
  const start = useRef(-10);
  const last = useRef(kick);
  useFrame(({ clock }) => {
    if (last.current !== kick) { last.current = kick; start.current = clock.elapsedTime; }
    const t = clock.elapsedTime - start.current;
    if (ref.current) ref.current.rotation.z = t < 0.6 ? Math.sin(t * 36) * amount * (1 - t / 0.6) : 0;
  });
  return ref;
}


/* ------------------------------------------------------------------ */
/* Midway                                                              */
/* ------------------------------------------------------------------ */

/** Exit turnstile: four ticket slots on the gate. */
function Turnstile({ inserted, onUse }: { inserted: number; onUse: (item: string) => boolean }) {
  return (
    <Interactive id="turnstile" position={[-0.4, 0.15, 0.03]} focus={[1.3, 0.8]} onUse={onUse} sound="metal">
      <Box size={[1.1, 0.42, 0.08]} position={[0, 0, 0]} color="#2a1a3a" radius={0.04} />
      <Box size={[1.02, 0.34, 0.02]} position={[0, 0, 0.045]} color="#c9a227" radius={0.02} />
      {TICKETS.map((t, i) => (
        <group key={t} position={[-0.36 + i * 0.24, 0, 0.06]}>
          <Box size={[0.18, 0.24, 0.02]} position={[0, 0, 0]} color={i < inserted ? '#ffd34d' : '#1a140c'} radius={0.01} />
          {i < inserted && <Label text="🎟️" position={[0, 0, 0.012]} size={0.1} />}
        </group>
      ))}
    </Interactive>
  );
}

/** The strongman: a tall scale with a bell. Use the mallet on the pad, then hold and release at the top. */
function Strongman({ position, hasMallet, onUse, onPad, puck, rung }: { position: Vec3; hasMallet: boolean; onUse: (item: string) => boolean; onPad: () => void; puck: number; rung: boolean }) {
  const puckRef = useRef<Group>(null);
  useFrame((_, dt) => { if (puckRef.current) puckRef.current.position.y += (0.35 + puck * 2.55 - puckRef.current.position.y) * Math.min(dt * 6, 1); });
  return (
    <group position={position}>
      {/* Tower */}
      <Box size={[0.28, 3.0, 0.12]} position={[0, 1.6, 0]} color="#f6ead2" radius={0.02} />
      {Array.from({ length: 8 }, (_, i) => <Box key={i} size={[0.3, 0.04, 0.13]} position={[0, 0.5 + i * 0.36, 0]} color={['#3fae5a', '#3fae5a', '#f2d23a', '#f2d23a', '#f08a3c', '#f08a3c', '#e5484d', '#e5484d'][i]} />)}
      <mesh position={[0, 3.22, 0.08]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.16, 0.2, 0.18, 20, 1, true]} /><meshStandardMaterial color="#c9a227" emissive={rung ? '#ffd34d' : '#000000'} emissiveIntensity={rung ? 1.4 : 0} side={2} /></mesh>
      <group ref={puckRef} position={[0, 0.35, 0.08]}>
        <Box size={[0.14, 0.1, 0.06]} position={[0, 0, 0]} color="#e5484d" radius={0.02} />
      </group>
      {/* Light board: three symbols light up when the bell rings */}
      <group position={[0.62, 2.4, 0.02]}>
        <Box size={[0.5, 1.1, 0.05]} position={[0, 0, 0]} color="#1a1426" radius={0.02} />
        {(['heart', 'star', 'moon'] as const).map((s, i) => (
          <Label key={s} text={rung ? SHAPES[s] : '·'} position={[0, 0.35 - i * 0.35, 0.03]} size={0.24} color={rung ? '#ffd34d' : '#3a3450'} />
        ))}
      </group>
      {/* Pad: use the mallet here, then click it and hammer the Space key (or keep clicking) */}
      <Interactive id="strongman" position={[0, 0, 0.35]} onUse={onUse} onSelect={hasMallet ? onPad : undefined} sound={hasMallet ? null : 'wood'}>
        <group>
          <Box size={[0.6, 0.14, 0.5]} position={[0, 0.07, 0]} color="#5a3a24" radius={0.02} />
          <Box size={[0.3, 0.05, 0.25]} position={[0, 0.16, 0]} color="#e5484d" radius={0.01} />
          {hasMallet && (
            <group position={[0.25, 0.18, 0.1]} rotation={[0, 0, 0.5]}>
              <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.025, 0.025, 0.7, 8]} /><meshStandardMaterial color="#a8743f" /></mesh>
              <Box size={[0.24, 0.13, 0.13]} position={[0, 0.72, 0]} color="#6b4a2f" radius={0.02} />
            </group>
          )}
        </group>
      </Interactive>
    </group>
  );
}

function MidwayScene({ go, solved, inserted, insert, shakes, onShake, coinTaken, take, strongman }: {
  go: (a: FairArea) => void; solved: boolean; inserted: number; insert: (item: string) => boolean; shakes: number; onShake: () => void; coinTaken: boolean; take: (id: string) => void;
  strongman: { hasMallet: boolean; onUse: (item: string) => boolean; onPad: () => void; puck: number; rung: boolean; ticketTaken: boolean; hookTaken: boolean };
}) {
  const cart = useWobble(shakes, 0.1);
  const [glow, setGlow] = useState(false);
  return (
    <>
      <RoomLights intensity={20} color="#fff0d8" />
      <RoomShell palette={PALETTE.midway} />
      <ExitDoor solved={solved} color="#6b3a8a" frame="#ffd34d" bar={false} lock={<Turnstile inserted={inserted} onUse={insert} />} />
      <OnWall dir="North">
        <FairSign position={[0, 3.3, 0.03]} text="MIDNIGHT FAIR" width={2.4} height={0.4} />
        <StringLights position={[0, 3.92, 0.08]} width={7.6} sag={0.15} />
        <TicketBooth position={[-2.55, 0, 0.5]} />
        <Strongman position={[2.35, 0, 0.12]} hasMallet={strongman.hasMallet} onUse={strongman.onUse} onPad={strongman.onPad} puck={strongman.puck} rung={strongman.rung} />
        {strongman.rung && !strongman.ticketTaken && <Pickup id="pick-ticket-1" icon="🎟️" position={[1.95, 0.5, 0.95]} onTake={() => take('ticket-1')} />}
        {strongman.rung && !strongman.hookTaken && <Pickup id="pick-hook" icon="🪝" color="#c0c6cf" position={[2.3, 0.5, 0.95]} onTake={() => take('hook')} />}
        <LampPost position={[3.6, 0, 0.35]} />
        {/* ---- Extra clutter ---- */}
        <TrashCan position={[-1.25, 0, 0.3]} />
        <Bench position={[1.45, 0, 0.35]} length={0.9} />
        <PopcornBox position={[1.3, 0.505, 0.35]} rotation={[0, 0.5, 0]} />
      </OnWall>
      <OnWall dir="East">
        <Doorway id="to-balloons" to="balloons" icon="🎈" onEnter={() => go('balloons')} />
        <Awning position={[0, 3.68, 0.02]} width={2.2} depth={0.35} />
        <Interactive id="popcorn-cart" position={[-2.2, 0, 0.45]} onSelect={onShake} sound="metal">
          <group ref={cart}><PopcornCart /></group>
        </Interactive>
        {shakes >= SHAKES_TO_DROP && !coinTaken && <Pickup id="pick-coin" icon="🪙" position={[-2.2, 0.15, 1.05]} onTake={() => take('coin')} />}
        <CottonCandyStand position={[2.3, 0, 0.35]} />
        {/* ---- Extra clutter ---- */}
        <TrashCan position={[-1.4, 0, 0.3]} />
        <LemonadeStand position={[1.35, 0, 0.3]} />
        <PlushPile position={[-2.5, 0, 1.6]} colors={['#f2d23a', '#e5484d', '#3fae5a', '#9a4ac8']} />
        <PopcornBox position={[-0.9, 0, 1.9]} rotation={[0, 1, 0]} />
        <StringLights position={[0, 3.92, 0.08]} width={7.6} sag={0.15} colors={['#ff7a7a', '#ffd34d']} />
        <LampPost position={[3.6, 0, 0.35]} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="to-ducks" to="ducks" icon="🦆" onEnter={() => go('ducks')} />
        <Awning position={[0, 3.68, 0.02]} width={2.2} depth={0.35} a="#2d8fd8" />
        <Carousel position={[-2.2, 0, 1.4]} />
        <FerrisWheel position={[2.3, 0, 0.35]} />
        {/* ---- Extra clutter ---- */}
        <PlushPile position={[1.35, 0, 0.95]} />
        <PopcornBox position={[1.3, 0, 1.8]} rotation={[0, 0.3, 0]} />
        <StringLights position={[0, 3.92, 0.08]} width={7.6} sag={0.15} />
      </OnWall>
      <OnWall dir="West">
        <Doorway id="to-gallery" to="gallery" icon="🎯" onEnter={() => go('gallery')} />
        <Awning position={[0, 3.68, 0.02]} width={2.2} depth={0.35} a="#3fae5a" />
        <Interactive id="fortune-machine" position={[-2.3, 0, 0.35]} onSelect={() => { setGlow(true); sfx('ding'); window.setTimeout(() => setGlow(false), 1500); }} sound={null}>
          <FortuneMachineMesh glow={glow} />
        </Interactive>
        <CardBox id="midway-prize-box" position={[1.6, 0, 0.4]} label="PRIZES" size={0.5} rotation={[0, -0.2, 0]} />
        {/* ---- Extra clutter ---- */}
        <GumballMachine id="midway-gumballs" position={[-1.35, 0, 0.3]} />
        <RingToss id="midway-ring-toss" position={[2.3, 0, 1.3]} />
        <StringLights position={[0, 3.92, 0.08]} width={7.6} sag={0.15} colors={['#7fd8ff', '#ffd34d']} />
        <LampPost position={[3.6, 0, 0.35]} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Balloon booth: darts and milk bottles                               */
/* ------------------------------------------------------------------ */

function BalloonMesh({ color }: { color: string }) {
  return (
    <group>
      <mesh scale={[1, 1.2, 0.9]}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0, -0.2, 0]}><coneGeometry args={[0.03, 0.05, 8]} /><meshStandardMaterial color={color} /></mesh>
    </group>
  );
}

const BALLOON_SPOTS = BALLOONS.map((c, i) => ({ position: [-1.2 + (i % 4) * 0.8, 2.55 - Math.floor(i / 4) * 0.55, 0.2] as Vec3, color: COLORS[c] }));

function BalloonsScene({ go, dartsReady, onSlot, popped, pop, malletShown, malletTaken, take, ballReady, onBottles, bottlesDown, onAllDown, ticketTaken }: {
  go: (a: FairArea) => void; dartsReady: boolean; onSlot: (item: string) => boolean; popped: number[]; pop: (i: number) => void; malletShown: boolean; malletTaken: boolean; take: (id: string) => void;
  ballReady: boolean; onBottles: (item: string) => boolean; bottlesDown: boolean; onAllDown: () => void; ticketTaken: boolean;
}) {
  return (
    <>
      <RoomLights intensity={22} color="#fff0e0" />
      <RoomShell palette={PALETTE.balloons} />
      <OnWall dir="North">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} />
        <FairSign position={[0, 3.35, 0.04]} text="POP 3 · WIN BIG" width={2.6} height={0.45} bg="#1c2850" />
        <Box size={[3.6, 1.9, 0.06]} position={[0, 2.0, 0.04]} color="#b08d57" radius={0.03} />
        {/* Darts: aim with the mouse, hold for power, let go */}
        <DartGame active={dartsReady && !malletShown} balloons={BALLOON_SPOTS} popped={popped} onPop={pop} renderBalloon={(b) => <BalloonMesh color={b.color} />} />
        {/* Counter with the coin slot and the darts */}
        <Box size={[3.8, 0.95, 0.5]} position={[0, 0.475, 0.95]} color="#8a2a26" radius={0.02} />
        <Box size={[3.9, 0.05, 0.56]} position={[0, 0.97, 0.95]} color="#ffd34d" />
        <Interactive id="coin-slot" position={[1.45, 0.99, 0.95]} onUse={onSlot} sound="metal" focus={[0.8, 0.5]}>
          <Box size={[0.3, 0.32, 0.22]} position={[0, 0.16, 0]} color="#c9a227" radius={0.02} />
          <Box size={[0.12, 0.02, 0.02]} position={[0, 0.25, 0.111]} color="#1a140c" />
        </Interactive>
        {/* Three big darts standing in a cup on the counter, so you see them right away */}
        {dartsReady && (
          <group position={[0.45, 0.995, 0.95]}>
            <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[0.09, 0.08, 0.18, 18, 1, true]} /><meshStandardMaterial color="#1c2850" side={2} /></mesh>
            <mesh position={[0, 0.005, 0]}><cylinderGeometry args={[0.08, 0.08, 0.01, 18]} /><meshStandardMaterial color="#1c2850" /></mesh>
            {[0, 1, 2].map((k) => (
              <group key={k} position={[(k - 1) * 0.045, 0.24, 0]} rotation={[0, 0, (k - 1) * 0.18]}>
                <mesh><cylinderGeometry args={[0.016, 0.016, 0.3, 10]} /><meshStandardMaterial color="#c0c6cf" /></mesh>
                <mesh position={[0, -0.18, 0]}><coneGeometry args={[0.016, 0.07, 10]} /><meshStandardMaterial color="#6b6f80" /></mesh>
                {[0, Math.PI / 2].map((r) => <mesh key={r} position={[0, 0.16, 0]} rotation={[0, r, 0]}><boxGeometry args={[0.11, 0.09, 0.004]} /><meshStandardMaterial color={['#e5484d', '#2d8fd8', '#f2d23a'][k]} /></mesh>)}
              </group>
            ))}
          </group>
        )}
        {/* ---- Extra clutter ---- */}
        <PlushPile position={[-3.0, 0, 0.5]} />
        <Barrel position={[3.1, 0, 0.4]} />
        <BalloonBunch position={[2.4, 0, 0.4]} />
        {malletShown && !malletTaken && <Pickup id="pick-mallet" icon="🔨" color="#c9a066" position={[-0.5, 1.2, 0.95]} onTake={() => take('mallet')} />}
        <StringLights position={[0, 3.8, 0.1]} width={7.6} sag={0.2} />
      </OnWall>
      <OnWall dir="East">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#ffd34d" />
        <FairSign position={[0, 3.2, 0.04]} text="KNOCK 'EM ALL" width={2.2} height={0.45} bg="#1c2850" />
        {/* Bottle stand: put the softball down, then aim, hold for power and let go */}
        <Interactive id="bottles" position={[0, 0, 1.1]} onUse={onBottles} sound={null}>
          <Box size={[0.9, 0.9, 0.6]} position={[0, 0.45, 0]} color="#5a3a24" radius={0.02} />
          <Box size={[1.0, 0.04, 0.66]} position={[0, 0.92, 0]} color="#f6ead2" />
          {ballReady && !bottlesDown && <mesh position={[0.62, 0.98, 0.2]}><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#f4f4f4" /></mesh>}
        </Interactive>
        <BottleGame active={ballReady && !bottlesDown} standTop={0.94} standZ={1.1} renderBottle={() => <MilkBottleMesh />} onAllDown={onAllDown} />
        {bottlesDown && !ticketTaken && <Pickup id="pick-ticket-4" icon="🎟️" position={[0, 1.55, 1.1]} onTake={() => take('ticket-4')} />}
        <PrizeShelf position={[2.4, 0, 0.25]} width={1.6} />
        <HayBale position={[-2.5, 0, 0.4]} />
        <Plush position={[-2.5, 0.42, 0.4]} color="#f08acb" scale={1.3} />
        {/* ---- Extra clutter ---- */}
        <Barrel position={[-1.4, 0, 0.35]} />
        <PopcornBox position={[1.0, 0, 1.5]} rotation={[0, 0.7, 0]} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-balloons" to="midway" icon="🎡" onEnter={() => go('midway')} />
        <TentCanvas position={[-2.5, 2.0, 0.006]} width={3.0} height={4} />
        <TentCanvas position={[2.5, 2.0, 0.006]} width={3.0} height={4} />
        <HayBale position={[-2.5, 0, 0.4]} rotation={[0, 0.2, 0]} />
        <BalloonBunch position={[2.6, 0, 0.4]} />
        {/* ---- Extra clutter ---- */}
        <GumballMachine id="balloon-gumballs" position={[1.5, 0, 0.3]} />
        <PlushPile position={[-1.5, 0, 0.5]} colors={['#e5484d', '#f2d23a', '#2d8fd8', '#f08acb']} />
      </OnWall>
      <OnWall dir="West">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#2d8fd8" />
        <PrizeShelf position={[-0.4, 0, 0.25]} width={2.6} />
        <CardBox id="balloon-dart-box" position={[2.2, 0, 0.4]} label="DARTS" size={0.45} rotation={[0, -0.3, 0]} />
        {/* ---- Extra clutter ---- */}
        <LemonadeStand position={[3.1, 0, 0.3]} />
        <Barrel position={[-2.6, 0, 0.35]} />
        <FairSign position={[-0.4, 2.3, 0.04]} text="PRIZES" width={1.6} height={0.4} bg="#1c2850" />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Duck pond                                                           */
/* ------------------------------------------------------------------ */

const POND_Z = 1.7;

function DucksScene({ go, rodReady, onPond, onCatch, lifted, picked, done, ticketTaken, corksTaken, take }: {
  go: (a: FairArea) => void; rodReady: boolean; onPond: (item: string) => boolean; onCatch: (i: number) => void; lifted: number | null; picked: number[]; done: boolean; ticketTaken: boolean; corksTaken: boolean; take: (id: string) => void;
}) {
  const ring = useRef<Group>(null);
  const duckRefs = useRef<(Group | null)[]>([]);
  useFrame((_, dt) => { if (ring.current) ring.current.rotation.y += dt * 0.35; });
  const wheel = useRef<Group>(null);
  const [spin, setSpin] = useState(0);
  useFrame((_, dt) => { if (wheel.current) wheel.current.rotation.z += (spin - wheel.current.rotation.z) * Math.min(dt * 2, 1); });
  return (
    <>
      <RoomLights intensity={22} color="#f0f6ff" />
      <RoomShell palette={PALETTE.ducks} />
      <OnWall dir="North">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#2d8fd8" />
        <FairSign position={[0, 3.2, 0.04]} text="HOOK A DUCK" width={2.4} height={0.5} bg="#1c2850" />
        {/* Pond: a round trough of water with ducks drifting around. First click zooms in from above. */}
        <FocusArea id="pond-area" center={[0, 0.5, POND_Z]} size={[2.6, 2.4]} from={[0, 1.4, 0.9]}>
        <group position={[0, 0, POND_Z]}>
          {/* The pond itself: use the hook here to tie it to the fishing rod */}
          <Interactive id="pond" position={[0, 0, 0]} onUse={onPond} sound="whoosh">
            <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[1.1, 1.15, 0.5, 40, 1, true]} /><meshStandardMaterial color="#c9a227" side={2} /></mesh>
            <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.45, 0.45, 0.5, 28]} /><meshStandardMaterial color="#f6ead2" /></mesh>
            <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.45, 1.1, 40]} /><meshStandardMaterial color="#7fc8e8" /></mesh>
          </Interactive>
          {/* Fishing rod resting on the rim until the hook is tied on */}
          {!rodReady && <mesh position={[0.95, 0.62, 0.55]} rotation={[0.2, 0.4, 0.9]}><cylinderGeometry args={[0.012, 0.02, 1.4, 8]} /><meshStandardMaterial color="#8a5a34" /></mesh>}
          <HookGame active={rodReady && !done} waterY={0.42} rodBase={[1.25, 0.55, 1.15]} rodTip={[0.2, 1.55, 0.45]} ducks={duckRefs} onCatch={onCatch} />
          <Plush position={[0, 0.5, 0]} color="#f2d23a" scale={0.9} />
          <group ref={ring} position={[0, 0.42, 0]}>
            {DUCKS.map((shape, i) => {
              const a = (i / DUCKS.length) * Math.PI * 2;
              const up = lifted === i || picked.includes(i) || done;
              return (
                <group key={i} ref={(g) => { duckRefs.current[i] = g; }} position={[Math.cos(a) * 0.78, up ? 0.35 : 0, Math.sin(a) * 0.78]} rotation={[0, -a + Math.PI / 2, 0]}>
                  <group>
                    <group rotation={[up ? Math.PI : 0, 0, 0]} position={[0, up ? 0.2 : 0, 0]}>
                      <DuckMesh />
                      {/* The symbol is painted on the duck's belly: it faces up once the duck is flipped */}
                      <mesh position={[0, 0.005, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.09, 20]} /><meshStandardMaterial color={picked.includes(i) ? '#ffd34d' : '#f6ead2'} side={2} /></mesh>
                      <Label text={SHAPES[shape]} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} size={0.13} color="#1c2850" />
                    </group>
                  </group>
                </group>
              );
            })}
          </group>
        </group>
        </FocusArea>
        {done && !ticketTaken && <Pickup id="pick-ticket-2" icon="🎟️" position={[-0.3, 1.0, POND_Z]} onTake={() => take('ticket-2')} />}
        {done && !corksTaken && <Pickup id="pick-corks" icon="🍾" color="#c9a066" position={[0.3, 1.0, POND_Z]} onTake={() => take('corks')} />}
        <StringLights position={[0, 3.8, 0.1]} width={7.6} sag={0.2} />
        {/* ---- Extra clutter ---- */}
        <PlushPile position={[-2.4, 0, 0.5]} />
        <Barrel position={[2.5, 0, 0.4]} />
        <Barrel position={[3.1, 0, 0.35]} scale={0.8} />
      </OnWall>
      <OnWall dir="East">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#ffd34d" />
        <PrizeShelf position={[0, 0, 0.25]} width={2.8} />
        <WhackAMole id="ducks-whack" position={[-2.6, 0, 0.35]} />
        <HayBale position={[2.6, 0, 0.4]} />
        <Plush position={[2.6, 0.42, 0.4]} color="#3fae5a" scale={1.2} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-ducks" to="midway" icon="🎡" onEnter={() => go('midway')} />
        <TentCanvas position={[-2.5, 2.0, 0.006]} width={3.0} height={4} a="#2d8fd8" />
        <TentCanvas position={[2.5, 2.0, 0.006]} width={3.0} height={4} a="#2d8fd8" />
        <BalloonBunch position={[-2.6, 0, 0.4]} />
        <SideTable id="ducks-side-table" position={[2.3, 0, 0.3]} color="#5a3a24"><Plush position={[0, 0, 0]} color="#f08acb" scale={0.7} /></SideTable>
        <PopcornBox position={[-1.4, 0, 0.6]} rotation={[0, 0.4, 0]} />
        <LemonadeStand position={[1.4, 0, 0.3]} />
      </OnWall>
      <OnWall dir="West">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#2d8fd8" />
        {/* Lucky wheel: spins, wins nothing */}
        <Interactive id="lucky-wheel" position={[0, 2.0, 0.08]} onSelect={() => { setSpin((s) => s + Math.PI * (3 + Math.random() * 2)); sfx('tick'); }} sound={null}>
          <group ref={wheel}>
            {Array.from({ length: 8 }, (_, k) => (
              <mesh key={k} rotation={[0, 0, (k / 8) * Math.PI * 2]}><circleGeometry args={[0.85, 12, 0, Math.PI / 4]} /><meshStandardMaterial color={['#e5484d', '#f6ead2', '#2d8fd8', '#f2d23a', '#3fae5a', '#f6ead2', '#9a4ac8', '#f08a3c'][k]} /></mesh>
            ))}
          </group>
          <mesh position={[0, 0, 0.02]}><circleGeometry args={[0.1, 16]} /><meshStandardMaterial color="#c9a227" /></mesh>
          <mesh position={[0, 0.95, 0.03]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.08, 0.16, 3]} /><meshStandardMaterial color="#1c2850" /></mesh>
        </Interactive>
        <HayBale position={[-2.5, 0, 0.4]} />
        <HayBale position={[2.5, 0, 0.4]} rotation={[0, -0.2, 0]} />
        <CardBox id="ducks-spare-box" position={[2.5, 0.42, 0.4]} label="DUCKS" size={0.35} />
        <RingToss id="ducks-ring-toss" position={[0, 0, 0.45]} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Shooting gallery                                                    */
/* ------------------------------------------------------------------ */

const RAIL_Y = 1.95;
const RAIL_W = 4.6;

function GalleryTargets({ hit }: { hit: number[] }) {
  const refs = useRef<(Group | null)[]>([]);
  useFrame(() => {
    const t = performance.now() / 1000;
    refs.current.forEach((g, i) => { if (g) g.position.x = targetX(i, GALLERY_TARGETS, RAIL_W, t); });
  });
  return (
    <>
      {Array.from({ length: GALLERY_TARGETS }, (_, i) => {
        const gold = GOLD_TARGETS.includes(i);
        const down = hit.includes(i);
        return (
          <group key={i} ref={(g) => { refs.current[i] = g; }} position={[0, RAIL_Y, 0.2]}>
            <group rotation={[down ? -1.4 : 0, 0, 0]}>
              <group>
                {gold ? (
                  <>
                    <mesh position={[0, 0.2, 0]}><circleGeometry args={[0.17, 5]} /><meshStandardMaterial color="#ffd34d" emissive="#c9a227" emissiveIntensity={0.3} side={2} /></mesh>
                    <Label text="★" position={[0, 0.2, 0.01]} size={0.2} color="#c8433b" />
                  </>
                ) : (
                  <group position={[0, 0.08, 0]} scale={1.3}><DuckMesh color="#9aa3ad" /></group>
                )}
                <Box size={[0.03, 0.12, 0.03]} position={[0, 0.0, 0]} color="#444" />
              </group>
            </group>
          </group>
        );
      })}
    </>
  );
}

function GalleryScene({ go, loaded, onGun, hits, shoot, done, ticketTaken, ballTaken, take }: {
  go: (a: FairArea) => void; loaded: boolean; onGun: (item: string) => boolean; hits: number[]; shoot: (i: number) => void; done: boolean; ticketTaken: boolean; ballTaken: boolean; take: (id: string) => void;
}) {
  return (
    <>
      <RoomLights intensity={22} color="#f4ffe8" />
      <RoomShell palette={PALETTE.gallery} />
      <OnWall dir="North">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#3fae5a" />
        <FairSign position={[0, 3.35, 0.04]} text="SHOOTING GALLERY" width={3.0} height={0.45} bg="#1c2850" />
        <Box size={[5.2, 1.5, 0.08]} position={[0, 2.1, 0.05]} color="#1c2850" radius={0.03} />
        <Box size={[5.0, 0.05, 0.1]} position={[0, RAIL_Y - 0.02, 0.15]} color="#c0c6cf" />
        {/* Three lamps count the gold stars you hit in a row */}
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[-0.4 + k * 0.4, 2.7, 0.12]}><sphereGeometry args={[0.08, 14, 10]} /><meshStandardMaterial color={k < hits.length || done ? '#ffd34d' : '#3a3450'} emissive={k < hits.length || done ? '#ffd34d' : '#000000'} emissiveIntensity={1} /></mesh>
        ))}
        {!done && <GalleryTargets hit={hits} />}
        {/* Aim with the sight and click to fire: the cork takes a moment, so lead the targets */}
        <ShooterGame active={loaded && !done} gun={[1.6, 1.05, 1.25]} railY={RAIL_Y} railW={RAIL_W} count={GALLERY_TARGETS} alive={(i) => !hits.includes(i) || !GOLD_TARGETS.includes(i)} onHit={shoot} onMiss={() => sfx('metal')} />
        {/* Counter with the cork gun */}
        <Box size={[5.0, 1.0, 0.45]} position={[0, 0.5, 1.25]} color="#24553a" radius={0.02} />
        <Box size={[5.1, 0.05, 0.5]} position={[0, 1.02, 1.25]} color="#ffd34d" />
        <Interactive id="cork-gun" position={[1.6, 1.05, 1.25]} onUse={onGun} sound="metal">
          <Box size={[0.7, 0.07, 0.07]} position={[0, 0.05, 0]} rotation={[0, 0.25, 0]} color={loaded ? '#6b4a2f' : '#4a3020'} radius={0.01} />
          <Box size={[0.12, 0.16, 0.06]} position={[0.25, -0.02, 0.06]} rotation={[0, 0.25, 0.3]} color="#4a3020" radius={0.01} />
          {loaded && <mesh position={[-0.36, 0.05, -0.09]}><sphereGeometry args={[0.03, 8, 6]} /><meshStandardMaterial color="#c9a066" /></mesh>}
        </Interactive>
        {done && !ticketTaken && <Pickup id="pick-ticket-3" icon="🎟️" position={[-0.3, 1.3, 1.25]} onTake={() => take('ticket-3')} />}
        {/* ---- Extra clutter ---- */}
        <Barrel position={[-3.2, 0, 0.4]} />
        <PlushPile position={[3.2, 0, 0.5]} />
        {done && !ballTaken && <Pickup id="pick-softball" icon="⚾" color="#f4f4f4" position={[0.1, 1.3, 1.25]} onTake={() => take('softball')} />}
        <StringLights position={[0, 3.8, 0.1]} width={7.6} sag={0.2} />
      </OnWall>
      <OnWall dir="East">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#ffd34d" />
        <PrizeShelf position={[0.2, 0, 0.25]} width={2.6} />
        <BalloonBunch position={[-2.4, 0, 0.4]} />
        <GumballMachine id="gallery-gumballs" position={[2.4, 0, 0.3]} />
        <PopcornBox position={[-1.5, 0, 1.2]} rotation={[0, 0.9, 0]} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-gallery" to="midway" icon="🎡" onEnter={() => go('midway')} />
        <TentCanvas position={[-2.5, 2.0, 0.006]} width={3.0} height={4} a="#3fae5a" />
        <TentCanvas position={[2.5, 2.0, 0.006]} width={3.0} height={4} a="#3fae5a" />
        <HayBale position={[-2.5, 0, 0.4]} />
        <HayBale position={[2.5, 0, 0.4]} />
        <Barrel position={[1.5, 0, 0.35]} />
        <PlushPile position={[-1.5, 0, 0.5]} colors={['#3fae5a', '#f2d23a', '#e5484d']} />
      </OnWall>
      <OnWall dir="West">
        <TentCanvas position={[0, 2.0, 0.006]} width={8} height={4} a="#3fae5a" />
        <WhackAMole id="gallery-whack" position={[0, 0, 0.4]} />
        <LemonadeStand position={[3.0, 0, 0.3]} />
        <FairSign position={[0, 2.6, 0.04]} text="TOP SHOTS" width={1.8} height={0.45} bg="#1c2850" />
        <SideTable id="gallery-side-table" position={[-1.6, 0, 0.3]} color="#5a3a24"><Plush position={[0, 0, 0]} color="#2d8fd8" scale={0.7} /></SideTable>
        <CardBox id="gallery-cork-box" position={[1.6, 0, 0.4]} label="CORKS" size={0.45} rotation={[0, -0.25, 0]} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* The fair                                                            */
/* ------------------------------------------------------------------ */

/** Midway wall to face when coming back from each booth (looking at the entrance you came through). */
const RETURN_FACING: Partial<Record<FairArea, number>> = { balloons: 1, ducks: 2, gallery: 3 };

export default function Fair() {
  const puzzle = usePuzzle(21, { door: finalDoor, items: ITEMS, ownLock: true, par: [900, 1800] });
  const [area, setArea] = useState<FairArea>('midway');
  const [fading, setFading] = useState(false);
  const [taken, setTaken] = useState<string[]>([]);
  // Midway
  const [shakes, setShakes] = useState(0);
  const [inserted, setInserted] = useState(0);
  const [hasMallet, setHasMallet] = useState(false);
  const [puck, setPuck] = useState(0);
  const [rung, setRung] = useState(false);
  // Balloons
  const [dartsReady, setDartsReady] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [malletShown, setMalletShown] = useState(false);
  const [ballReady, setBallReady] = useState(false);
  const [bottlesDown, setBottlesDown] = useState(false);
  // Ducks
  const [rodReady, setRodReady] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [ducksDone, setDucksDone] = useState(false);
  // Gallery
  const [loaded, setLoaded] = useState(false);
  const [hits, setHits] = useState<number[]>([]);
  const [galleryDone, setGalleryDone] = useState(false);

  function go(next: FairArea) {
    setFading(true);
    window.setTimeout(() => {
      const from = area;
      setArea(next);
      viewStore.set({ turn: next === 'midway' ? (RETURN_FACING[from] ?? 0) : ARRIVE_FACING[next], pitch: 0, zoom: 1 });
      focusStore.set(null);
      puzzle.close();
      sfx('whoosh');
      window.setTimeout(() => setFading(false), 60);
    }, 380);
  }

  function take(id: string) {
    setTaken((t) => [...t, id]);
    puzzle.addItem(id);
  }

  /* Midway */
  function onShake() {
    if (shakes >= SHAKES_TO_DROP) return;
    const next = shakes + 1;
    setShakes(next);
    if (next === SHAKES_TO_DROP) window.setTimeout(() => sfx('drop'), 250);
  }
  function onStrongman(item: string) {
    if (item !== 'mallet' || hasMallet) return false;
    setHasMallet(true); puzzle.removeItem('mallet'); sfx('wood');
    return true;
  }
  /* Strongman: click the pad to start, then hammer the Space key (or keep clicking) as fast as you can.
     The faster you hit, the higher the puck goes; reach the top before time runs out to ring the bell. */
  const [mashing, setMashing] = useState(false);
  const taps = useRef(0);
  function tap() {
    taps.current += 1;
    const power = Math.min(taps.current / MASH_TAPS, 1);
    holdMeter.set({ value: power, label: 'SPACE!' });
    setPuck(power * 0.95);
    sfx('tick');
  }
  function onPad() {
    if (rung) return;
    if (mashing) { tap(); return; }
    taps.current = 0;
    setMashing(true);
    holdMeter.set({ value: 0, label: 'SPACE!' });
    sfx('whistle');
  }
  useEffect(() => {
    if (!mashing) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) return;
      e.preventDefault();
      tap();
    };
    window.addEventListener('keydown', onKey);
    const done = window.setTimeout(() => {
      window.removeEventListener('keydown', onKey);
      setMashing(false);
      holdMeter.set(null);
      sfx('thud');
      if (taps.current >= MASH_TAPS) {
        setPuck(1);
        window.setTimeout(() => { setRung(true); beep(880, 600); puzzle.say('', 'success'); }, 450);
      } else {
        window.setTimeout(() => setPuck(0), 600);
      }
    }, MASH_MS);
    return () => { window.removeEventListener('keydown', onKey); window.clearTimeout(done); holdMeter.set(null); };
    // tap/puzzle are stable enough for a 3-second round; re-running would restart the timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mashing]);
  function insert(item: string) {
    if (!item.startsWith('ticket-')) return false;
    const next = inserted + 1;
    setInserted(next); puzzle.removeItem(item); sfx('metal');
    if (next === TICKETS.length) window.setTimeout(() => puzzle.solve(), 600);
    return true;
  }

  /* Balloons */
  function onSlot(item: string) {
    if (item !== 'coin' || dartsReady) return false;
    setDartsReady(true); puzzle.removeItem('coin'); sfx('ding');
    return true;
  }
  function pop(i: number) {
    if (!dartsReady || malletShown) { sfx('bounce'); return; }
    sfx('pop');
    const step = popped.length;
    if (BALLOONS[i] === BALLOON_ORDER[step]) {
      const next = [...popped, i];
      setPopped(next);
      if (next.length === BALLOON_ORDER.length) window.setTimeout(() => { setMalletShown(true); puzzle.say('', 'success'); }, 400);
    } else {
      setPopped([...popped, i]);
      window.setTimeout(() => { setPopped([]); sfx('whoosh'); puzzle.fail(''); }, 700);
    }
  }
  function onBottles(item: string) {
    if (item !== 'softball' || ballReady) return false;
    setBallReady(true); puzzle.removeItem('softball'); sfx('wood');
    return true;
  }
  function onAllDown() {
    setBottlesDown(true); puzzle.say('', 'success');
  }

  /* Ducks */
  function onPond(item: string) {
    if (item !== 'hook' || rodReady) return false;
    setRodReady(true); puzzle.removeItem('hook'); sfx('metal');
    return true;
  }
  function onDuck(i: number, item: string) {
    if (item !== 'hook' || ducksDone) return false;
    if (picked.includes(i)) return true;
    const want = DUCK_ORDER[picked.length];
    setLifted(i);
    if (!DUCK_ORDER.includes(DUCKS[i])) {
      // Not one of the three: look at its symbol, put it back. No penalty.
      window.setTimeout(() => setLifted((l) => (l === i ? null : l)), 1400);
      return true;
    }
    if (DUCKS[i] === want) {
      const next = [...picked, i];
      setPicked(next);
      if (next.length === DUCK_ORDER.length) window.setTimeout(() => { setDucksDone(true); setLifted(null); puzzle.removeItem('hook'); puzzle.say('', 'success'); }, 600);
    } else {
      window.setTimeout(() => { setLifted(null); setPicked([]); puzzle.fail(''); }, 900);
    }
    return true;
  }

  /* Gallery */
  function onGun(item: string) {
    if (item !== 'corks' || loaded) return false;
    setLoaded(true); puzzle.removeItem('corks'); sfx('metal');
    return true;
  }
  function shoot(i: number) {
    if (!loaded || galleryDone) { sfx('buzz'); return; }
    sfx('pop');
    if (GOLD_TARGETS.includes(i)) {
      if (hits.includes(i)) return;
      const next = [...hits, i];
      setHits(next);
      if (next.length === GOLD_TARGETS.length) window.setTimeout(() => { setGalleryDone(true); puzzle.say('', 'success'); }, 500);
    } else {
      sfx('metal');
      if (hits.length) { setHits([]); puzzle.fail(''); }
    }
  }

  const info = areaInfo[area];
  let scene: ReactNode;
  switch (area) {
    case 'balloons':
      scene = <BalloonsScene go={go} dartsReady={dartsReady} onSlot={onSlot} popped={popped} pop={pop} malletShown={malletShown} malletTaken={taken.includes('mallet')} take={take} ballReady={ballReady} onBottles={onBottles} bottlesDown={bottlesDown} onAllDown={onAllDown} ticketTaken={taken.includes('ticket-4')} />;
      break;
    case 'ducks':
      scene = <DucksScene go={go} rodReady={rodReady} onPond={onPond} onCatch={(i) => onDuck(i, 'hook')} lifted={lifted} picked={picked} done={ducksDone} ticketTaken={taken.includes('ticket-2')} corksTaken={taken.includes('corks')} take={take} />;
      break;
    case 'gallery':
      scene = <GalleryScene go={go} loaded={loaded} onGun={onGun} hits={hits} shoot={shoot} done={galleryDone} ticketTaken={taken.includes('ticket-3')} ballTaken={taken.includes('softball')} take={take} />;
      break;
    default:
      scene = (
        <MidwayScene
          go={go} solved={puzzle.solved} inserted={inserted} insert={insert} shakes={shakes} onShake={onShake} coinTaken={taken.includes('coin')} take={take}
          strongman={{ hasMallet, onUse: onStrongman, onPad, puck, rung, ticketTaken: taken.includes('ticket-1'), hookTaken: taken.includes('hook') }}
        />
      );
  }

  return (
    <>
      <PuzzleRoom
        puzzle={puzzle}
        walls={info.walls}
        objects={info.objects}
        objective={fairObjective}
        hints={fairHints}
        par={[900, 1800]}
        successText="Four golden tickets, and the gate creaks open. The lights of the midnight fair blink goodbye."
        scene={scene}
      />
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, background: '#0b1018', opacity: fading ? 1 : 0, transition: 'opacity .35s ease', pointerEvents: 'none', zIndex: 15 }} />
    </>
  );
}

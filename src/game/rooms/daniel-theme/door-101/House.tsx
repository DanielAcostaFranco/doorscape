'use client';

import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import type { Group } from 'three';
import {
  ARRIVE_FACING, CLOCK_TIME, DARTS, DIG_SITE, FINAL_ORDER, finalDoor, GRID, houseHints, houseObjective, KEYS, LOCKER_CODE, MELODY, MONKEY,
  PIECES, PORTRAIT_NUMERAL, roomInfo, STORY_ORDER, STORY_START, TRUNK_CODE, type HouseRoom, type Piece, type StoryCard,
} from '@/content/themes/daniel-theme/rooms/door-101/house';
import { sfx } from '../engine/audio';
import type { Item } from '../engine/game';
import { Draggable, DropZone, FocusArea, HiddenInk, Interactive, Knob, Label, useHold } from '../engine/interact';
import { focusStore, viewStore } from '../engine/store';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Table, type Palette, type Vec3 } from '../kit';
import { BallCart, BallBag, BallProp, Bat, Bench, Books, BoxingGlove, Cone, Crate, Dartboard, Dumbbell, Helmet, HockeyStick, Hurdle, Kettlebell, LaundryBin, Locker, Medal, Pennant, Plant, Racket, Rug, Scoreboard, Shelf, Skateboard, Sneaker, SportsBag, TeamPoster, Towel, Trophy, WaterBottle, WallClock } from '../props';
import { PuzzleRoom, usePuzzle } from '../PuzzleRoom';
import { ControlledDials, beep } from '../widgets';
import { Archway, Backpack, Parrot, Bamboo, Bunting, Butterfly, Candle, Chandelier, ConsoleTable, CoveredFurniture, Cushion, Cymbal, DogBed, Flower, Gramophone, HangingBat, Kite, Lantern, Log, MoonWindow, Mushroom, MusicNote, Perch, Pond, Rock, RockingChair, RockingHorse, RopeCoil, RotaryPhone, Sconce, Speaker, Suitcase, Teddy, TeaSet, Tent, ToyBlocks, UmbrellaStand, Vase, Violin, WallHooks } from './decor';
import { drawJournal, drawMap, drawMirrorWriting, drawPortrait, drawRhymePoster, drawSheetMusic, storyCardArt } from './art';

/* ------------------------------------------------------------------ */
/* Palettes: one per room, all in the same storybook family           */
/* ------------------------------------------------------------------ */

const PALETTE: Record<HouseRoom, Palette> = {
  hall: { wall: '#3f9e96', line: '#368a83', band: '#2c6e69', stripe: '#d99a55', floor: '#6b4a36', ceiling: '#3a8f88', pattern: 'plain' },
  nursery: { wall: '#e8a8c0', line: '#d996b0', band: '#b5678a', stripe: '#f7e08a', floor: '#c9a27a', ceiling: '#f4d6e2', pattern: 'plain' },
  music: { wall: '#8a2b3a', line: '#7a2533', band: '#4a1820', stripe: '#e8c26a', floor: '#5a3a2a', ceiling: '#5a1e28', pattern: 'plain' },
  games: { wall: '#3d8a5a', line: '#357a4f', band: '#24553a', stripe: '#f2f2f2', floor: '#7a5a3a', ceiling: '#2f6b47', pattern: 'plain' },
  jungle: { wall: '#4f8f4a', line: '#447d40', band: '#2e5a2c', stripe: '#c9a066', floor: '#3f7a3a', ceiling: '#9fd2a0', pattern: 'plain', floorSurface: 'grass' },
  attic: { wall: '#4a3f5c', line: '#40374f', band: '#2e2738', stripe: '#8a7fb0', floor: '#4a3a30', ceiling: '#3a3048', pattern: 'plain' },
};

const ITEMS: Record<string, Item> = {
  sheet: { id: 'sheet', label: 'Sheet music', icon: '🎼' },
  compass: { id: 'compass', label: 'Compass', icon: '🧭' },
  'attic-key': { id: 'attic-key', label: 'Attic key', icon: '🗝️' },
  ...Object.fromEntries((Object.keys(PIECES) as Piece[]).map((p) => [p, { id: p, label: PIECES[p].label, icon: PIECES[p].icon }])),
};

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

/* ------------------------------------------------------------------ */
/* Shared pieces                                                       */
/* ------------------------------------------------------------------ */

/** An open archway to another room: no door, you see a bit of the room beyond and walk through. */
function Doorway({ id, x = 0, to, frame = '#e8dcc0', icon, onEnter }: { id: string; x?: number; to: HouseRoom; frame?: string; icon: string; onEnter: () => void }) {
  return (
    <Interactive id={id} position={[x, 0, 0]} onSelect={onEnter} sound="whoosh">
      <Archway beyond={PALETTE[to].wall} floor={PALETTE[to].floor} trim={frame} icon={icon} />
    </Interactive>
  );
}

/** A thing to pick up: a medallion with an icon that floats gently. */
function Pickup({ id, icon, color, position, onTake }: { id: string; icon: string; color: string; position: Vec3; onTake: () => void }) {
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

/* ------------------------------------------------------------------ */
/* Hall                                                                */
/* ------------------------------------------------------------------ */

function GrandfatherClock({ position }: { position: Vec3 }) {
  const pendulum = useRef<Group>(null);
  useFrame(({ clock }) => { if (pendulum.current) pendulum.current.rotation.z = Math.sin(clock.elapsedTime * 2.2) * 0.25; });
  return (
    <Interactive id="grandfather-clock" position={position} sound="wood">
      <Box size={[0.75, 2.4, 0.45]} position={[0, 1.2, 0.22]} color="#6b3f22" radius={0.03} />
      <Box size={[0.9, 0.25, 0.5]} position={[0, 2.5, 0.22]} color="#5a3420" radius={0.03} />
      <mesh position={[0, 2.72, 0.22]} rotation={[0, 0, 0]} scale={[1, 0.5, 1]}><coneGeometry args={[0.5, 0.5, 4, 1]} /><meshStandardMaterial color="#5a3420" /></mesh>
      <Box size={[0.5, 1.1, 0.02]} position={[0, 0.95, 0.455]} color="#3a2414" radius={0.01} />
      <group ref={pendulum} position={[0, 1.45, 0.47]}>
        <mesh position={[0, -0.3, 0]}><cylinderGeometry args={[0.01, 0.01, 0.6, 8]} /><meshStandardMaterial color="#e8c26a" /></mesh>
        <mesh position={[0, -0.62, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.09, 0.09, 0.02, 24]} /><meshStandardMaterial color="#e8c26a" /></mesh>
      </group>
      <WallClock position={[0, 2.05, 0.46]} hour={CLOCK_TIME.hour} minute={CLOCK_TIME.minute} />
    </Interactive>
  );
}

/** A tiny copy of the house: it shows a ladder from the hall up to a little attic with a ghost in the window. */
function Dollhouse({ position }: { position: Vec3 }) {
  const rooms: [number, number, string][] = [[-0.3, 0.2, '#e8a8c0'], [0, 0.2, '#3f9e96'], [0.3, 0.2, '#8a2b3a'], [-0.3, 0.48, '#3d8a5a'], [0.3, 0.48, '#4f8f4a']];
  return (
    <group position={position}>
      <Box size={[1.0, 0.7, 0.4]} position={[0, 0.35, 0]} color="#efe2c8" radius={0.02} />
      {rooms.map(([x, y, c]) => <Box key={`${x}${y}`} size={[0.24, 0.22, 0.01]} position={[x, y, 0.205]} color={c} />)}
      <Box size={[0.24, 0.22, 0.01]} position={[0, 0.48, 0.205]} color="#d9c7b0" />
      {/* Ladder from the hall up through the ceiling */}
      {[-0.04, 0.04].map((x) => <Box key={x} size={[0.012, 0.36, 0.01]} position={[x, 0.42, 0.212]} color="#6b3f22" />)}
      {[0.28, 0.36, 0.44, 0.52, 0.58].map((y) => <Box key={y} size={[0.09, 0.01, 0.01]} position={[0, y, 0.213]} color="#6b3f22" />)}
      <mesh position={[0, 0.9, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.72, 0.45, 4]} /><meshStandardMaterial color="#4a3f5c" /></mesh>
      <mesh position={[0, 0.88, 0.2]}><circleGeometry args={[0.07, 20]} /><meshStandardMaterial color="#f4ecd0" emissive="#f4ecd0" emissiveIntensity={0.4} /></mesh>
      <Label text="👻" position={[0, 0.88, 0.205]} size={0.09} />
    </group>
  );
}

/** The exit lock: five sockets filled in order. */
function FinalLock({ inserted, onUse }: { inserted: Piece[]; onUse: (item: string) => boolean }) {
  return (
    <Interactive id="exit-lock" position={[-0.4, 0.15, 0.03]} focus={[1.3, 0.8]} onUse={onUse} sound="metal">
      <Box size={[1.1, 0.42, 0.08]} position={[0, 0, 0]} color="#3a2f22" radius={0.04} />
      <Box size={[1.02, 0.34, 0.02]} position={[0, 0, 0.045]} color="#c9a227" radius={0.02} />
      {Array.from({ length: 5 }, (_, i) => {
        const piece = inserted[i];
        return (
          <group key={i} position={[-0.4 + i * 0.2, 0, 0.06]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.075, 0.075, 0.02, 28]} /><meshStandardMaterial color={piece ? PIECES[piece].color : '#1a140c'} /></mesh>
            {piece && <Label text={PIECES[piece].icon} position={[0, 0, 0.012]} size={0.09} />}
          </group>
        );
      })}
    </Interactive>
  );
}

function HallScene({ go, solved, inserted, insert, hatchOpen, onHatch }: { go: (r: HouseRoom) => void; solved: boolean; inserted: Piece[]; insert: (item: string) => boolean; hatchOpen: boolean; onHatch: (item?: string) => boolean }) {
  const photos: [Piece, string][] = [['crown', '#5a3a5a'], ['note', '#5a2a30'], ['ball', '#24553a'], ['leaf', '#2e5a2c'], ['ghost', '#2e2738']];
  return (
    <>
      <RoomLights intensity={22} />
      <RoomShell palette={PALETTE.hall} floorDecor={<Rug position={[0, 0, 0]} size={[2.6, 1.8]} color="#7a2f2f" border="#e8c26a" />} />
      <ExitDoor solved={solved} color="#6b3f22" frame="#e8dcc0" bar={false} lock={<FinalLock inserted={inserted} onUse={insert} />} />
      <OnWall dir="North">
        {photos.map(([p, bg], i) => (
          <Framed key={p} position={[i < 2 ? -2.9 + i * 0.75 : 1.65 + (i - 2) * 0.75, 2.2 + (i % 2) * 0.35, 0.03]} width={0.55} height={0.7} color="#5a3420">
            <Picture draw={drawPortrait(p, bg)} position={[0, 0, 0]} width={0.55} height={0.7} />
          </Framed>
        ))}
        <Plant position={[2.9, 0, 0.45]} />
        <Box size={[0.6, 0.04, 0.9]} position={[0, 0.02, 0.75]} color="#5a3a2a" radius={0.01} />
      </OnWall>
      <OnWall dir="East">
        <Doorway id="door-nursery" to="nursery" frame="#f4d6e2" icon="👑" onEnter={() => go('nursery')} />
        {/* Coat rack */}
        <group position={[-2.4, 0, 0.3]}>
          <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.03, 0.04, 1.8, 12]} /><meshStandardMaterial color="#5a3420" /></mesh>
          {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos(i * 2.1) * 0.15, 1.7, Math.sin(i * 2.1) * 0.15]} rotation={[0, 0, Math.cos(i * 2.1) * 0.7]}><cylinderGeometry args={[0.015, 0.015, 0.3, 8]} /><meshStandardMaterial color="#5a3420" /></mesh>)}
          <mesh position={[0.15, 1.45, 0]} scale={[1, 1.4, 0.5]}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color="#c8433b" /></mesh>
          <mesh position={[0, 1.85, 0]}><cylinderGeometry args={[0.14, 0.18, 0.12, 20]} /><meshStandardMaterial color="#2d63c8" /></mesh>
        </group>
        <Pennant position={[2.4, 2.5, 0.02]} text="HOME" color="#e8c26a" fg="#3a2f22" width={1.2} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="door-music" x={1.3} to="music" frame="#e8c26a" icon="🎵" onEnter={() => go('music')} />
        <GrandfatherClock position={[-1.5, 0, 0.05]} />
        <Plant position={[-2.9, 0, 0.45]} scale={0.8} />
      </OnWall>
      <OnWall dir="West">
        <Doorway id="door-games" x={-1.3} to="games" frame="#f2f2f2" icon="⚽" onEnter={() => go('games')} />
        <Table position={[1.6, 0, 0.5]} size={[1.4, 0.7]} color="#6b3f22" />
        <FocusArea id="dollhouse-area" center={[1.6, 1.3, 0.5]} size={[1.6, 1.3]}>
          <Interactive id="dollhouse" position={[1.6, 0.84, 0.45]} sound="wood"><Dollhouse position={[0, 0, 0]} /></Interactive>
        </FocusArea>
        {/* Ceiling hatch above the dollhouse table, with a pull cord */}
        <Interactive id="hatch" position={[1.6, 3.98, 1.0]} onUse={(item) => onHatch(item)} onSelect={() => onHatch()} sound={null}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <Box size={[1.0, 0.8, 0.04]} position={[0, 0, 0]} color={hatchOpen ? '#1a1426' : '#8a6440'} radius={0.01} />
            {!hatchOpen && <Box size={[0.12, 0.06, 0.03]} position={[0, 0.3, 0.03]} color="#c9a227" />}
          </group>
          {!hatchOpen && <mesh position={[0.35, -0.6, 0]}><cylinderGeometry args={[0.006, 0.006, 1.2, 6]} /><meshStandardMaterial color="#e8dcc0" /></mesh>}
          {!hatchOpen && <mesh position={[0.35, -1.22, 0]}><sphereGeometry args={[0.04, 12, 10]} /><meshStandardMaterial color="#c8433b" /></mesh>}
          {hatchOpen && (
            <group position={[0, -2.0, 0.55]} rotation={[-0.4, 0, 0]}>
              {[-0.25, 0.25].map((x) => <Box key={x} size={[0.05, 4.0, 0.05]} position={[x, 0, 0]} color="#8a6440" />)}
              {Array.from({ length: 9 }, (_, i) => <Box key={i} size={[0.5, 0.04, 0.04]} position={[0, -1.7 + i * 0.42, 0]} color="#8a6440" />)}
            </group>
          )}
        </Interactive>
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        <Chandelier position={[0, 3.3, 4]} />
        <ConsoleTable position={[-2.5, 0, 0.22]} width={1.1} />
        <Vase position={[-2.75, 0.875, 0.22]} color="#c8433b" />
        <Box size={[0.18, 0.04, 0.14]} position={[-2.25, 0.895, 0.22]} color="#c9a227" radius={0.02} />
        <Books position={[-2.85, 0.28, 0.1]} count={6} seed={44} />
        <UmbrellaStand position={[-1.3, 0, 0.3]} />
        {[-1.2, 1.2].map((x) => <Sconce key={x} position={[x, 2.3, 0.02]} />)}
        <DogBed position={[1.8, 0, 0.7]} />
      </OnWall>
      <OnWall dir="East">
        <Bench position={[2.4, 0, 0.35]} length={1.4} />
        <Cushion position={[2.1, 0.58, 0.35]} color="#e8c26a" rotation={[0, 0, 0.2]} />
        <Cushion position={[2.7, 0.58, 0.35]} color="#c8433b" rotation={[0, 0, -0.2]} />
        <WallHooks position={[2.4, 1.7, 0]} items={[{ color: '#2d63c8', kind: 'scarf' }, { color: '#a86a2a', kind: 'bag' }, { color: '#c8433b', kind: 'cap' }, { color: '#3fae5a', kind: 'scarf' }]} />
        <Sneaker position={[-1.4, 0, 0.45]} rotation={[0, 0.5, 0]} color="#ffffff" />
        <Sneaker position={[-1.2, 0, 0.5]} rotation={[0, 0.2, 0]} color="#ffffff" />
        <Framed position={[-1.4, 2.3, 0.03]} width={0.8} height={0.6} color="#c9a227"><Picture draw={drawPortrait('crown', '#5a3a5a')} position={[0, 0, 0]} width={0.8} height={0.6} /></Framed>
      </OnWall>
      <OnWall dir="South">
        <ConsoleTable position={[3.0, 0, 0.22]} width={0.7} />
        <RotaryPhone position={[3.0, 0.875, 0.22]} />
        <Books position={[2.75, 0.28, 0.1]} count={4} seed={51} />
        <Sconce position={[-0.3, 2.3, 0.02]} />
        <Cat position={[-0.4, 0, 0.6]} />
      </OnWall>
      <OnWall dir="West">
        <BallCart position={[-3.1, 0, 0.6]} rotation={[0, 0.4, 0]} />
        <Sconce position={[0.2, 2.3, 0.02]} />
        <Skateboard position={[3.0, 0, 0.9]} rotation={[0, 0.6, 0]} color="#e8c26a" />
        <Pennant position={[-3.0, 3.1, 0.02]} text="FAMILY" color="#c8433b" fg="#f4efe0" width={0.9} />
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <Rug position={[0, 0.005, 0]} size={[3.2, 2.2]} color="#7a2f3a" border="#e8c26a" />
      <OnWall dir="North">
        <Plant position={[-3.5, 0, 0.4]} scale={1.2} />
        <Shelf position={[2.6, 2.9, 0.15]} width={1.2}><Books position={[-0.3, 0.02, 0]} count={6} seed={3} /><Trophy position={[0.35, 0.02, 0]} scale={0.5} /></Shelf>
      </OnWall>
      <OnWall dir="East">
        <Plant position={[3.5, 0, 0.4]} />
        <UmbrellaStand position={[-3.3, 0, 0.3]} />
        <WallClock position={[-2.6, 2.9, 0.03]} hour={10} minute={10} />
      </OnWall>
      <OnWall dir="South">
        <Plant position={[-3.5, 0, 0.4]} scale={1.1} />
        <Shelf position={[-2.6, 2.8, 0.15]} width={1.1}><Vase position={[-0.3, 0.02, 0]} color="#3fae5a" /><Books position={[0.2, 0.02, 0]} count={5} seed={9} /></Shelf>
        <DogBed position={[3.0, 0, 0.9]} />
      </OnWall>
      <OnWall dir="West">
        <Plant position={[-3.5, 0, 0.4]} scale={0.9} />
        <Crate position={[-2.4, 0, 0.4]} size={0.5} />
        <BallProp position={[-2.4, 0.62, 0.4]} color="#f4f4f4" kind="soccer" />
      </OnWall>
    </>
  );
}

/** A sleeping cat on the hall floor. */
function Cat({ position }: { position: Vec3 }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.scale.y = 1 + Math.sin(clock.elapsedTime * 1.6) * 0.04; });
  return (
    <group position={position} ref={ref}>
      <mesh position={[0, 0.12, 0]} scale={[1.4, 0.7, 1]}><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color="#e08a3a" /></mesh>
      <mesh position={[0.2, 0.15, 0.05]}><sphereGeometry args={[0.09, 14, 10]} /><meshStandardMaterial color="#e08a3a" /></mesh>
      {[-1, 1].map((s2) => <mesh key={s2} position={[0.22, 0.24, 0.05 + s2 * 0.05]}><coneGeometry args={[0.03, 0.06, 4]} /><meshStandardMaterial color="#e08a3a" /></mesh>)}
      <mesh position={[-0.22, 0.06, 0.12]} rotation={[0, 0.8, Math.PI / 2]}><torusGeometry args={[0.12, 0.025, 6, 16, Math.PI]} /><meshStandardMaterial color="#c86a2a" /></mesh>
      <Label text="z" position={[0.3, 0.42, 0.05]} size={0.1} color="#f4efe0" />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Nursery (storybook)                                                 */
/* ------------------------------------------------------------------ */

const FRAME_X = [-1.35, -0.45, 0.45, 1.35];

function NurseryScene({ go, slots, place, boxOpen, taken, take }: { go: (r: HouseRoom) => void; slots: (StoryCard | null)[]; place: (card: StoryCard, zone: string) => boolean; boxOpen: boolean; taken: string[]; take: (id: string) => void }) {
  const loose = STORY_START.filter((c) => !slots.includes(c));
  return (
    <>
      <RoomLights intensity={22} color="#fff0f4" />
      <RoomShell palette={PALETTE.nursery} floorDecor={<Rug position={[0, 0, 0]} size={[2.6, 2]} color="#f4d6e2" border="#b5678a" />} />
      <OnWall dir="North">
        <FocusArea id="story-area" center={[0, 1.45, 0.4]} size={[4.2, 2.5]}>
          <Interactive id="story-board" position={[0, 2.25, 0.03]} sound="paper">
            <Box size={[4.0, 1.25, 0.05]} position={[0, 0, -0.02]} color="#f7e08a" radius={0.03} />
          </Interactive>
          {FRAME_X.map((x, i) => (
            <group key={x}>
              <Box size={[0.78, 0.98, 0.03]} position={[x, 2.25, 0.03]} color="#b5678a" radius={0.02} />
              <Box size={[0.66, 0.86, 0.01]} position={[x, 2.25, 0.05]} color="#fff8f0" />
              <Label text={'•'.repeat(i + 1)} position={[x, 1.7, 0.05]} size={0.1} color="#9a3a62" />
              <DropZone id={`frame-${i}`} position={[x, 2.25, 0.08]} radius={0.4} size={[0.66, 0.86]} accepts={(id) => id.startsWith('card-') && !slots[i]} />
              {slots[i] && <group position={[x, 2.25, 0.07]}><Picture draw={storyCardArt[slots[i]!]} position={[0, 0, 0]} width={0.62} height={0.82} /></group>}
            </group>
          ))}
          <Table position={[0, 0, 0.75]} size={[3.2, 0.8]} color="#fff8f0" height={0.75} />
          {loose.map((card) => {
            const i = STORY_START.indexOf(card);
            return (
              <Draggable key={card} id={`card-${card}`} position={[-1.2 + i * 0.8, 1.1, 0.62]} rotation={[-0.35, 0, (i % 2 ? 1 : -1) * 0.05]} onDrop={(zone) => place(card, zone)} sound="paper">
                <Picture draw={storyCardArt[card]} position={[0, 0, 0]} width={0.5} height={0.66} />
              </Draggable>
            );
          })}
          {/* Music box: opens when the story is right */}
          <Interactive id="music-box" position={[1.75, 0.79, 0.85]} sound="wood">
            <Box size={[0.42, 0.22, 0.3]} position={[0, 0.11, 0]} color="#b5678a" radius={0.02} />
            <group position={[0, 0.22, -0.15]} rotation={[boxOpen ? -1.6 : 0, 0, 0]}>
              <Box size={[0.42, 0.05, 0.3]} position={[0, 0.02, 0.15]} color="#9a4a72" radius={0.02} />
            </group>
            <mesh position={[0, 0.3, 0]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color="#f7e08a" /></mesh>
          </Interactive>
          {boxOpen && !taken.includes('sheet') && <Pickup id="pick-sheet" icon="🎼" color="#fbf8ef" position={[1.6, 1.25, 0.85]} onTake={() => take('sheet')} />}
          {boxOpen && !taken.includes('crown') && <Pickup id="pick-crown" icon="👑" color={PIECES.crown.color} position={[1.9, 1.25, 0.85]} onTake={() => take('crown')} />}
        </FocusArea>
      </OnWall>
      <OnWall dir="East">
        <Interactive id="rhyme-poster" position={[1.6, 2.1, 0.03]} sound="paper">
          <Framed position={[0, 0, 0]} width={1.7} height={1.3} color="#b5678a"><Picture draw={drawRhymePoster} position={[0, 0, 0]} width={1.7} height={1.3} /></Framed>
        </Interactive>
        {/* Crib with a star mobile */}
        <group position={[-1.2, 0, 0.55]}>
          <Box size={[1.4, 0.08, 0.75]} position={[0, 0.5, 0]} color="#fff8f0" radius={0.02} />
          {Array.from({ length: 9 }, (_, i) => <Box key={i} size={[0.03, 0.5, 0.03]} position={[-0.65 + i * 0.1625, 0.8, 0.36]} color="#fff8f0" />)}
          <Box size={[1.4, 0.05, 0.05]} position={[0, 1.05, 0.36]} color="#fff8f0" />
          {[-0.68, 0.68].map((x) => <Box key={x} size={[0.06, 1.15, 0.75]} position={[x, 0.57, 0]} color="#f4d6e2" radius={0.02} />)}
          <mesh position={[0, 1.95, 0]}><cylinderGeometry args={[0.005, 0.005, 0.6, 6]} /><meshStandardMaterial color="#888" /></mesh>
          {[0, 1, 2, 3].map((i) => <Label key={i} text={['⭐', '🌙', '⭐', '☁️'][i]} position={[Math.cos(i * 1.57) * 0.3, 1.62, Math.sin(i * 1.57) * 0.3 + 0.1]} size={0.14} />)}
        </group>
        {/* Glass slipper on a cushion: a decoy */}
        <Interactive id="slipper" position={[0.4, 0, 0.6]} sound="glass">
          <Box size={[0.5, 0.5, 0.5]} position={[0, 0.25, 0]} color="#f7e08a" radius={0.04} />
          <Box size={[0.42, 0.08, 0.42]} position={[0, 0.54, 0]} color="#9a3a62" radius={0.04} />
          <mesh position={[0, 0.64, 0]} scale={[1.6, 0.6, 0.7]}><sphereGeometry args={[0.07, 20, 14]} /><meshPhysicalMaterial color="#cfeaff" transmission={0.5} roughness={0.1} thickness={0.05} /></mesh>
        </Interactive>
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-nursery" to="hall" frame="#f4d6e2" icon="🏠" onEnter={() => go('hall')} />
        <Plant position={[2.6, 0, 0.4]} scale={0.8} />
        {/* Teddy */}
        <group position={[-2.2, 0, 0.5]}>
          <mesh position={[0, 0.25, 0]}><sphereGeometry args={[0.22, 20, 16]} /><meshStandardMaterial color="#a8743f" /></mesh>
          <mesh position={[0, 0.58, 0]}><sphereGeometry args={[0.16, 20, 16]} /><meshStandardMaterial color="#a8743f" /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.12, 0.72, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color="#8a5a2a" /></mesh>)}
        </group>
      </OnWall>
      <OnWall dir="West">
        {[0.7, 1.45, 2.2].map((y, i) => <Shelf key={y} position={[0, y, 0]} width={3.2}><Books position={[-1.45, 0, -0.05]} count={20} seed={i + 30} /></Shelf>)}
        {/* Toy castle */}
        <group position={[2.3, 0, 0.5]}>
          <Box size={[0.8, 0.5, 0.5]} position={[0, 0.25, 0]} color="#f4d6e2" />
          {[-0.35, 0.35].map((x) => <group key={x}><mesh position={[x, 0.45, 0]}><cylinderGeometry args={[0.1, 0.1, 0.9, 16]} /><meshStandardMaterial color="#f4d6e2" /></mesh><mesh position={[x, 1.0, 0]}><coneGeometry args={[0.13, 0.25, 16]} /><meshStandardMaterial color="#9a4ac8" /></mesh></group>)}
        </group>
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        <Bunting position={[0, 3.6, 0.05]} width={7} />
        <Kite position={[-3.1, 2.4, 0.03]} />
        <Cushion position={[-3.0, 0.08, 0.9]} color="#9a4ac8" />
        <Cushion position={[-2.6, 0.08, 1.1]} color="#f7e08a" rotation={[0, 0.4, 0]} />
        <ToyBlocks position={[3.0, 0, 1.0]} />
        {['⭐', '🌙', '⭐'].map((t, i) => <Label key={i} text={t} position={[-2.6 + i * 0.4, 3.05 - (i % 2) * 0.15, 0.03]} size={0.25} />)}
      </OnWall>
      <OnWall dir="East">
        <Bunting position={[0, 3.6, 0.05]} width={7} colors={['#f08acb', '#f7e08a', '#9a4ac8']} />
        <RockingHorse position={[3.0, 0, 0.7]} rotation={[0, -0.6, 0]} />
        <Teddy position={[-2.6, 0, 0.6]} color="#c9a066" scale={0.8} />
        {['☁️', '⭐', '☁️'].map((t, i) => <Label key={i} text={t} position={[-0.2 + i * 0.5, 3.1, 0.03]} size={0.3} />)}
      </OnWall>
      <OnWall dir="South">
        <Bunting position={[0, 3.6, 0.05]} width={7} />
        <Table position={[-1.2, 0, 0.6]} size={[0.9, 0.6]} color="#fff8f0" height={0.45} />
        <TeaSet position={[-1.2, 0.49, 0.6]} />
        {[-1.75, -0.65].map((x) => <Box key={x} size={[0.3, 0.3, 0.3]} position={[x, 0.15, 0.6]} color="#f08acb" radius={0.04} />)}
        <Teddy position={[-0.65, 0.3, 0.6]} color="#e8d3b0" scale={0.55} />
      </OnWall>
      <OnWall dir="West">
        <Bunting position={[0, 3.6, 0.05]} width={7} colors={['#f08acb', '#f7e08a', '#9a4ac8']} />
        <ToyBlocks position={[-2.3, 0, 0.7]} />
        <Cushion position={[-0.8, 0.08, 0.9]} color="#f08acb" />
        <Cushion position={[-0.4, 0.08, 1.0]} color="#2d8fd8" rotation={[0, 0.6, 0]} />
        <Kite position={[-2.8, 2.6, 0.03]} color="#f08acb" />
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <Rug position={[0, 0.005, 0]} size={[3, 2.2]} color="#f7c6dc" border="#9a4ac8" />
      <OnWall dir="North">
        <Teddy position={[3.4, 0, 0.5]} color="#e8d3b0" scale={0.7} />
        <Plant position={[-3.5, 0, 0.35]} scale={0.8} />
      </OnWall>
      <OnWall dir="East">
        <ToyBlocks position={[-3.3, 0, 1.2]} />
        <Kite position={[-3.0, 2.8, 0.03]} color="#f2d23a" />
        <Cushion position={[-1.6, 0.08, 1.3]} color="#3fae5a" />
      </OnWall>
      <OnWall dir="South">
        <RockingHorse position={[2.9, 0, 0.8]} rotation={[0, 0.5, 0]} />
        <Shelf position={[2.6, 2.6, 0.15]} width={1.2}><Teddy position={[-0.35, 0.02, 0]} scale={0.35} color="#c9a066" /><Books position={[0.2, 0.02, 0]} count={5} seed={12} /></Shelf>
        <Kite position={[-3.0, 2.6, 0.03]} color="#3fae5a" />
      </OnWall>
      <OnWall dir="West">
        <Teddy position={[2.9, 0, 0.6]} color="#f08acb" scale={0.6} />
        <Cushion position={[2.4, 0.08, 1.0]} color="#f2d23a" />
        <Box size={[0.35, 0.35, 0.35]} position={[-1.6, 0.175, 1.3]} color="#2d8fd8" radius={0.05} />
        <Box size={[0.3, 0.3, 0.3]} position={[-1.6, 0.5, 1.3]} color="#f2d23a" radius={0.05} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Music room                                                          */
/* ------------------------------------------------------------------ */

function MusicScene({ go, sheetOn, onStand, play, lit, benchOpen, taken, take }: { go: (r: HouseRoom) => void; sheetOn: boolean; onStand: (item: string) => boolean; play: (i: number) => void; lit: number | null; benchOpen: boolean; taken: string[]; take: (id: string) => void }) {
  return (
    <>
      <RoomLights intensity={22} color="#fff2e0" />
      <RoomShell palette={PALETTE.music} floorDecor={<Rug position={[0, 0, 0]} size={[2.6, 1.8]} color="#3a1820" border="#e8c26a" />} />
      <OnWall dir="North">
        <FocusArea id="piano-area" center={[0, 1.1, 0.7]} size={[3.0, 1.9]}>
          {/* Piano body */}
          <Box size={[2.4, 1.2, 0.6]} position={[0, 0.6, 0.3]} color="#1a1a1a" radius={0.03} />
          <Box size={[2.4, 0.06, 0.35]} position={[0, 0.92, 0.75]} color="#1a1a1a" radius={0.01} />
          {KEYS.map((k, i) => (
            <Interactive key={k.name} id={`key-${i}`} position={[-1.02 + i * 0.34, 0.97 - (lit === i ? 0.02 : 0), 0.78]} onSelect={() => play(i)} sound={null}>
              <Box size={[0.3, 0.05, 0.3]} position={[0, 0, 0]} color={k.color} radius={0.01} />
            </Interactive>
          ))}
          {/* Music stand */}
          <Interactive id="stand" position={[0, 1.45, 0.45]} onUse={onStand} sound="paper">
            <Box size={[1.0, 0.6, 0.03]} position={[0, 0, 0]} rotation={[-0.25, 0, 0]} color="#3a2a1a" radius={0.01} />
            {sheetOn && <group rotation={[-0.25, 0, 0]}><Picture draw={drawSheetMusic} position={[0, 0, 0.02]} width={0.94} height={0.54} /></group>}
          </Interactive>
          {/* Piano bench: opens when the melody is right */}
          <Interactive id="bench" position={[0, 0, 1.35]} sound="wood">
            <Box size={[1.0, 0.45, 0.4]} position={[0, 0.225, 0]} color="#3a1a10" radius={0.02} />
            <group position={[0, 0.45, -0.2]} rotation={[benchOpen ? -1.4 : 0, 0, 0]}>
              <Box size={[1.02, 0.05, 0.42]} position={[0, 0.02, 0.2]} color="#5a2a18" radius={0.02} />
            </group>
          </Interactive>
          {benchOpen && !taken.includes('uv') && <Pickup id="pick-uv" icon="🔦" color="#c77dff" position={[-0.2, 0.75, 1.35]} onTake={() => take('uv')} />}
          {benchOpen && !taken.includes('note') && <Pickup id="pick-note" icon="🎵" color={PIECES.note.color} position={[0.2, 0.75, 1.35]} onTake={() => take('note')} />}
        </FocusArea>
        <Pennant position={[-2.8, 2.8, 0.02]} text="ENCORE" color="#e8c26a" fg="#4a1820" width={1.1} />
      </OnWall>
      <OnWall dir="East">
        {Array.from({ length: 12 }, (_, i) => (
          <group key={i} position={[-1.65 + (i % 6) * 0.66, 2.6 - Math.floor(i / 6) * 0.7, 0.03]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.26, 0.26, 0.02, 40]} /><meshStandardMaterial color="#141414" roughness={0.3} /></mesh>
            <mesh position={[0, 0, 0.012]}><circleGeometry args={[0.09, 24]} /><meshStandardMaterial color={KEYS[i % 7].color} /></mesh>
          </group>
        ))}
        {/* Guitar leaning on the wall */}
        <group position={[2.6, 0, 0.25]} rotation={[-0.12, 0, 0.1]}>
          <mesh position={[0, 0.35, 0]} scale={[1, 1.25, 0.35]}><sphereGeometry args={[0.28, 24, 16]} /><meshStandardMaterial color="#c97a3a" /></mesh>
          <Box size={[0.07, 0.75, 0.04]} position={[0, 1.0, 0]} color="#5a3420" />
          <mesh position={[0, 0.4, 0.1]}><circleGeometry args={[0.07, 20]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
        </group>
        {/* Drum */}
        <group position={[-2.6, 0, 0.6]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.32, 0.32, 0.6, 28]} /><meshStandardMaterial color="#2d63c8" /></mesh>
          <mesh position={[0, 0.605, 0]}><cylinderGeometry args={[0.31, 0.31, 0.01, 28]} /><meshStandardMaterial color="#f4efe0" /></mesh>
        </group>
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-music" to="hall" frame="#e8c26a" icon="🏠" onEnter={() => go('hall')} />
      </OnWall>
      <OnWall dir="West">
        {/* Stage curtain */}
        {Array.from({ length: 10 }, (_, i) => <Box key={i} size={[0.42, 3.4, 0.12]} position={[-2.0 + i * 0.44, 2.2, 0.15 + (i % 2) * 0.05]} color="#a8202e" radius={0.05} />)}
        <Box size={[4.6, 0.3, 0.2]} position={[0, 3.85, 0.18]} color="#e8c26a" radius={0.03} />
        <group position={[0, 0, 1.0]}>
          <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.012, 0.012, 1.5, 8]} /><meshStandardMaterial color="#444" /></mesh>
          <mesh position={[0, 1.55, 0.05]} rotation={[0.4, 0, 0]}><capsuleGeometry args={[0.04, 0.08, 6, 12]} /><meshStandardMaterial color="#222" /></mesh>
          <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.18, 0.2, 0.04, 20]} /><meshStandardMaterial color="#333" /></mesh>
        </group>
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        {[-2.6, 2.6].map((x) => <Speaker key={x} position={[x, 0, 0.3]} />)}
        {[-2.0, -1.2, 1.3, 2.1].map((x, i) => <MusicNote key={x} position={[x, 3.15 - (i % 2) * 0.25, 0.03]} color={['#e8c26a', '#f08acb', '#9fd2ff', '#e8c26a'][i]} />)}
      </OnWall>
      <OnWall dir="East">
        <Cymbal position={[-1.8, 0, 0.6]} />
        <Violin position={[3.3, 2.1, 0.06]} rotation={[0, 0, 0.3]} />
        <Cushion position={[1.4, 0.1, 0.8]} color="#e8c26a" />
      </OnWall>
      <OnWall dir="South">
        <ConsoleTable position={[-2.4, 0, 0.25]} width={1.0} color="#3a1a10" />
        <Gramophone position={[-2.4, 0.875, 0.25]} />
        <Speaker position={[2.6, 0, 0.3]} scale={0.8} />
        {[0, 1, 2].map((i) => <mesh key={i} position={[1.6, 0.02 + i * 0.02, 0.5]} rotation={[0, i * 0.4, 0]}><cylinderGeometry args={[0.16, 0.16, 0.012, 28]} /><meshStandardMaterial color="#141414" /></mesh>)}
        {[-1.2, 1.2].map((x) => <MusicNote key={x} position={[x, 3.3, 0.03]} size={0.4} />)}
      </OnWall>
      <OnWall dir="West">
        {[-3.1, 3.1].map((x) => <Speaker key={x} position={[x, 0, 0.4]} scale={1.2} />)}
        {[-1.2, 0, 1.2].map((x) => <Sconce key={x} position={[x, 3.6, 0.3]} />)}
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <Rug position={[0, 0.005, 0.2]} size={[3, 2]} color="#3a1a2a" border="#e8c26a" />
      <OnWall dir="North">
        <Cymbal position={[3.4, 0, 1.1]} />
        <Plant position={[-3.5, 0, 1.0]} />
      </OnWall>
      <OnWall dir="East">
        <Speaker position={[3.3, 0, 1.4]} scale={0.9} />
        <Violin position={[-3.2, 2.2, 0.06]} rotation={[0, 0, -0.3]} />
        <MusicNote position={[0, 3.4, 0.03]} color="#f08acb" size={0.4} />
      </OnWall>
      <OnWall dir="South">
        <Shelf position={[2.6, 2.4, 0.15]} width={1.2}><Trophy position={[-0.3, 0.02, 0]} scale={0.45} style="star" /><Books position={[0.25, 0.02, 0]} count={5} seed={21} /></Shelf>
        <Plant position={[3.5, 0, 0.4]} scale={0.9} />
      </OnWall>
      <OnWall dir="West">
        <Gramophone position={[2.4, 0, 1.2]} />
        <MusicNote position={[-2.2, 3.1, 0.03]} color="#9fd2ff" size={0.45} />
        <MusicNote position={[2.2, 3.2, 0.03]} color="#e8c26a" size={0.45} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Game room (sports & games)                                          */
/* ------------------------------------------------------------------ */

/** Dart positions on the board, in the single ring of each number. */
const BOARD_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const dartAt = (n: number): Vec3 => {
  const a = (BOARD_ORDER.indexOf(n) / 20) * Math.PI * 2 - Math.PI / 2;
  const r = 0.66 * 0.36;
  return [Math.cos(a) * r, -Math.sin(a) * r, 0.04];
};

function GameScene({ go, digits, setDigits, tryLocker, lockerOpen, taken, take }: { go: (r: HouseRoom) => void; digits: number[]; setDigits: (d: number[]) => void; tryLocker: () => void; lockerOpen: boolean; taken: string[]; take: (id: string) => void }) {
  return (
    <>
      <RoomLights intensity={22} />
      <RoomShell palette={PALETTE.games} floorDecor={<Rug position={[0, 0, 0]} size={[2.4, 1.6]} color="#24553a" border="#f2f2f2" />} />
      <OnWall dir="North">
        <Interactive id="dartboard" position={[-0.6, 2.0, 0.04]} scale={1.5} sound="wood">
          <Dartboard position={[0, 0, 0]} />
          {DARTS.map((n, i) => (
            <group key={n} position={dartAt(n)}>
              <mesh position={[0, 0, 0.002]}><circleGeometry args={[0.012, 12]} /><meshBasicMaterial color="#111" /></mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.07]}><cylinderGeometry args={[0.008, 0.013, 0.14, 8]} /><meshStandardMaterial color="#c0c6cf" /></mesh>
              {[0, Math.PI / 2].map((r) => <mesh key={r} position={[0, 0, 0.16]} rotation={[0, 0, r]}><boxGeometry args={[0.07, 0.003, 0.06]} /><meshStandardMaterial color={['#ff4d4d', '#3d7dff', '#ffd23d'][i]} /></mesh>)}
            </group>
          ))}
        </Interactive>
        <HiddenInk text={'ADD THE DARTS.\nTHAT OPENS\nTHE LOCKER.'} position={[1.7, 2.0, 0.02]} size={0.2} />
        <Scoreboard position={[1.7, 3.1, 0.06]} home={0} away={0} width={1.0} />
        <Bench position={[0, 0, 0.6]} length={2.6} />
        <BallProp position={[2.6, 0.12, 0.6]} color="#d9692b" kind="basket" />
      </OnWall>
      <OnWall dir="East">
        <Doorway id="door-jungle" to="jungle" frame="#c9a066" icon="🍃" onEnter={() => go('jungle')} />
        <Shelf position={[-2.4, 1.6, 0]} width={1.6} />
        {[-2.9, -2.4, -1.9].map((x, i) => <Trophy key={x} position={[x, 1.63, 0.2]} style={(['cup', 'star', 'ball'] as const)[i]} scale={0.7} />)}
        {/* Vines on the frame */}
        {[-0.75, 0.75].map((x) => Array.from({ length: 6 }, (_, i) => <mesh key={`${x}${i}`} position={[x, 0.4 + i * 0.4, 0.14]} rotation={[0, 0, i]}><sphereGeometry args={[0.1, 8, 6]} /><meshStandardMaterial color="#3f7a3a" /></mesh>))}
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-games" x={1.3} to="hall" frame="#f2f2f2" icon="🏠" onEnter={() => go('hall')} />
        {/* Hoop */}
        <group position={[-1.6, 2.6, 0.05]}>
          <Box size={[1.1, 0.75, 0.04]} position={[0, 0, 0]} color="#f4f4f4" />
          <Box size={[0.4, 0.3, 0.01]} position={[0, -0.1, 0.025]} color="#c8433b" />
          <mesh position={[0, -0.33, 0.25]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.015, 8, 32]} /><meshStandardMaterial color="#e05a1c" /></mesh>
        </group>
      </OnWall>
      <OnWall dir="West">
        <FocusArea id="locker-area" center={[0, 1.4, 0.5]} size={[2.0, 2.2]}>
          <Interactive id="game-locker" position={[-0.5, 0, 0.25]} sound="metal">
            <Locker position={[0, 0, 0]} number="DAD" open={lockerOpen} color="#24553a" />
          </Interactive>
          {/* Two-wheel lock plate */}
          <group position={[0.5, 1.3, 0.06]}>
            <Box size={[0.6, 0.5, 0.05]} position={[0, 0, 0]} color="#c9a227" radius={0.02} />
            {digits.map((v, i) => (
              <group key={i} position={[-0.13 + i * 0.26, 0.05, 0.04]}>
                <Knob value={v} steps={10} radius={0.08} onChange={(nv) => setDigits(digits.map((d, k) => (k === i ? nv : d)))} position={[0, 0, 0]} />
                <mesh position={[0, 0.15, 0]}><circleGeometry args={[0.055, 20]} /><meshStandardMaterial color="#1b1406" /></mesh>
                <Label text={String(v)} position={[0, 0.15, 0.005]} size={0.08} color="#ffd34d" />
              </group>
            ))}
            <Interactive id="locker-try" position={[0, -0.17, 0.04]} onSelect={tryLocker} sound={null}>
              <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.03, 20]} /><meshStandardMaterial color="#c8433b" /></mesh>
            </Interactive>
          </group>
          {lockerOpen && !taken.includes('compass') && <Pickup id="pick-compass" icon="🧭" color="#e8dcc0" position={[-0.5, 1.45, 0.4]} onTake={() => take('compass')} />}
          {lockerOpen && !taken.includes('ball') && <Pickup id="pick-ball" icon="⚽" color={PIECES.ball.color} position={[-0.5, 0.95, 0.4]} onTake={() => take('ball')} />}
        </FocusArea>
        <Medal position={[2.0, 2.2, 0.04]} color="#d4af37" ribbon="#c8433b" />
        <Medal position={[2.3, 2.15, 0.04]} color="#c0c6cf" ribbon="#2d63c8" />
        <Crate position={[2.6, 0, 0.5]} size={0.5} />
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        <BallCart position={[-3.0, 0, 0.6]} rotation={[0, 0.3, 0]} />
        <Helmet position={[0.7, 0.51, 0.6]} rotation={[0, -0.5, 0]} />
        <Cone position={[2.2, 0, 0.9]} />
        <Pennant position={[-2.6, 3.1, 0.02]} text="GAME ON" color="#f2f2f2" fg="#24553a" width={1.1} />
      </OnWall>
      <OnWall dir="East">
        <HockeyStick position={[2.5, 0, 0.13]} rotation={[-0.08, 0, 0.04]} />
        <HockeyStick position={[2.7, 0, 0.13]} rotation={[-0.08, 0, -0.03]} color="#c8433b" />
        <Dumbbell position={[1.8, 0.09, 0.7]} rotation={[0, 0.5, 0]} kg={10} />
        <Kettlebell position={[2.2, 0, 0.9]} color="#2d63c8" />
        <TeamPoster position={[3.0, 2.3, 0.02]} team="Champions" number="1" color="#24553a" accent="#f2f2f2" width={0.7} />
      </OnWall>
      <OnWall dir="South">
        <Bat position={[-3.1, 0, 0.12]} rotation={[-0.11, 0, 0.04]} />
        <Bat position={[-2.9, 0, 0.12]} rotation={[-0.11, 0, -0.05]} color="#2d63c8" />
        <BallProp position={[-0.4, 0.12, 0.8]} color="#f4f4f4" kind="soccer" />
        <BallProp position={[-0.1, 0.035, 0.6]} color="#d8e84a" radius={0.035} />
        <Racket position={[2.7, 0, 0.1]} rotation={[-0.15, 0, 0.05]} />
      </OnWall>
      <OnWall dir="West">
        <Skateboard position={[-2.6, 0, 1.0]} rotation={[0, 0.5, 0]} color="#c8433b" />
        <BoxingGlove position={[-2.2, 0.1, 0.7]} rotation={[0, 0.3, Math.PI / 2]} />
        <TeamPoster position={[-2.6, 2.4, 0.02]} team="MVP" number="7" color="#2d63c8" accent="#f2d23a" width={0.7} />
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <Rug position={[0, 0.005, 0]} size={[3.2, 2.2]} color="#24553a" border="#f2f2f2" />
      <OnWall dir="North">
        <Hurdle position={[3.2, 0, 1.3]} rotation={[0, 1.4, 0]} />
        <BallBag position={[-2.0, 0, 1.2]} />
        <Medal position={[2.6, 2.5, 0.03]} color="#c0c0c0" ribbon="#c8433b" />
        <Medal position={[3.0, 2.5, 0.03]} color="#cd7f32" ribbon="#3fae5a" />
      </OnWall>
      <OnWall dir="East">
        <Cone position={[-3.2, 0, 0.6]} />
        <Cone position={[-2.9, 0, 0.9]} color="#f2d23a" />
        <SportsBag position={[-2.6, 0, 1.4]} rotation={[0, 0.3, 0]} />
        <Pennant position={[-2.2, 3.2, 0.02]} text="WIN" color="#c8433b" fg="#f4efe0" width={0.8} />
      </OnWall>
      <OnWall dir="South">
        <Helmet position={[-2.3, 0.12, 0.8]} color="#2d63c8" rotation={[0, 0.8, 0]} />
        <Sneaker position={[-1.7, 0, 0.7]} color="#f2d23a" rotation={[0, 0.9, 0]} />
        <Sneaker position={[-1.5, 0, 0.75]} color="#f2d23a" rotation={[0, 0.6, 0]} />
        <WaterBottle position={[3.3, 0, 0.6]} />
        <Pennant position={[-2.4, 3.2, 0.02]} text="TEAM" color="#2d63c8" fg="#f2d23a" width={0.8} />
      </OnWall>
      <OnWall dir="West">
        <Dumbbell position={[2.0, 0.09, 1.0]} kg={5} rotation={[0, 1.2, 0]} />
        <Towel position={[3.2, 0.9, 0.05]} color="#3fae5a" />
        <LaundryBin position={[-3.3, 0, 0.5]} />
      </OnWall>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Conservatory (jungle)                                               */
/* ------------------------------------------------------------------ */

const STONE = 0.42;
const stonePos = (c: number, r: number): Vec3 => [(c - (GRID - 1) / 2) * STONE, 0.02, 0.85 + r * STONE];

function JungleScene({ go, compassOn, onMap, dug, digHandlers, taken, take }: { go: (r: HouseRoom) => void; compassOn: boolean; onMap: (item: string) => boolean; dug: boolean; digHandlers: (c: number, r: number) => Record<string, unknown>; taken: string[]; take: (id: string) => void }) {
  const mapDraw = useMemo(() => drawMap(compassOn), [compassOn]);
  return (
    <>
      <RoomLights intensity={22} color="#f4ffe8" />
      <RoomShell palette={PALETTE.jungle} />
      <OnWall dir="North">
        {/* Explorer desk with map and journal */}
        <Table position={[0, 0, 0.35]} size={[2.2, 0.6]} color="#7a5a30" />
        <FocusArea id="desk-area" center={[0, 0.86, 0.35]} size={[1.9, 0.9]} from={[0, 1.6, 1]}>
        <Interactive id="map" position={[-0.5, 0.97, 0.38]} onUse={onMap} sound="paper">
          <group rotation={[-Math.PI / 2 + 0.45, 0, 0]}><Picture draw={mapDraw} position={[0, 0, 0]} width={0.9} height={0.66} /></group>
        </Interactive>
        <Interactive id="journal" position={[0.55, 0.95, 0.38]} sound="paper">
          <group rotation={[-Math.PI / 2 + 0.45, 0, 0.06]}><Picture draw={drawJournal} position={[0, 0, 0]} width={0.8} height={0.52} /></group>
        </Interactive>
        </FocusArea>
        {/* Floor stones, seen from above */}
        <FocusArea id="stones-area" center={[0, 0.05, 1.7]} size={[2.6, 2.4]} from={[0, 1.8, 0.7]}>
          <Interactive id="stones" position={[0, 0.005, 1.7]} sound={null}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[GRID * STONE + 0.1, GRID * STONE + 0.1]} /><meshStandardMaterial color="#6b5a40" /></mesh>
          </Interactive>
          {Array.from({ length: GRID * GRID }, (_, k) => {
            const c = k % GRID; const r = Math.floor(k / GRID);
            const isDig = dug && c === DIG_SITE[0] && r === DIG_SITE[1];
            return (
              <group key={k} position={stonePos(c, r)} {...digHandlers(c, r)}>
                <Box size={[STONE - 0.04, 0.05, STONE - 0.04]} position={[0, 0, 0]} color={isDig ? '#3a2a1a' : (c + r) % 2 ? '#a89a80' : '#9a8c72'} radius={0.02} />
              </group>
            );
          })}
          {/* Monkey idol on its stone */}
          <group position={stonePos(MONKEY[0], MONKEY[1])}>
            <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.1, 0.14, 0.3, 16]} /><meshStandardMaterial color="#c9a066" /></mesh>
            <mesh position={[0, 0.42, 0]}><sphereGeometry args={[0.12, 16, 12]} /><meshStandardMaterial color="#c9a066" /></mesh>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.12, 0.45, 0]}><sphereGeometry args={[0.05, 10, 8]} /><meshStandardMaterial color="#c9a066" /></mesh>)}
          </group>
          {dug && (
            <group position={stonePos(DIG_SITE[0], DIG_SITE[1])}>
              <Box size={[0.3, 0.16, 0.22]} position={[0, 0.1, 0]} color="#8a5a2a" radius={0.02} />
              {!taken.includes('attic-key') && <Pickup id="pick-key" icon="🗝️" color="#e8c26a" position={[-0.12, 0.42, 0]} onTake={() => take('attic-key')} />}
              {!taken.includes('leaf') && <Pickup id="pick-leaf" icon="🍃" color={PIECES.leaf.color} position={[0.12, 0.42, 0]} onTake={() => take('leaf')} />}
            </group>
          )}
        </FocusArea>
        {/* Vines across the top */}
        {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-3.6 + i * 0.55, 3.7 - (i % 3) * 0.25, 0.1]}><sphereGeometry args={[0.28, 10, 8]} /><meshStandardMaterial color={i % 2 ? '#3f7a3a' : '#2e5a2c'} /></mesh>)}
      </OnWall>
      <OnWall dir="East">
        <Framed position={[0, 2.1, 0.03]} width={2.4} height={1.5} color="#7a5a30">
          <Picture draw={drawWaterfall} position={[0, 0, 0]} width={2.4} height={1.5} />
        </Framed>
        <Plant position={[-2.4, 0, 0.5]} scale={1.4} />
        <Plant position={[2.4, 0, 0.5]} scale={1.2} />
      </OnWall>
      <OnWall dir="South">
        <Doorway id="back-jungle" to="games" frame="#c9a066" icon="⚽" onEnter={() => go('games')} />
        <Plant position={[2.5, 0, 0.5]} scale={1.3} />
      </OnWall>
      <OnWall dir="West">
        {/* Hammock */}
        {[-1.6, 1.6].map((x) => <Box key={x} size={[0.12, 2.0, 0.12]} position={[x, 1.0, 0.6]} color="#7a5a30" />)}
        <mesh position={[0, 1.0, 0.6]} rotation={[0, 0, Math.PI]} scale={[1, 0.35, 0.3]}><sphereGeometry args={[1.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#e0a040" side={2} /></mesh>
        <Plant position={[-2.6, 0, 0.5]} scale={1.2} />
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        {[-3.4, 3.4].map((x) => <Bamboo key={x} position={[x, 0, 0.3]} height={3.2} />)}
        <Perch position={[2.5, 0, 0.5]} />
        <Backpack position={[-2.2, 0, 0.45]} rotation={[0, 0.4, 0]} />
        <RopeCoil position={[-1.6, 0, 0.7]} />
        <Lantern position={[0.95, 0.835, 0.22]} />
        <Butterfly position={[-1.0, 2.4, 1.0]} />
        <Butterfly position={[1.4, 2.0, 1.2]} color="#2d8fd8" />
      </OnWall>
      <OnWall dir="East">
        <Pond position={[0, 0, 1.0]} size={[1.6, 0.9]} />
        {[[-1.4, 0.6, 1.2], [1.3, 0.5, 0.9], [-0.9, 1.4, 0.8]].map(([x, z, sc]) => <Rock key={`${x}${z}`} position={[x, 0, z]} scale={sc} />)}
        {[[-1.8, 0.9, '#c8433b'], [-1.6, 1.1, '#e8c26a'], [1.7, 0.7, '#c8433b']].map(([x, z, c]) => <Mushroom key={`${x}${z}`} position={[x as number, 0, z as number]} color={c as string} />)}
        <Log position={[1.2, 0, 1.4]} rotation={[0, 0.5, 0]} length={1.0} />
        <Butterfly position={[0.3, 1.6, 1.1]} color="#f08acb" />
      </OnWall>
      <OnWall dir="South">
        <Tent position={[-2.3, 0, 0.9]} rotation={[0, 0.3, 0]} />
        {[[1.4, 0.6, '#f08acb'], [1.7, 0.8, '#f2d23a'], [2.0, 0.6, '#9a4ac8'], [-1.2, 0.5, '#e5484d']].map(([x, z, c]) => <Flower key={`${x}${z}`} position={[x as number, 0, z as number]} color={c as string} />)}
        <Rock position={[1.1, 0, 1.1]} scale={1.4} />
        <Lantern position={[-1.3, 0, 1.2]} />
      </OnWall>
      <OnWall dir="West">
        {[[-0.6, 0.9, '#c8433b'], [0.4, 1.0, '#e8c26a']].map(([x, z, c]) => <Mushroom key={`${x}${z}`} position={[x as number, 0, z as number]} color={c as string} scale={1.4} />)}
        <Log position={[2.6, 0, 0.8]} rotation={[0, -0.3, 0]} length={1.2} />
        {[[-2.0, 0.6, '#f08acb'], [-2.2, 0.9, '#f2d23a'], [2.2, 1.3, '#9a4ac8']].map(([x, z, c]) => <Flower key={`${x}${z}`} position={[x as number, 0, z as number]} color={c as string} />)}
        <Butterfly position={[0, 2.2, 0.9]} color="#f2d23a" />
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <OnWall dir="North">
        <Plant position={[-3.4, 0, 1.1]} scale={1.5} />
        <Plant position={[3.4, 0, 1.2]} scale={1.4} />
        <Parrot position={[2.5, 1.35, 0.5]} />
      </OnWall>
      <OnWall dir="East">
        {[-3.4, 3.4].map((x) => <Bamboo key={x} position={[x, 0, 0.4]} height={3.4} />)}
        <Plant position={[-2.8, 0, 1.6]} scale={1.3} />
        <Flower position={[0.6, 0, 1.7]} color="#f2d23a" />
        <Flower position={[-0.6, 0, 1.8]} color="#e5484d" />
      </OnWall>
      <OnWall dir="South">
        {[-3.4, 3.4].map((x) => <Bamboo key={x} position={[x, 0, 0.4]} height={3.0} />)}
        <Backpack position={[2.6, 0, 0.6]} color="#3a6a3a" rotation={[0, -0.5, 0]} />
        <Mushroom position={[-1.7, 0, 1.6]} color="#e8c26a" />
      </OnWall>
      <OnWall dir="West">
        {[-3.4, 3.4].map((x) => <Bamboo key={x} position={[x, 0, 0.4]} height={3.2} />)}
        <Rock position={[1.5, 0, 1.5]} scale={1.2} />
        <Plant position={[-2.8, 0, 1.6]} scale={1.2} />
        <Lantern position={[1.0, 0, 0.6]} />
      </OnWall>
    </>
  );
}

const drawWaterfall = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  ctx.fillStyle = '#7fc8e8'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#3f7a3a'; ctx.fillRect(0, h * 0.75, w, h * 0.25);
  ctx.fillStyle = '#7a6a5a'; ctx.fillRect(w * 0.35, 0, w * 0.3, h * 0.78);
  ctx.fillStyle = '#e8f6ff'; for (let i = 0; i < 6; i += 1) ctx.fillRect(w * (0.38 + i * 0.045), 0, w * 0.02, h * 0.8);
  ctx.fillStyle = '#2e5a2c'; [[0.12, 0.3], [0.85, 0.35], [0.2, 0.6], [0.8, 0.62]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(w * x, h * y, h * 0.16, 0, Math.PI * 2); ctx.fill(); });
};

/* ------------------------------------------------------------------ */
/* Attic (mystery & spooky)                                            */
/* ------------------------------------------------------------------ */

function Ghost() {
  const ref = useRef<Group>(null);
  const [side, setSide] = useState(0);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.position.y = 2.2 + Math.sin(clock.elapsedTime * 1.5) * 0.12;
    ref.current.position.x += ([-2.2, 2.2][side] - ref.current.position.x) * 0.03;
  });
  return (
    <group ref={ref} position={[-2.2, 2.2, 1.2]}>
      <Interactive id="ghost" onSelect={() => { setSide((s) => 1 - s); sfx('whoosh'); }} sound={null}>
        <mesh scale={[1, 1.3, 1]}><sphereGeometry args={[0.28, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} /><meshStandardMaterial color="#f4f0ff" transparent opacity={0.85} side={2} /></mesh>
        {[-0.08, 0.08].map((x) => <mesh key={x} position={[x, 0.08, 0.26]}><sphereGeometry args={[0.035, 10, 8]} /><meshBasicMaterial color="#1a1426" /></mesh>)}
      </Interactive>
    </group>
  );
}

function AtticScene({ go, trunkOpen, taken, take }: { go: (r: HouseRoom) => void; trunkOpen: boolean; taken: string[]; take: (id: string) => void }) {
  const portraits: [Piece, string][] = [['ghost', '#3a2f55'], ['crown', '#55304a'], ['leaf', '#2f4a3a'], ['note', '#55303a'], ['ball', '#2f3a55']];
  return (
    <>
      <RoomLights intensity={9} color="#c9b8ff" />
      <RoomShell palette={PALETTE.attic} />
      <OnWall dir="North">
        <Interactive id="portraits" position={[0, 0, 0]} sound={null}>
          {portraits.map(([p, bg], i) => (
            <group key={p} position={[-2.6 + i * 1.3, 2.2 + (i % 2) * 0.2, 0.03]}>
              <Framed position={[0, 0, 0]} width={0.8} height={1.05} color="#3a2a1a"><Picture draw={drawPortrait(p, bg)} position={[0, 0, 0]} width={0.8} height={1.05} /></Framed>
            </group>
          ))}
        </Interactive>
        {portraits.map(([p], i) => <HiddenInk key={p} text={ROMAN[PORTRAIT_NUMERAL[p]]} position={[-2.6 + i * 1.3, 1.45 + (i % 2) * 0.2, 0.04]} size={0.22} />)}
        {/* Cobwebs */}
        {[-3.6, 3.6].map((x) => <mesh key={x} position={[x, 3.6, 0.05]} rotation={[0, 0, x < 0 ? 0 : Math.PI / 2]}><circleGeometry args={[0.6, 6, 0, Math.PI / 2]} /><meshBasicMaterial color="#d8d0e8" wireframe /></mesh>)}
      </OnWall>
      <OnWall dir="East">
        <Interactive id="mirror" position={[0, 0, 0.3]} sound="glass">
          <Box size={[1.2, 2.2, 0.08]} position={[0, 1.15, 0]} color="#3a2a1a" radius={0.04} />
          <Picture draw={drawAtticMirror} position={[0, 1.2, 0.045]} width={1.0} height={1.9} basic resolution={120} />
          <Picture draw={drawMirrorWriting} position={[0, 1.5, 0.05]} width={0.9} height={0.7} transparent />
          {[-0.5, 0.5].map((x) => <Box key={x} size={[0.06, 0.3, 0.3]} position={[x, 0.1, 0.1]} color="#3a2a1a" />)}
        </Interactive>
        <Crate position={[-2.4, 0, 0.5]} size={0.6} color="#5a4a3a" />
        <Crate position={[-2.3, 0.6, 0.5]} size={0.4} color="#6a5a4a" />
      </OnWall>
      <OnWall dir="South">
        <Interactive id="ladder" position={[0, 0, 0.6]} onSelect={() => go('hall')} sound="wood">
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.0, 0.8]} /><meshBasicMaterial color="#0c0a12" /></mesh>
          {/* Ladder poking up through the floor hatch */}
          {[-0.3, 0.3].map((x) => <Box key={x} size={[0.07, 1.8, 0.07]} position={[x, 0.9, -0.25]} rotation={[-0.15, 0, 0]} color="#8a6440" />)}
          {Array.from({ length: 5 }, (_, i) => <Box key={i} size={[0.6, 0.05, 0.05]} position={[0, 0.2 + i * 0.36, -0.25 - (0.2 + i * 0.36) * 0.15]} color="#8a6440" />)}
          <Label text="⬇" position={[0, 2.1, -0.5]} size={0.35} color="#c9b8ff" />
        </Interactive>
        <Ghost />
      </OnWall>
      <OnWall dir="West">
        <FocusArea id="trunk-area" center={[0, 0.55, 0.9]} size={[2.0, 1.5]} from={[0, 0.5, 1]}>
        <Interactive id="trunk" position={[0, 0, 0.6]} sound="wood">
          <Box size={[1.4, 0.7, 0.7]} position={[0, 0.35, 0]} color="#6b3f22" radius={0.03} />
          {[-0.6, 0.6].map((x) => <Box key={x} size={[0.06, 0.72, 0.72]} position={[x, 0.36, 0]} color="#3a2414" />)}
          <group position={[0, 0.7, -0.35]} rotation={[trunkOpen ? -1.5 : 0, 0, 0]}>
            <Box size={[1.42, 0.12, 0.72]} position={[0, 0.06, 0.36]} color="#5a3420" radius={0.03} />
          </group>
          <Box size={[0.3, 0.2, 0.04]} position={[0, 0.5, 0.36]} color="#c9a227" radius={0.01} />
          <HiddenInk text="ASK THE MIRROR" position={[0, 0.25, 0.36]} size={0.09} />
        </Interactive>
        {trunkOpen && !taken.includes('ghost') && <Pickup id="pick-ghost" icon="👻" color={PIECES.ghost.color} position={[0, 0.95, 0.6]} onTake={() => take('ghost')} />}
        </FocusArea>
        <Box size={[2.0, 0.05, 0.3]} position={[0, 2.4, 0.15]} color="#3a2a1a" />
        {[-0.7, 0, 0.7].map((x) => <mesh key={x} position={[x, 2.55, 0.15]}><cylinderGeometry args={[0.05, 0.06, 0.25, 12]} /><meshStandardMaterial color="#e8e0c8" /></mesh>)}
      </OnWall>
      {/* ---- Decor ---- */}
      <OnWall dir="North">
        <CoveredFurniture position={[-2.7, 0, 0.6]} size={[1.0, 0.9, 0.6]} />
        <CoveredFurniture position={[2.7, 0, 0.6]} size={[0.9, 1.1, 0.5]} />
        {[-1.0, 1.4].map((x) => <HangingBat key={x} position={[x, 3.95, 1.0]} />)}
        {[-0.6, 0, 0.6].map((x) => <Candle key={x} position={[x, 0, 0.4]} height={0.2 + Math.abs(x) * 0.2} />)}
      </OnWall>
      <OnWall dir="East">
        <RockingChair position={[2.2, 0, 0.8]} rotation={[0, -0.5, 0]} />
        <Candle position={[-2.3, 1.0, 0.5]} />
        <HangingBat position={[1.0, 3.95, 1.2]} />
      </OnWall>
      <OnWall dir="South">
        <MoonWindow position={[-2.4, 2.6, 0.03]} />
        <Suitcase position={[2.5, 0, 0.5]} rotation={[0, 0.2, 0]} />
        <Suitcase position={[2.45, 0.45, 0.5]} color="#4a5a7a" rotation={[0, -0.1, 0]} />
        <CoveredFurniture position={[-2.6, 0, 0.7]} size={[1.1, 1.5, 0.6]} />
      </OnWall>
      <OnWall dir="West">
        <Suitcase position={[-2.4, 0, 0.5]} color="#5a4a3a" rotation={[0, 0.3, 0]} />
        <CoveredFurniture position={[2.5, 0, 0.6]} size={[1.0, 1.2, 0.6]} />
        {[-0.7, 0, 0.7].map((x) => <Candle key={x} position={[x, 2.425, 0.3]} height={0.15} />)}
      </OnWall>
      {/* ---- Decor, second layer ---- */}
      <Rug position={[0, 0.005, 0]} size={[2.6, 1.8]} color="#4a3a4a" border="#8a7fb0" />
      <OnWall dir="North">
        <Crate position={[-3.4, 0, 1.3]} size={0.5} rotation={[0, 0.3, 0]} />
        <Crate position={[-3.4, 0.5, 1.3]} size={0.4} rotation={[0, -0.2, 0]} />
        <Suitcase position={[3.3, 0, 1.4]} color="#8a5a3a" rotation={[0, -0.4, 0]} />
      </OnWall>
      <OnWall dir="East">
        <CoveredFurniture position={[-3.0, 0, 1.2]} size={[0.8, 1.3, 0.6]} rotation={[0, 0.3, 0]} />
        <Candle position={[2.6, 0, 1.6]} height={0.35} />
        <Books position={[3.2, 0, 1.4]} count={5} seed={77} />
      </OnWall>
      <OnWall dir="South">
        <Crate position={[3.3, 0, 1.3]} size={0.55} />
        <Candle position={[3.3, 0.55, 1.3]} />
        <HangingBat position={[0.8, 3.95, 1.4]} />
      </OnWall>
      <OnWall dir="West">
        <RockingChair position={[-3.0, 0, 1.3]} rotation={[0, 0.6, 0]} />
        <Crate position={[3.3, 0, 1.5]} size={0.5} />
        <HangingBat position={[-1.4, 3.95, 1.2]} />
      </OnWall>
    </>
  );
}

const drawAtticMirror = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#9a90b8'); g.addColorStop(1, '#5a5078');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; for (let i = 0; i < 60; i += 1) ctx.fillRect(Math.random() * w, Math.random() * h, 6, 6);
};

/* ------------------------------------------------------------------ */
/* The house                                                           */
/* ------------------------------------------------------------------ */

/** Hall wall to face when coming back from each room (looking at the door you came through). */
const RETURN_FACING: Partial<Record<HouseRoom, number>> = { nursery: 1, music: 2, games: 3, attic: 3 };

export default function House() {
  const puzzle = usePuzzle(101, { door: finalDoor, theme: 'library', items: ITEMS, par: [900, 1800] });
  const [room, setRoom] = useState<HouseRoom>('hall');
  const [fading, setFading] = useState(false);
  const [taken, setTaken] = useState<string[]>([]);
  // Nursery
  const [slots, setSlots] = useState<(StoryCard | null)[]>([null, null, null, null]);
  const [boxOpen, setBoxOpen] = useState(false);
  // Music room
  const [sheetOn, setSheetOn] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [benchOpen, setBenchOpen] = useState(false);
  // Game room
  const [digits, setDigits] = useState([0, 0]);
  const [lockerOpen, setLockerOpen] = useState(false);
  // Conservatory
  const [compassOn, setCompassOn] = useState(false);
  const [dug, setDug] = useState(false);
  const digTarget = useRef<[number, number] | null>(null);
  // Hall & attic
  const [hatchOpen, setHatchOpen] = useState(false);
  const [trunk, setTrunk] = useState([0, 0, 0]);
  const [trunkOpen, setTrunkOpen] = useState(false);
  const [inserted, setInserted] = useState<Piece[]>([]);

  function go(next: HouseRoom) {
    setFading(true);
    window.setTimeout(() => {
      const from = room;
      setRoom(next);
      viewStore.set({ turn: next === 'hall' ? (RETURN_FACING[from] ?? 0) : next === 'games' && from === 'jungle' ? 1 : ARRIVE_FACING[next], pitch: 0, zoom: 1 });
      focusStore.set(null);
      puzzle.close();
      sfx('door');
      window.setTimeout(() => setFading(false), 60);
    }, 380);
  }

  function take(id: string) {
    setTaken((t) => [...t, id]);
    if (id === 'uv') puzzle.unlockTool('uv');
    else puzzle.addItem(id);
  }

  /* Nursery */
  function place(card: StoryCard, zone: string) {
    if (!zone.startsWith('frame-')) return false;
    const i = Number(zone.slice(6));
    if (slots[i]) return false;
    const next = slots.map((s, k) => (k === i ? card : s));
    setSlots(next);
    if (next.every(Boolean)) {
      if (next.every((c, k) => c === STORY_ORDER[k])) window.setTimeout(() => { setBoxOpen(true); puzzle.say('', 'success'); }, 500);
      else window.setTimeout(() => { setSlots([null, null, null, null]); puzzle.fail(''); }, 700);
    }
    return true;
  }

  /* Music room */
  function onStand(item: string) {
    if (item !== 'sheet') return false;
    setSheetOn(true); puzzle.removeItem('sheet'); sfx('paper');
    return true;
  }
  function play(i: number) {
    beep(KEYS[i].freq, 260);
    setLit(i); window.setTimeout(() => setLit((l) => (l === i ? null : l)), 200);
    if (benchOpen || !sheetOn) return;
    if (MELODY[progress] === i) {
      const next = progress + 1;
      if (next === MELODY.length) { setProgress(0); window.setTimeout(() => { setBenchOpen(true); puzzle.say('', 'success'); }, 400); } else setProgress(next);
    } else {
      setProgress(i === MELODY[0] ? 1 : 0);
      if (progress > 1) puzzle.fail('');
    }
  }

  /* Game room */
  function tryLocker() {
    if (lockerOpen) return;
    if (digits[0] * 10 + digits[1] === LOCKER_CODE) { setLockerOpen(true); puzzle.say('', 'unlock'); } else puzzle.fail('');
  }

  /* Conservatory */
  function onMap(item: string) {
    if (item !== 'compass') return false;
    setCompassOn(true); puzzle.removeItem('compass'); sfx('metal');
    return true;
  }
  const dig = useHold({
    ms: 1300,
    label: 'Dig',
    onRelease: (charge) => {
      const t = digTarget.current;
      if (!t || charge < 0.95 || dug) return;
      if (t[0] === DIG_SITE[0] && t[1] === DIG_SITE[1]) { setDug(true); puzzle.say('', 'success'); } else { sfx('thud'); puzzle.fail(''); }
    },
  });
  const digHandlers = (c: number, r: number) => ({
    onPointerDown: (e: { stopPropagation: () => void }) => { digTarget.current = [c, r]; dig.onPointerDown(e); },
    onPointerUp: dig.onPointerUp,
    onPointerLeave: dig.onPointerLeave,
  });

  /* Hall */
  function onHatch(item?: string) {
    if (hatchOpen) { go('attic'); return true; }
    if (item === 'attic-key') { setHatchOpen(true); puzzle.removeItem('attic-key'); sfx('unlock'); return true; }
    if (!item) sfx('buzz');
    return false;
  }
  function insert(item: string) {
    if (!(item in PIECES) || inserted.includes(item as Piece)) return false;
    const next = [...inserted, item as Piece];
    setInserted(next); puzzle.removeItem(item); sfx('metal');
    if (next.length === FINAL_ORDER.length) {
      if (next.every((p, i) => p === FINAL_ORDER[i])) window.setTimeout(() => puzzle.solve(), 600);
      else window.setTimeout(() => { setInserted([]); next.forEach((p) => puzzle.addItem(p)); puzzle.fail(''); }, 900);
    }
    return true;
  }

  /* Attic */
  function tryTrunk() {
    if (trunk.every((d, i) => d === TRUNK_CODE[i])) { setTrunkOpen(true); puzzle.say('', 'unlock'); } else puzzle.fail('');
  }

  const info = roomInfo[room];
  let scene: ReactNode;
  switch (room) {
    case 'nursery': scene = <NurseryScene go={go} slots={slots} place={place} boxOpen={boxOpen} taken={taken} take={take} />; break;
    case 'music': scene = <MusicScene go={go} sheetOn={sheetOn} onStand={onStand} play={play} lit={lit} benchOpen={benchOpen} taken={taken} take={take} />; break;
    case 'games': scene = <GameScene go={go} digits={digits} setDigits={setDigits} tryLocker={tryLocker} lockerOpen={lockerOpen} taken={taken} take={take} />; break;
    case 'jungle': scene = <JungleScene go={go} compassOn={compassOn} onMap={onMap} dug={dug} digHandlers={digHandlers} taken={taken} take={take} />; break;
    case 'attic': scene = <AtticScene go={go} trunkOpen={trunkOpen} taken={taken} take={take} />; break;
    default: scene = <HallScene go={go} solved={puzzle.solved} inserted={inserted} insert={insert} hatchOpen={hatchOpen} onHatch={onHatch} />;
  }

  return (
    <>
      <PuzzleRoom
        puzzle={puzzle}
        walls={info.walls}
        objects={info.objects}
        objective={houseObjective}
        hints={houseHints}
        par={[900, 1800]}
        successText="Five rooms, five pieces, one story. The house lets you go… for now."
        scene={scene}
        notes={{
          'rhyme-poster': { headline: 'Humpty Dumpty', text: 'Humpty Dumpty sat on a wall,\nHumpty Dumpty had a great fall.\nAll the king\'s horses and all the king\'s men\nCouldn\'t put Humpty together again.', color: '#fde8ef' },
          journal: { headline: 'Day 41', text: 'I buried it from the monkey idol:\n2 steps north, 3 steps east, 1 step south.\n\nTrust the compass, not the room.', color: '#efe0bd' },
        }}
        widgets={{
          trunk: () => (trunkOpen ? null : <ControlledDials values={trunk} onChange={setTrunk} onSubmit={tryTrunk} button="Open" />),
        }}
      />
      <div aria-hidden="true" style={{ position: 'fixed', inset: 0, background: '#0b1018', opacity: fading ? 1 : 0, transition: 'opacity .35s ease', pointerEvents: 'none', zIndex: 15 }} />
    </>
  );
}

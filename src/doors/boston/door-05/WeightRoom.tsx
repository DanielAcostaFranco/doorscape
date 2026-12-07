'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useMemo, useRef, useState } from 'react';
import type { Group } from 'three';
import { hints, objective, objects, plateColor, plates, TARGET_KG, totalWeight, walls } from '@/doors/boston/door-05/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Draggable, DropZone, Interactive, Label, useHold } from '@/game/rooms/daniel-theme/engine/interact';
import { holdMeter } from '@/game/rooms/daniel-theme/engine/store';
import { Box, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Dumbbell, Kettlebell, Pennant, TeamPoster, Towel, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#7d8794', line: '#6d7783', band: '#2b3038', stripe: '#f2c230', floor: '#2b2b2b', ceiling: '#9aa3ad', pattern: 'blocks', floorSurface: 'rubber', bandSurface: 'concrete' };

const TREE_X = 0.38;
/** Heaviest plates at the bottom, spaced so the biggest ones never overlap. */
const TREE_ROWS = [0.4, 1.1, 1.66];

function Plate({ kg }: { kg: number }) {
  const radius = 0.12 + kg * 0.009;
  return (
    <group rotation={[0, 0, Math.PI / 2]}>
      <mesh><cylinderGeometry args={[radius, radius, 0.05, 40]} /><Mat surface="rubber" color={plateColor[kg]} /></mesh>
      <mesh><cylinderGeometry args={[0.035, 0.035, 0.055, 16]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} roughness={0.2} /></mesh>
      <Label text={`${kg}`} position={[0, 0.03, radius * 0.6]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} size={0.05} color={kg === 5 ? '#222' : '#fff'} />
    </group>
  );
}

const drawMirrorGlass: Draw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#d8eaf2'); g.addColorStop(1, '#a9c6d6');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineCap = 'round';
  [[0.15, 0.25, 0.45, 0.05, 10], [0.2, 0.4, 0.6, 0.12, 5], [0.6, 0.9, 0.9, 0.7, 8]].forEach(([x1, y1, x2, y2, lw]) => { ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(w * x1, h * y1); ctx.lineTo(w * x2, h * y2); ctx.stroke(); });
};

const drawMirrorText: Draw = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  ctx.fillStyle = '#c8433bdd';
  ctx.font = `bold ${h * 0.5}px 'Marker Felt', 'Comic Sans MS', Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAR = 20 KG', w / 2, h / 2, w * 0.92);
  ctx.restore();
};

const drawChalk: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#24302a'; ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff';
  for (let i = 0; i < 30; i += 1) ctx.fillRect(Math.random() * w, Math.random() * h, w * 0.15, 3);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f1f1e8'; ctx.textAlign = 'center';
  ctx.font = `bold ${h * 0.12}px 'Chalkboard', 'Comic Sans MS', Arial`; ctx.fillText('GYM RECORD', w / 2, h * 0.22, w * 0.92);
  ctx.font = `bold ${h * 0.28}px 'Chalkboard', 'Comic Sans MS', Arial`; ctx.fillText('CXL KG', w / 2, h * 0.58, w * 0.92);
  ctx.font = `${h * 0.08}px 'Chalkboard', 'Comic Sans MS', Arial`; ctx.fillText('Match it and the door is yours', w / 2, h * 0.85, w * 0.92);
  ctx.globalAlpha = 0.35; ctx.fillText('bench 95 · squat CLX · curls XL', w / 2, h * 0.95, w * 0.92);
};

function Barbell({ loaded, place }: { loaded: number[]; place: (kg: number, zone: string) => boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const m = holdMeter.get();
    const target = 1.15 + (m ? m.value * 0.55 : 0);
    ref.current.position.y += (target - ref.current.position.y) * Math.min(delta * 10, 1);
  });
  const sorted = [...loaded].sort((a, b) => b - a);
  return (
    <group ref={ref} position={[0.6, 1.15, 0.95]}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 2.4, 16]} /><Mat surface="brushed" color="#c9ced6" /></mesh>
      {[-0.68, 0.68].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 0.04, 16]} /><meshStandardMaterial color="#888" metalness={0.9} /></mesh>)}
      {sorted.map((kg, i) => (
        <group key={kg}>
          <Draggable id={`on-${kg}`} position={[-0.74 - i * 0.06, 0, 0]} onDrop={(zone) => place(kg, zone)} sound="metal"><Plate kg={kg} /></Draggable>
          <group position={[0.74 + i * 0.06, 0, 0]}><Plate kg={kg} /></group>
        </group>
      ))}
    </group>
  );
}

function Scene({ solved, loaded, place }: { solved: boolean; loaded: number[]; place: (kg: number, zone: string) => boolean }) {
  return (
    <>
      <RoomLights intensity={30} />
      <RoomShell palette={palette} />
      <Dressing theme="gym" skip={['North.sideR', 'East.sideL', 'East.sideR', 'West.sideL', 'West.sideR', 'North.highL', 'North.highR', 'South.highR']} />
      <ExitDoor solved={solved} color="#2a2f37" frame="#f2c230" />
      <OnWall dir="North">
        <Interactive id="mirror" position={[2.3, 1.6, 0.03]}>
          <Box size={[1.3, 2.4, 0.04]} position={[0, 0, -0.02]} color="#222" metal={0.6} />
          <Picture draw={drawMirrorGlass} position={[0, 0, 0.001]} width={1.2} height={2.3} basic resolution={120} />
          <Picture draw={drawMirrorText} position={[0, 0.2, 0.005]} width={1.1} height={0.3} transparent />
        </Interactive>
        <Pennant position={[-2.5, 2.6, 0.02]} text="NO PAIN" color="#f2c230" fg="#1f2328" width={1.3} />
      </OnWall>
      <OnWall dir="West">
        <Interactive id="barbell" position={[0, 0, 0]}>
          <Box size={[0.5, 0.1, 1.4]} position={[0.6, 0.5, 1.3]} color="#1a1a1a" surface="leather" radius={0.03} />
          <Box size={[0.08, 0.5, 0.08]} position={[0.6, 0.25, 1.3]} color="#444" metal={0.7} />
          {[-0.1, 1.3].map((x) => <Box key={x} size={[0.06, 1.25, 0.06]} position={[x, 0.62, 0.95]} color="#111" metal={0.7} radius={0.01} />)}
        </Interactive>
        <Barbell loaded={loaded} place={place} />
        <DropZone id="bar" position={[0.6, 1.15, 0.95]} radius={0.6} size={[2.2, 0.5]} accepts={(id) => id.startsWith('tree-')} />
        <Interactive id="tree" position={[-2.1, 0, 0.5]}>
          <Box size={[1.1, 0.05, 0.6]} position={[0, 0.03, 0]} color="#111" metal={0.6} radius={0.01} />
          <Box size={[0.07, 2.0, 0.07]} position={[0, 1.0, 0]} color="#111" metal={0.6} radius={0.01} />
          {TREE_ROWS.map((y) => (
            <group key={y} position={[0, y, 0]}>
              <Box size={[0.8, 0.05, 0.05]} position={[0, 0, 0]} color="#111" metal={0.6} radius={0.01} />
              {[-TREE_X, TREE_X].map((x) => <mesh key={x} position={[x, 0, 0.13]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.028, 0.028, 0.26, 12]} /><meshStandardMaterial color="#9aa0a8" metalness={0.9} roughness={0.3} /></mesh>)}
            </group>
          ))}
        </Interactive>
        {plates.filter((kg) => !loaded.includes(kg)).map((kg) => {
          const i = plates.indexOf(kg);
          return (
            <Draggable key={kg} id={`tree-${kg}`} position={[-2.1 + (i % 2 ? TREE_X : -TREE_X), TREE_ROWS[Math.floor(i / 2)], 0.72]} rotation={[0, Math.PI / 2, 0]} onDrop={(zone) => place(kg, zone)} sound="metal">
              <Plate kg={kg} />
            </Draggable>
          );
        })}
        <DropZone id="rack" position={[-2.1, 1.0, 0.6]} radius={0.8} visible={false} accepts={(id) => id.startsWith('on-')} />
        <Towel position={[2.5, 0, 0.5]} color="#f2c230" />
        <WaterBottle position={[2.2, 0, 0.6]} />
      </OnWall>
      <OnWall dir="East">
        <Box size={[3.2, 0.06, 0.5]} position={[0, 0.5, 0.3]} color="#111" metal={0.6} />
        <Box size={[3.2, 0.06, 0.5]} position={[0, 0.9, 0.3]} color="#111" metal={0.6} />
        {[2, 4, 6, 8, 10, 12, 14].map((kg, i) => <Dumbbell key={kg} position={[-1.35 + i * 0.45, i % 2 ? 0.98 : 0.58, 0.3]} rotation={[0, Math.PI / 2, 0]} kg={kg} />)}
        {[-2.6, -2.2, 2.4].map((x, i) => <Kettlebell key={x} position={[x, 0, 0.4]} color={['#222', '#c8433b', '#2d63c8'][i]} />)}
        <Interactive id="poster" position={[0, 2.4, 0.02]}><TeamPoster position={[0, 0, 0]} team="Strong is a skill" number="200" color="#1f2328" accent="#f2c230" width={1.1} /></Interactive>
      </OnWall>
      <OnWall dir="South">
        <Interactive id="record" position={[0, 2.0, 0.04]}>
          <Box size={[3.2, 1.8, 0.05]} position={[0, 0, -0.02]} color="#6b4a2f" surface="wood" radius={0.02} />
          <Picture draw={drawChalk} position={[0, 0, 0.01]} width={3} height={1.6} />
        </Interactive>
        <Sign lines={['NO PAIN', 'NO GAIN']} position={[2.5, 2.6, 0.03]} width={1} height={0.6} bg="#1f2328" fg="#f2c230" />
      </OnWall>
    </>
  );
}

export default function WeightRoom() {
  const puzzle = usePuzzle(5, { par: [120, 300], coachIntro: 'Match the gym record and you can leave. And read everything: this gym is old-school.' });
  const [loaded, setLoaded] = useState<number[]>([]);
  const toggle = (kg: number) => setLoaded((list) => (list.includes(kg) ? list.filter((p) => p !== kg) : [...list, kg]));

  const place = (kg: number, zone: string) => {
    if (zone === 'bar' && !loaded.includes(kg)) { setLoaded([...loaded, kg]); return true; }
    if (zone === 'rack' && loaded.includes(kg)) { setLoaded(loaded.filter((p) => p !== kg)); return true; }
    return false;
  };

  const lift = useHold({
    label: 'Lift!',
    ms: 1600,
    onRelease: (v) => {
      if (v < 1) { puzzle.say('Keep holding until the bar is all the way up.', null); return; }
      const total = totalWeight(loaded);
      if (total === TARGET_KG) puzzle.solve();
      else if (total > TARGET_KG) puzzle.fail("Too heavy! The bar crashes back onto the rack.");
      else puzzle.fail('Too light. That is not the record.');
    },
  });

  const liftButton = useMemo(() => lift, [lift]);

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[120, 300]}
      successText="CXL = 140 kg, clean lift. The gym record is matched and the door swings open."
      scene={<Scene solved={puzzle.solved} loaded={loaded} place={place} />}
      widgets={{
        barbell: () => (
          <>
            <div className={ui.row}>
              {plates.map((kg) => <button key={kg} type="button" className={ui.tile} aria-pressed={loaded.includes(kg)} onClick={() => toggle(kg)}>{kg} kg ×2</button>)}
            </div>
            <button type="button" className={ui.primary} {...liftButton} style={{ touchAction: 'none' }}>Hold to LIFT</button>
          </>
        ),
      }}
    />
  );
}

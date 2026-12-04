'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useEffect, useRef, useState } from 'react';
import type { Group, MeshStandardMaterial } from 'three';
import { BUTTON_ORDER, COMBO, hints, objective, objects, PUNCH_NAME, walls, type Punch } from '@/doors/boston/door-15/room';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { BoxingGlove, Pennant, TeamPoster, Towel, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#5a1e1e', line: '#6b2626', band: '#1a1a1a', stripe: '#f2c230', floor: '#3a3a3a', ceiling: '#2a1414', pattern: 'blocks', floorSurface: 'rubber', bandSurface: 'concrete' };
const BEAT = 0.75;
const WINDOW = 0.22;
const PAD: Record<Punch, { y: number; x: number; icon: string; color: string }> = {
  1: { x: -0.17, y: -1.25, icon: 'JAB', color: '#2d63c8' },
  2: { x: 0.17, y: -1.25, icon: 'CROSS', color: '#c8433b' },
  3: { x: -0.17, y: -1.85, icon: 'HOOK', color: '#2f8f57' },
  4: { x: 0.17, y: -1.85, icon: 'UPPER', color: '#d39a1f' },
};

const beatClock = { start: 0 };
const now = () => performance.now() / 1000;

function Metronome() {
  const mat = useRef<MeshStandardMaterial>(null);
  const arm = useRef<Group>(null);
  const last = useRef(-1);
  useFrame(() => {
    const t = now() - beatClock.start;
    const phase = (t % BEAT) / BEAT;
    const beat = Math.floor(t / BEAT);
    if (beat !== last.current) { last.current = beat; sfx('tick', beat % 4 === 0 ? 0.8 : 1.2); }
    if (mat.current) mat.current.emissiveIntensity = phase < 0.2 ? 4 : 0.2;
    if (arm.current) arm.current.rotation.z = Math.sin(phase * Math.PI * 2) * 0.5;
  });
  return (
    <group>
      <mesh><coneGeometry args={[0.18, 0.5, 4]} /><Mat surface="wood" color="#3b2a1d" /></mesh>
      <group ref={arm} position={[0, -0.2, 0.1]}><Box size={[0.015, 0.4, 0.01]} position={[0, 0.2, 0]} color="#c0c6cf" metal={0.9} /></group>
      <mesh position={[0, 0.4, 0.05]}><sphereGeometry args={[0.07, 16, 12]} /><meshStandardMaterial ref={mat} color="#f2c230" emissive="#f2c230" emissiveIntensity={0.2} toneMapped={false} /></mesh>
    </group>
  );
}

function HeavyBag({ hits, onPunch }: { hits: number; onPunch: (p: Punch) => void }) {
  const ref = useRef<Group>(null);
  const swing = useRef({ hits: 0, energy: 0 });
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    if (hits !== swing.current.hits) swing.current = { hits, energy: 0.22 };
    swing.current.energy = Math.max(0, swing.current.energy - delta * 0.3);
    ref.current.rotation.x = Math.sin(clock.elapsedTime * 7) * swing.current.energy;
  });
  return (
    <group ref={ref} position={[0, 3.6, 0.9]}>
      <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.01, 0.01, 0.8, 6]} /><meshStandardMaterial color="#888" metalness={0.9} /></mesh>
      <mesh position={[0, -1.55, 0]}><cylinderGeometry args={[0.36, 0.36, 1.5, 32]} /><Mat surface="leather" color="#7a1f1f" /></mesh>
      <mesh position={[0, -0.8, 0]}><cylinderGeometry args={[0.37, 0.37, 0.06, 32]} /><Mat surface="leather" color="#1a1a1a" /></mesh>
      <mesh position={[0, -2.3, 0]}><cylinderGeometry args={[0.37, 0.37, 0.06, 32]} /><Mat surface="leather" color="#1a1a1a" /></mesh>
      {(Object.keys(PAD) as unknown as Punch[]).map((k) => {
        const pad = PAD[Number(k) as Punch];
        return (
          <Interactive key={k} id={`pad-${k}`} position={[pad.x, pad.y, 0.36]} onSelect={() => onPunch(Number(k) as Punch)} sound={null}>
            <Box size={[0.3, 0.42, 0.04]} position={[0, 0, 0]} color={pad.color} surface="leather" radius={0.04} />
            <Label text={pad.icon} position={[0, 0, 0.025]} size={0.07} color="#fff" />
          </Interactive>
        );
      })}
    </group>
  );
}

function Scene({ solved, hits, onPunch, step }: { solved: boolean; hits: number; onPunch: (p: Punch) => void; step: number }) {
  return (
    <>
      <RoomLights color="#ffe9d6" />
      <RoomShell palette={palette} />
      <Dressing theme="gym" skip={['East.sideL', 'South.sideR', 'North.sideL', 'North.highL', 'North.highR']} />
      <ExitDoor solved={solved} color="#2a2a2a" frame="#f2c230" />
      <OnWall dir="North">
        <mesh position={[0, 3.25, 0.15]}><sphereGeometry args={[0.18, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} side={2} /></mesh>
        <TeamPoster position={[-2.4, 2.2, 0.02]} team="Fight Night" number="★" color="#5a1e1e" accent="#f2c230" />
        <Pennant position={[2.3, 2.6, 0.02]} text="CHAMP" color="#f2c230" fg="#1a1a1a" width={1.2} />
      </OnWall>
      <OnWall dir="East">
        <Interactive id="bag" position={[0, 0, 0]}><HeavyBag hits={hits} onPunch={onPunch} /></Interactive>
        <group position={[1.8, 1.9, 0.15]}><Interactive id="metronome"><Metronome /></Interactive></group>
        <Label text={'Combo ' + '●'.repeat(step) + '○'.repeat(COMBO.length - step)} position={[-1.9, 2.4, 0.03]} size={0.12} color="#f2c230" />
        <BoxingGlove position={[-2.4, 1.0, 0.2]} rotation={[0, 0.4, 0]} />
        <BoxingGlove position={[-2.1, 1.0, 0.2]} rotation={[0, -0.3, 0]} color="#2d63c8" />
      </OnWall>
      <OnWall dir="South">
        <Interactive id="whiteboard" position={[0, 2.0, 0.04]}>
          <Framed position={[0, 0, 0]} width={3} height={1.4} color="#b9bfc7"><Sign lines={['COMBO OF THE DAY', '1-1-2  /  3-2  /  4-3-2', 'on the beat!']} position={[0, 0, 0]} width={3} height={1.4} bg="#f7f8f6" fg="#1a2533" font="'Marker Felt', 'Comic Sans MS', Arial" /></Framed>
        </Interactive>
        <Towel position={[2.4, 0, 0.5]} color="#f2c230" />
        <WaterBottle position={[2.1, 0, 0.6]} color="#c8433b" />
      </OnWall>
      <OnWall dir="West">
        {[0.7, 1.1, 1.5].map((y) => <Box key={y} size={[6, 0.05, 0.05]} position={[0, y, 1.6]} color={y === 1.1 ? '#f3f3f3' : '#c8433b'} surface="rubber" />)}
        {[-3, 3].map((x) => <Box key={x} size={[0.15, 1.8, 0.15]} position={[x, 0.9, 1.6]} color="#2d63c8" surface="plastic" radius={0.03} />)}
        <Box size={[6.2, 0.3, 2]} position={[0, 0.15, 0.9]} color="#2d63c8" surface="fabric" />
        <Interactive id="poster" position={[0, 2.5, 0.03]}>
          <Framed position={[0, 0, 0]} width={2.8} height={1.1}><Sign lines={['BOXING NUMBERS', '1 JAB   2 CROSS', '3 HOOK   4 UPPERCUT']} position={[0, 0, 0]} width={2.8} height={1.1} bg="#f2c230" fg="#1a1a1a" /></Framed>
        </Interactive>
      </OnWall>
    </>
  );
}

export default function BoxingRing() {
  const puzzle = usePuzzle(15, { par: [120, 300], coachIntro: 'Throw my combo of the day on the bag. And stay on the beat: watch the metronome light!' });
  const [step, setStep] = useState(0);
  const [hits, setHits] = useState(0);
  useEffect(() => { beatClock.start = now(); }, []);

  function punch(p: Punch) {
    setHits((n) => n + 1);
    sfx('leather', 0.8 + p * 0.1);
    const t = now() - beatClock.start;
    const off = Math.min(t % BEAT, BEAT - (t % BEAT));
    if (off > WINDOW) {
      setStep(0);
      puzzle.fail(`${PUNCH_NAME[p]}… off the beat! Punch when the light flashes. Start the combo again.`);
      return;
    }
    if (COMBO[step] !== p) {
      setStep(0);
      puzzle.fail(`${PUNCH_NAME[p]}? Wrong punch at #${step + 1}. Start the combo again.`);
      return;
    }
    if (step + 1 === COMBO.length) { setStep(COMBO.length); sfx('ding'); puzzle.solve(); }
    else { setStep(step + 1); puzzle.say(`${PUNCH_NAME[p]}! ${step + 1} of ${COMBO.length}.`, null); }
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={[...objects.map((o) => (o.id === 'bag' ? { ...o, text: 'Hit the pads on the bag in the combo order, each one on the beat of the metronome (when its light flashes).' } : o)), { id: 'metronome', wallId: 'east', label: 'Metronome', title: 'Metronome', text: 'Tick… tick… The light flashes on every beat.' }]}
      objective={objective}
      hints={[hints[0], hints[1], `${hints[2]} Punch right when the metronome light flashes.`]}
      par={[120, 300]}
      successText="Jab, jab, cross, hook, cross, uppercut, hook, cross, all on the beat. DING DING! The bell rings and the exit opens."
      hud={`🥊 Combo ${step} / ${COMBO.length}`}
      scene={<Scene solved={puzzle.solved} hits={hits} onPunch={punch} step={step} />}
      widgets={{
        bag: () => (
          <div className={ui.row}>
            {BUTTON_ORDER.map((p) => <button key={p} type="button" className={`${ui.tile} ${ui.big}`} style={{ minWidth: 110, fontSize: 16 }} onClick={() => punch(p)}>{PUNCH_NAME[p]}</button>)}
          </div>
        ),
      }}
    />
  );
}

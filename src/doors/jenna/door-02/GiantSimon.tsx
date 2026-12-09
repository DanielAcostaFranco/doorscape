'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { EXIT_CODE, hints, objective, objects, pads, SEQUENCE_LENGTH, walls } from '@/doors/jenna/door-02/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { useGameContext } from '@/game/rooms/daniel-theme/engine/game';
import { GlowPaint, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, OnWall, PanelMesh, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, Plant, Rug, Shelf, TeamPoster, TV } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { ControlledDials, SimonPads, useSimon, type SimonState } from '@/game/rooms/daniel-theme/widgets';

const palette: Palette = { wall: '#3a3358', line: '#4a4270', band: '#1e1a33', stripe: '#e04fd0', floor: '#5a4a6a', ceiling: '#2a2640', pattern: 'panels', floorSurface: 'carpet', bandSurface: 'fabric' };
const SYMBOL = { star: '★', circle: '●', triangle: '▲', square: '■' } as const;

const drawAttract: Draw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a0b3a'); g.addColorStop(1, '#3a0b2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffd34d'; ctx.font = `bold ${h * 0.2}px Arial`; ctx.textAlign = 'center'; ctx.fillText('SIMON SAYS', w / 2, h * 0.42, w * 0.92);
  ctx.fillStyle = '#ff6ad5'; ctx.font = `bold ${h * 0.11}px Arial`; ctx.fillText('PRESS START', w / 2, h * 0.7, w * 0.92);
};

const drawExitCode: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#0b0a14'; ctx.fillRect(0, 0, w, h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6ad5'; ctx.font = `bold ${h * 0.15}px Arial`; ctx.fillText('EXIT CODE', w / 2, h * 0.23, w * 0.92);
  ctx.fillStyle = '#ffd34d'; ctx.font = `bold ${h * 0.4}px monospace`; ctx.fillText(EXIT_CODE, w / 2, h * 0.65, w * 0.92);
  ctx.fillStyle = '#ffffff'; ctx.font = `bold ${h * 0.1}px Arial`; ctx.fillText('ENTER AT THE NORTH DOOR', w / 2, h * 0.88, w * 0.92);
};

function Pad({ index, lit, onPress, disabled }: { index: number; lit: boolean; onPress: () => void; disabled: boolean }) {
  const cap = useRef<Group>(null);
  const pad = pads[index];
  useFrame((_, delta) => {
    if (!cap.current) return;
    const target = lit ? 0.045 : 0.09;
    cap.current.position.z += (target - cap.current.position.z) * Math.min(delta * 20, 1);
  });
  return (
    <Interactive id={`pad-${index}`} onSelect={onPress} sound={null} disabled={disabled}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.55, 0.12, 48]} /><meshStandardMaterial color="#14121f" metalness={0.5} roughness={0.4} /></mesh>
      <group ref={cap} position={[0, 0, 0.09]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.44, 0.44, 0.08, 48]} />
          <meshStandardMaterial color={pad.color} emissive={pad.color} emissiveIntensity={lit ? 3.5 : 0.35} roughness={0.25} toneMapped={!lit} />
        </mesh>
        <Label text={SYMBOL[pad.shape]} position={[0, 0, 0.045]} size={0.45} color="#ffffff" />
      </group>
      {lit && <pointLight position={[0, 0, 0.8]} intensity={8} distance={4} color={pad.color} />}
    </Interactive>
  );
}

function LightSwitch() {
  const game = useGameContext();
  const on = game?.lightsOn !== false;
  return (
    <Interactive id="switch" onSelect={() => game?.toggleLights()} sound={null}>
      <Box size={[0.16, 0.26, 0.03]} position={[0, 0, 0]} color="#f2f2ee" radius={0.01} />
      <Box size={[0.05, 0.1, 0.04]} position={[0, 0, 0.03]} rotation={[on ? -0.3 : 0.3, 0, 0]} color="#d9d9d4" radius={0.01} />
      <mesh position={[0, 0.17, 0.02]}><circleGeometry args={[0.02, 16]} /><meshBasicMaterial color={on ? '#3ad27a' : '#9dff7a'} toneMapped={false} /></mesh>
    </Interactive>
  );
}

function Scene({ solved, simon, simonComplete, locked }: { solved: boolean; simon: SimonState; simonComplete: boolean; locked: boolean }) {
  return (
    <>
      <RoomLights color="#f3e9ff" />
      <RoomShell palette={palette} />
      <Dressing theme="arcade" boardGames cabinetDoorsOutward skip={['South.sideR', 'North.sideR', 'East.sideL', 'East.sideR', 'West.sideL', 'West.sideR', 'North.highL', 'South.highR']} />
      <ExitDoor solved={solved} color="#4b4f6b" frame="#e04fd0" />
      <OnWall dir="North">
        <Sign lines={['EXIT CODE']} position={[1.15, 1.8, 0.03]} width={0.7} height={0.2} bg="#0b0a14" fg="#ffd34d" basic />
        <Interactive id="exit-code" position={[1.15, 1.35, 0.08]} disabled={solved}>
          <group scale={1.5}><PanelMesh screen={solved ? '#3ad27a' : simonComplete ? '#ffd34d' : '#c8433b'} /></group>
        </Interactive>
        <TeamPoster position={[-2.5, 2.2, 0.02]} team="Arcade Legends" number="4" color="#3a0b2a" accent="#ff6ad5" width={0.9} />
        <Plant position={[2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="East">
        <Box size={[3.4, 3.0, 0.12]} position={[0, 1.95, 0.06]} color="#0b0a14" metal={0.4} radius={0.06} />
        <group position={[0, 1.95, 0.14]}>
          {pads.map((pad, i) => (
            <group key={pad.shape} position={[i % 2 === 0 ? -0.75 : 0.75, i < 2 ? 0.7 : -0.7, 0]}>
              <Pad index={i} lit={simon.lit === i} onPress={() => simon.press(i)} disabled={simonComplete || locked} />
            </group>
          ))}
          <Interactive id="simon" position={[0, 0, 0.05]} disabled={simonComplete || locked} onSelect={() => { if (simon.phase !== 'showing') simon.start(); }} sound="click">
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.22, 0.24, 0.12, 40]} /><meshStandardMaterial color="#f7f7f7" emissive="#ffffff" emissiveIntensity={simon.phase === 'idle' ? 0.6 : 0.05} /></mesh>
            <Label text={simonComplete ? 'DONE' : 'START'} position={[0, 0, 0.065]} size={0.09} color="#14121f" />
          </Interactive>
        </group>
        {simonComplete
          ? <Sign lines={[`EXIT CODE: ${EXIT_CODE}`, 'ENTER AT THE NORTH DOOR']} position={[0, 3.68, 0.03]} width={2.8} height={0.35} bg="#0b0a14" fg="#ffd34d" basic />
          : <GlowPaint text={'★ ● ▲ ■'} position={[0, 3.6, 0.02]} size={0.2} color="#ff6ad5" />}
      </OnWall>
      <OnWall dir="South">
        <Sign lines={['HIGH SCORE', 'SIMON  4', 'YOU  ?']} position={[-1.6, 2.5, 0.03]} width={1.8} height={1} bg="#0b0d16" fg="#ffd34d" font="Courier New" basic />
        <TV position={[0.9, 1.9, 0.05]} draw={simonComplete ? drawExitCode : drawAttract} width={1.4} />
        <Interactive id="tv" position={[0.9, 1.9, 0.09]}><mesh><planeGeometry args={[1.4, 0.84]} /><meshBasicMaterial transparent opacity={0} depthWrite={false} /></mesh></Interactive>
        <Interactive id="rules" position={[2.6, 2.2, 0.03]}><Sign lines={['HOUSE RULES', 'Watch.', 'Listen.', 'Repeat.']} position={[0, 0, 0]} width={1} height={1.1} /></Interactive>
      </OnWall>
      <OnWall dir="West">
        <Rug position={[0, 0, 1.4]} size={[3.2, 1.8]} color="#3a2a5a" border="#e04fd0" />
        {[[-1.5, '#e04fd0'], [0, '#4fc4e0'], [1.5, '#f0c03c']].map(([x, color]) => (
          <mesh key={x as number} position={[x as number, 0.2, 0.75]} scale={[1, 0.5, 0.9]}>
            <sphereGeometry args={[0.42, 32, 20]} />
            <meshStandardMaterial color={color as string} roughness={0.95} />
          </mesh>
        ))}
        <Interactive id="games" position={[2.2, 0, 0]}>
          <Shelf position={[0, 1.6, 0]} width={1.6}><Books position={[-0.7, 0, -0.05]} count={14} seed={2} /></Shelf>
          <Shelf position={[0, 2.3, 0]} width={1.6}><Books position={[-0.7, 0, -0.05]} count={12} seed={5} /></Shelf>
        </Interactive>
        <group position={[-2.6, 1.4, 0.02]}><LightSwitch /></group>
        <GlowPaint text={'LIGHTS →'} position={[-3.25, 1.45, 0.02]} size={0.14} />
        <GlowPaint text={'↓'} position={[-2.6, 1.8, 0.02]} size={0.25} />
      </OnWall>
    </>
  );
}

export default function GiantSimon() {
  const puzzle = usePuzzle(2, { lightsOn: false, par: [60, 180], coachIntro: 'Who turned off the lights?! Find the switch: something on the west wall is glowing.' });
  const [simonComplete, setSimonComplete] = useState(false);
  const [digits, setDigits] = useState([0, 0, 0, 0]);
  const simon = useSimon({ pads, length: SEQUENCE_LENGTH, onWin: () => {
    setSimonComplete(true);
    puzzle.note('Simon exit code', `${EXIT_CODE} — enter this code at the north door.`);
    puzzle.say('Simon complete! The exit code is on the panel and TV.', 'success');
  }, onFail: () => puzzle.fail('Buzz! Wrong button. Press START to try a new sequence.') });

  function tryExitCode() {
    if (puzzle.solved || puzzle.locked) return;
    if (simonComplete && digits.join('') === EXIT_CODE) {
      puzzle.solve();
    } else {
      puzzle.fail('Incorrect exit code.');
    }
  }

  const codeClue = <p role="status">Simon complete! Exit code: <strong>{EXIT_CODE}</strong>. Enter it at the north door.</p>;
  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[60, 180]}
      dust="#ff9ae8"
      successText="You beat Simon and entered the exit code. The door is unlocked!"
      intercept={(id) => { if (id === 'switch') { puzzle.toggleLights(); return true; } return false; }}
      scene={<Scene solved={puzzle.solved} simon={simon} simonComplete={simonComplete} locked={puzzle.locked} />}
      widgets={{
        simon: () => simonComplete ? codeClue : <SimonPads simon={simon} pads={pads} />,
        tv: () => simonComplete ? codeClue : null,
        'exit-code': () => <ControlledDials values={digits} onChange={setDigits} onSubmit={tryExitCode} button="Unlock door" />,
      }}
    />
  );
}

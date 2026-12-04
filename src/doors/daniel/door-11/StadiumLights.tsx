'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { hints, objective, objects, press, START, walls } from '@/doors/daniel/door-11/room';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Fader, Interactive, Label, Lever } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, OnWall, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Bleachers, Pennant, TeamPoster } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#1b2a3f', line: '#22344f', band: '#0e1828', stripe: '#3ad27a', floor: '#2f8f57', ceiling: '#0d1520', pattern: 'blocks', floorSurface: 'grass', bandSurface: 'concrete' };
const POS = ['top left', 'top middle', 'top right', 'middle left', 'center', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];

function Rocker({ on, onFlip, powered }: { on: boolean; onFlip: () => void; powered: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.x += ((on ? -0.35 : 0.35) - ref.current.rotation.x) * Math.min(delta * 14, 1); });
  return (
    <Interactive id="rocker" onSelect={onFlip} sound={null}>
      <Box size={[0.24, 0.32, 0.05]} position={[0, 0, 0]} color="#1b1f26" radius={0.02} />
      <group ref={ref} position={[0, 0, 0.04]}>
        <Box size={[0.12, 0.2, 0.06]} position={[0, 0, 0]} color={on ? '#3ad27a' : '#c8433b'} emissive={powered ? (on ? '#1a7a3a' : '#5a1010') : '#000'} radius={0.02} />
      </group>
    </Interactive>
  );
}

function Scene({ solved, lights, flip, breaker, pullBreaker, dimmer, setDimmer }: { solved: boolean; lights: boolean[]; flip: (i: number) => void; breaker: boolean; pullBreaker: () => void; dimmer: number; setDimmer: (v: number) => void }) {
  const lit = lights.filter(Boolean).length;
  const power = breaker ? dimmer : 0;
  return (
    <>
      <RoomLights intensity={6 + lit * 2.5 * power} color="#f4f8ff" />
      <RoomShell palette={palette} />
      <Dressing theme="stadium" skip={['North.highL', 'North.highR', 'East.sideL', 'East.sideR', 'South.floorR', 'West.sideL', 'West.sideR', 'West.highR', 'West.floorR']} />
      <ExitDoor solved={solved} color="#22344f" frame="#3ad27a" />
      <OnWall dir="North">
        <Box size={[3.4, 0.6, 0.12]} position={[0, 3.35, 0.06]} color="#050608" radius={0.02} />
        <Sign lines={[solved ? 'GAME ON!' : power < 0.9 ? 'POWER LOW' : `LIGHTS ${lit}/9`]} position={[0, 3.35, 0.125]} width={3.2} height={0.45} bg="#050608" fg={solved ? '#3ad27a' : '#ffb84d'} font="Courier New" basic />
        <Pennant position={[-2.5, 2.5, 0.02]} text="HOME" color="#3ad27a" fg="#0e1828" width={1.2} />
        <Pennant position={[2.4, 2.5, 0.02]} text="AWAY" color="#c8433b" fg="#0e1828" width={1.2} />
      </OnWall>
      <OnWall dir="East">
        <Interactive id="floodlights" position={[0, 2.1, 0.1]}>
          <Box size={[3.1, 2.6, 0.1]} position={[0, 0, -0.06]} color="#0b0f16" metal={0.5} radius={0.04} />
          {lights.map((on, i) => (
            <group key={i} position={[(i % 3 - 1) * 0.95, (1 - Math.floor(i / 3)) * 0.8, 0]}>
              <Box size={[0.75, 0.6, 0.18]} position={[0, 0, 0]} color="#2a2f37" metal={0.7} rough={0.3} radius={0.03} />
              <mesh position={[0, 0, 0.095]}>
                <planeGeometry args={[0.62, 0.48]} />
                <meshStandardMaterial color={on && power > 0 ? '#fffbe6' : '#2b3038'} emissive="#fff4d0" emissiveIntensity={on ? 3.5 * power : 0} toneMapped={false} />
              </mesh>
              {on && power > 0.5 && <pointLight position={[0, 0, 0.6]} intensity={1.5 * power} distance={3} color="#fff4d0" />}
            </group>
          ))}
        </Interactive>
      </OnWall>
      <OnWall dir="South">
        <Interactive id="switchboard" position={[-0.6, 1.6, 0.06]}>
          <Box size={[1.6, 1.8, 0.1]} position={[0, 0, 0]} color="#3b4250" surface="brushed" metal={0.6} radius={0.03} />
          <Sign lines={['FAULTY WIRING', 'switches flip neighbours']} position={[0, -0.75, 0.055]} width={1.4} height={0.22} bg="#f2c230" fg="#111" />
        </Interactive>
        <group position={[-0.6, 1.7, 0.12]}>
          {lights.map((on, i) => (
            <group key={i} position={[(i % 3 - 1) * 0.42, (1 - Math.floor(i / 3)) * 0.42, 0]}>
              <Rocker on={on} onFlip={() => flip(i)} powered={breaker} />
            </group>
          ))}
        </group>
        <Interactive id="breaker" position={[1.4, 1.2, 0.06]}>
          <Box size={[0.6, 1.1, 0.18]} position={[0, 0.3, 0]} color="#7a828b" surface="metal" radius={0.03} />
          <Label text={'MAIN\nBREAKER'} position={[0, 0.72, 0.1]} size={0.06} color="#111" />
        </Interactive>
        <Lever pulled={breaker} onPull={pullBreaker} position={[1.4, 0.4, 0.2]} length={0.45} color="#c8433b" />
        <group position={[1.4, 1.35, 0.17]}>
          <Fader value={dimmer} onChange={setDimmer} position={[0, 0, 0]} length={0.45} steps={11} />
          <Label text={`DIMMER ${Math.round(dimmer * 100)}%`} position={[0, -0.12, 0.02]} size={0.05} color="#111" />
        </group>
      </OnWall>
      <OnWall dir="West">
        <Bleachers position={[0, 0, 0]} width={5.4} rows={4} color="#2d63c8" alt="#c8433b" />
        {Array.from({ length: 8 }, (_, i) => <Label key={i} text={`B${i + 1}`} position={[-2.8 + i * 0.8, 1.66, 0.52]} rotation={[-Math.PI / 2, 0, 0]} size={0.08} color="#fff" />)}
        <TeamPoster position={[2.6, 2.6, 0.02]} team="Stadium map" number="B" color="#0e1828" accent="#3ad27a" width={0.8} />
      </OnWall>
    </>
  );
}

export default function StadiumLights() {
  const puzzle = usePuzzle(11, { par: [150, 360], coachIntro: 'Kick-off is in five minutes and the floodlights are a mess. Power first, then the lights!' });
  const [lights, setLights] = useState(START);
  const [flips, setFlips] = useState(0);
  const [breaker, setBreaker] = useState(false);
  const [dimmer, setDimmer] = useState(0.2);

  function flip(i: number) {
    if (!breaker) { sfx('click'); puzzle.coachSay('Nothing happens. The main breaker is off: pull the red lever down.', 3500); return; }
    const next = press(lights, i);
    setLights(next);
    setFlips((n) => n + 1);
    sfx('switch');
    if (next.every(Boolean)) {
      if (dimmer < 0.9) puzzle.coachSay('All nine are on… but they are barely glowing. Push the dimmer all the way up!');
      else puzzle.solve();
    }
  }

  function setDim(v: number) {
    setDimmer(v);
    if (v >= 0.9 && breaker && lights.every(Boolean)) puzzle.solve();
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={[...objects, { id: 'breaker', wallId: 'south', label: 'Main breaker', title: 'Main breaker', text: 'Drag the red lever DOWN to power the board. The dimmer above it slides left and right.' }]}
      objective={objective}
      hints={[hints[0], 'Power first: drag the red breaker lever down, then slide the dimmer to 100%.', hints[2]]}
      par={[150, 360]}
      dust="#cfe4ff"
      successText={`All nine floodlights blaze at full power. Kick-off! (${flips} flips)`}
      scene={<Scene solved={puzzle.solved} lights={lights} flip={flip} breaker={breaker} pullBreaker={() => { setBreaker(true); sfx('thud'); puzzle.coachSay('Power on! Now the dimmer and the switches.'); }} dimmer={dimmer} setDimmer={setDim} />}
      hud={`💡 ${lights.filter(Boolean).length} / 9 · ⚡ ${breaker ? Math.round(dimmer * 100) : 0}%`}
      widgets={{
        switchboard: () => (
          <>
            <div className={ui.grid} style={{ gridTemplateColumns: 'repeat(3, 64px)' }}>
              {lights.map((on, i) => <button key={i} type="button" className={`${ui.tile} ${ui.big}`} aria-pressed={on} onClick={() => flip(i)} aria-label={`Switch ${POS[i]}, light ${on ? 'on' : 'off'}`}>{on ? '☀' : '·'}</button>)}
            </div>
            <button type="button" className={ui.secondary} onClick={() => setLights(START)}>Reset switches</button>
          </>
        ),
        breaker: () => (
          <div className={ui.row}>
            <button type="button" className={ui.secondary} disabled={breaker} onClick={() => setBreaker(true)}>Pull the breaker</button>
            <label className={ui.slider} style={{ width: 160 }}>Dimmer {Math.round(dimmer * 100)}%<input type="range" min={0} max={1} step={0.1} value={dimmer} onChange={(e) => setDim(Number(e.target.value))} /></label>
          </div>
        ),
      }}
    />
  );
}

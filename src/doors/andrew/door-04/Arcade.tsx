'use client';

import { useFrame } from '@react-three/fiber';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { hints, objective, objects, TOKENS_NEEDED, VENDING_CODE, walls, type TokenSpot } from '@/doors/andrew/door-04/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive, Label, Openable, ScratchCard, useHold } from '@/game/rooms/daniel-theme/engine/interact';
import { holdMeter } from '@/game/rooms/daniel-theme/engine/store';
import { Box, Coin, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { AirHockey } from '@/game/rooms/daniel-theme/minigames';
import { Bench, Pennant, TeamPoster, TrashCan, VendingMachine } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#3a2e62', line: '#4a3b7a', band: '#1b1433', stripe: '#3cf0ff', floor: '#2a2440', ceiling: '#241c3c', pattern: 'blocks', floorSurface: 'carpet', bandSurface: 'tile' };

const ITEMS = Object.fromEntries((['top', 'bench', 'drawer', 'claw', 'vend', 'hockey'] as TokenSpot[]).map((s, i) => [`token-${s}`, { id: `token-${s}`, label: `Token ${i + 1}`, icon: '🪙', description: 'An arcade token.' }]));

const drawScreen = (title: string, color: string): Draw => (ctx, w, h) => {
  ctx.fillStyle = '#04120a'; ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = '#00000044'; ctx.fillRect(0, y, w, 2); }
  ctx.fillStyle = color; ctx.font = `bold ${h * 0.2}px Courier New`; ctx.textAlign = 'center';
  ctx.fillText(title, w / 2, h * 0.45, w * 0.92); ctx.font = `bold ${h * 0.12}px Courier New`; ctx.fillText('INSERT COIN', w / 2, h * 0.75, w * 0.92);
};
const SCREENS = [drawScreen('GALAXY', '#3cff7a'), drawScreen('DRIFT 3', '#ffd34d'), drawScreen('PONG+', '#ff6ad5')];

function Cabinet({ position, color, screen }: { position: Vec3; color: string; screen: number }) {
  return (
    <group position={position}>
      <Box size={[0.9, 1.9, 0.7]} position={[0, 0.95, 0]} color={color} surface="plastic" radius={0.03} />
      <Box size={[0.8, 0.12, 0.2]} position={[0, 1.95, 0.25]} color="#111" radius={0.02} />
      <Label text="ARCADE" position={[0, 1.95, 0.351]} size={0.08} color="#ffd34d" />
      <Picture draw={SCREENS[screen]} position={[0, 1.45, 0.351]} width={0.7} height={0.5} basic />
      <Box size={[0.9, 0.12, 0.35]} position={[0, 1.02, 0.45]} color="#111" radius={0.02} />
      <mesh position={[-0.2, 1.12, 0.5]}><cylinderGeometry args={[0.012, 0.012, 0.1, 8]} /><meshStandardMaterial color="#222" /></mesh>
      <mesh position={[-0.2, 1.18, 0.5]}><sphereGeometry args={[0.035, 16, 12]} /><meshStandardMaterial color="#e03c3c" /></mesh>
      {[0.1, 0.22].map((x, i) => <mesh key={x} position={[x, 1.09, 0.5]}><cylinderGeometry args={[0.03, 0.03, 0.03, 16]} /><meshStandardMaterial color={i ? '#3c8fe0' : '#f2c230'} emissive={i ? '#1a3a6a' : '#5a4100'} /></mesh>)}
    </group>
  );
}

function Claw({ won }: { won: boolean }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!ref.current) return;
    const m = holdMeter.get();
    const target = m ? 1.95 - m.value * 0.75 : 1.95;
    ref.current.position.y += (target - ref.current.position.y) * Math.min(delta * 10, 1);
  });
  return (
    <group ref={ref} position={[0, 1.95, 0]}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.01, 0.01, 0.5, 6]} /><meshStandardMaterial color="#ddd" metalness={0.9} /></mesh>
      <mesh><cylinderGeometry args={[0.06, 0.04, 0.06, 16]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} roughness={0.2} /></mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[Math.cos((i / 3) * Math.PI * 2) * 0.05, -0.07, Math.sin((i / 3) * Math.PI * 2) * 0.05]} rotation={[0, -(i / 3) * Math.PI * 2, won ? 0.1 : 0.45]}><boxGeometry args={[0.012, 0.12, 0.02]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} /></mesh>)}
    </group>
  );
}

function ClawMachine({ won }: { won: boolean }) {
  return (
    <group>
      <Box size={[1.2, 0.9, 1.0]} position={[0, 0.45, 0]} color="#ff4fd8" surface="plastic" radius={0.03} />
      <Box size={[1.2, 0.2, 1.0]} position={[0, 2.5, 0]} color="#ff4fd8" surface="plastic" radius={0.03} />
      <Label text="CLAW" position={[0, 2.5, 0.505]} size={0.14} color="#fff" />
      {[[-0.58, -0.48], [0.58, -0.48], [-0.58, 0.48], [0.58, 0.48]].map(([x, z]) => <Box key={`${x}${z}`} size={[0.04, 1.5, 0.04]} position={[x, 1.65, z]} color="#ddd" metal={0.8} />)}
      <mesh position={[0, 1.65, 0]} userData={{ noShadow: true }}><boxGeometry args={[1.15, 1.5, 0.95]} /><meshPhysicalMaterial color="#cfefff" transparent opacity={0.12} roughness={0.02} clearcoat={1} /></mesh>
      {[[-0.3, '#f0c03c'], [0.25, '#3cf0ff'], [0.35, '#8fe0a8'], [-0.15, '#ff9ae8']].map(([x, c], i) => (
        <mesh key={i} position={[x as number, 1.0, (i % 2 ? 0.2 : -0.15)]}><sphereGeometry args={[0.13, 20, 14]} /><meshStandardMaterial color={c as string} roughness={0.95} /></mesh>
      ))}
      {!won && <Coin position={[0, 1.0, 0.05]} />}
      <Claw won={won} />
      <Box size={[0.3, 0.12, 0.12]} position={[0.35, 0.95, 0.52]} color="#111" />
      <mesh position={[-0.3, 0.98, 0.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.05, 24]} /><meshStandardMaterial color="#c8433b" emissive="#5a1010" /></mesh>
    </group>
  );
}

function Token({ id, position, collect }: { id: string; position: Vec3; collect: (id: string) => void }) {
  return <Interactive id={`pick-${id}`} position={position} onSelect={() => collect(id)} sound={null}><Coin position={[0, 0, 0]} /></Interactive>;
}

interface SceneProps {
  solved: boolean; world: TokenSpot[]; collect: (s: string) => void; drawers: boolean[]; toggleDrawer: (i: number) => void;
  inserted: number; insert: (item: string) => boolean; clawWon: boolean; onScratched: () => void; scratched: boolean;
}

const drawRink: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#eaf3fb'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b8c9d8';
  for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) ctx.fillRect(x, y, 2, 2);
  ctx.strokeStyle = '#c8433b'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.18, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#2d63c8';
  [0, w].forEach((x) => { ctx.beginPath(); ctx.arc(x, h / 2, h * 0.22, 0, Math.PI * 2); ctx.stroke(); });
  ctx.fillStyle = '#1b1433';
  ctx.fillRect(0, h * 0.38, 8, h * 0.24); ctx.fillRect(w - 8, h * 0.38, 8, h * 0.24);
};

function Scene({ solved, world, collect, drawers, toggleDrawer, inserted, insert, clawWon, onScratched }: SceneProps) {
  const has = (s: TokenSpot) => world.includes(s);
  return (
    <>
      <RoomLights color="#f1e6ff" intensity={30} />
      <RoomShell palette={palette} />
      <Dressing theme="arcade" skip={['North.sideL', 'East.sideL', 'East.sideR', 'South.sideL', 'South.sideR', 'West.sideL', 'North.sideR', 'West.sideR', 'North.highL']} />
      <ExitDoor solved={solved} color="#2b2f45" frame="#3cf0ff" />
      <OnWall dir="North">
        <Interactive id="slot" position={[1.5, 1.2, 0.2]} onUse={insert}>
          <Box size={[0.6, 1.1, 0.4]} position={[0, 0, 0]} color="#3a2e12" surface="brushed" metal={0.7} radius={0.03} />
          <Sign lines={['INSERT', '6 TOKENS']} position={[0, 0.3, 0.205]} width={0.45} height={0.25} bg="#111" fg="#f2c230" basic />
          <Box size={[0.12, 0.03, 0.02]} position={[0, 0.05, 0.21]} color="#000" />
          {Array.from({ length: TOKENS_NEEDED }, (_, i) => <mesh key={i} position={[-0.2 + i * 0.08, -0.2, 0.205]}><circleGeometry args={[0.025, 16]} /><meshBasicMaterial color={i < inserted ? '#f2c230' : '#333'} toneMapped={false} /></mesh>)}
        </Interactive>
        <Interactive id="airhockey" position={[-2.3, 0, 0.8]}>
          <Table position={[0, 0, 0]} size={[1.4, 1.0]} color="#1b2a4a" surface="plastic" height={0.85} />
          <Box size={[1.46, 0.1, 1.06]} position={[0, 0.92, 0]} color="#2d63c8" surface="plastic" radius={0.03} />
          <Picture draw={drawRink} position={[0, 0.972, 0]} rotation={[-Math.PI / 2, 0, 0]} width={1.32} height={0.92} resolution={400} />
          <mesh position={[0.3, 0.985, 0.1]}><cylinderGeometry args={[0.045, 0.045, 0.02, 24]} /><meshStandardMaterial color="#c8433b" roughness={0.4} /></mesh>
          {[-0.5, 0.5].map((x) => (
            <group key={x} position={[x, 0.99, 0]}>
              <mesh><cylinderGeometry args={[0.06, 0.06, 0.03, 24]} /><meshStandardMaterial color={x < 0 ? '#2d63c8' : '#c8433b'} roughness={0.4} /></mesh>
              <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.025, 0.03, 0.08, 16]} /><meshStandardMaterial color={x < 0 ? '#2d63c8' : '#c8433b'} roughness={0.4} /></mesh>
            </group>
          ))}
        </Interactive>
        {has('hockey') && <Token id="hockey" position={[-2.3, 1.1, 0.8]} collect={collect} />}
        <Pennant position={[-2.3, 2.7, 0.02]} text="ARCADE" color="#ff4fd8" fg="#1b1433" width={1.3} />
      </OnWall>
      <OnWall dir="East">
        <Cabinet position={[-2.1, 0, 0.4]} color="#c8433b" screen={0} />
        <Interactive id="claw" position={[0, 0, 0.6]}><ClawMachine won={clawWon} /></Interactive>
        {has('claw') && <Token id="claw" position={[0.35, 1.1, 1.2]} collect={collect} />}
        <Cabinet position={[2.1, 0, 0.4]} color="#2d63c8" screen={2} />
      </OnWall>
      <OnWall dir="South">
        <Box size={[3, 0.95, 0.7]} position={[-1.2, 0.475, 0.4]} color="#2a2440" surface="wood" radius={0.02} />
        <Box size={[3.1, 0.06, 0.8]} position={[-1.2, 0.98, 0.4]} color="#ff4fd8" radius={0.02} />
        {[0, 1, 2].map((i) => (
          <Interactive key={i} id={`drawer-${i + 1}`} position={[-2.2 + i, 0.55, 0.75]} onSelect={() => toggleDrawer(i)} sound="wood">
            <Openable open={drawers[i]} kind="drawer" amount={0.4}>
              <Box size={[0.8, 0.3, 0.6]} position={[0, 0, -0.3]} color="#3a2e55" surface="wood" />
              <Box size={[0.14, 0.04, 0.04]} position={[0, 0, 0.02]} color="#c0c6cf" metal={0.9} radius={0.01} />
              {i === 0 && <Box size={[0.3, 0.02, 0.2]} position={[-0.1, 0.15, -0.3]} color="#ffd34d" />}
              {i === 1 && has('drawer') && <group position={[0, 0.2, -0.25]}><Token id="drawer" position={[0, 0, 0]} collect={collect} /></group>}
              {i === 2 && <Box size={[0.2, 0.05, 0.2]} position={[0.1, 0.17, -0.3]} color="#3cf0ff" />}
            </Openable>
          </Interactive>
        ))}
        <Box size={[1.02, 0.018, 0.64]} position={[-1.2, 1.019, 0.45]} color="#ffd34d" radius={0.01} />
        <ScratchCard position={[-1.2, 1.031, 0.45]} rotation={[-Math.PI / 2, 0, 0]} width={0.94} height={0.54} onReveal={onScratched}>
          <Sign lines={['VENDING CODE', VENDING_CODE]} position={[0, 0, 0]} width={0.94} height={0.54} bg="#fff7c2" fg="#9d1b2d" basic />
        </ScratchCard>
        <Interactive id="scratch" position={[-1.2, 1.34, 0.08]}>
          <Sign lines={['SCRATCH CARD', 'DRAG TO WIN A PRIZE ↓']} position={[0, 0, 0]} width={1.45} height={0.42} bg="#17132c" fg="#ffd34d" basic />
        </Interactive>
        <Interactive id="vending" position={[1.9, 0, 0.45]}>
          <VendingMachine position={[0, 0, 0]} items={['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3']} />
        </Interactive>
        {has('vend') && <Token id="vend" position={[1.78, 0.32, 0.95]} collect={collect} />}
      </OnWall>
      <OnWall dir="West">
        <Cabinet position={[-2.35, 0, 0.4]} color="#f0a030" screen={1} />
        <Box size={[0.9, 0.5, 0.7]} position={[-2.35, 2.15, 0.4]} color="#f0a030" surface="plastic" radius={0.03} />
        {has('top') && <Token id="top" position={[-2.35, 2.5, 0.45]} collect={collect} />}
        <Bench position={[0.6, 0, 1.2]} length={2.8} />
        {has('bench') && <Token id="bench" position={[0.9, 0.06, 1.25]} collect={collect} />}
        <Interactive id="scores" position={[0.9, 2.3, 0.03]}>
          <Sign lines={['HIGH SCORES', 'AAA  99999', 'DAN  12000', '???  00000']} position={[0, 0, 0]} width={1.8} height={1.1} bg="#0b0d16" fg="#3cf0ff" font="Courier New" basic />
        </Interactive>
        <TeamPoster position={[2.7, 2.2, 0.02]} team="Pixel Kings" number="8" color="#3a0b2a" accent="#3cf0ff" width={0.8} />
        <TrashCan position={[2.7, 0, 0.4]} />
      </OnWall>
    </>
  );
}

export default function Arcade() {
  const puzzle = usePuzzle(4, { items: ITEMS, par: [180, 420], coachIntro: 'Six tokens are hidden in here. Look up, look down, open things, and play!' });
  const [world, setWorld] = useState<TokenSpot[]>(['top', 'bench', 'drawer']);
  const [found, setFound] = useState(0);
  const [inserted, setInserted] = useState(0);
  const [drawers, setDrawers] = useState([false, false, false]);
  const [clawWon, setClawWon] = useState(false);
  const [hockeyWon, setHockeyWon] = useState(false);
  const [vended, setVended] = useState(false);
  const [scratched, setScratched] = useState(false);
  const [code, setCode] = useState('');

  const collect = (spot: string) => {
    setWorld((w) => w.filter((s) => s !== spot));
    setFound((n) => n + 1);
    puzzle.addItem(`token-${spot}`);
  };
  const insert = (item: string) => {
    if (!item.startsWith('token-')) return false;
    puzzle.removeItem(item);
    sfx('metal', 1.4);
    const next = inserted + 1;
    setInserted(next);
    if (next >= TOKENS_NEEDED) puzzle.solve();
    else puzzle.coachSay(`Clink! ${next} of ${TOKENS_NEEDED} tokens in.`, 2500);
    return true;
  };
  const toggleDrawer = (i: number) => setDrawers((d) => d.map((v, k) => (k === i ? !v : v)));
  const clawHold = useHold({
    label: 'Lower the claw',
    pingPong: true,
    ms: 1100,
    onRelease: (v) => {
      if (clawWon) return;
      if (v >= 0.7 && v <= 0.9) { setClawWon(true); setWorld((w) => [...w, 'claw']); puzzle.say('Got it! The token drops into the prize chute.', 'success'); }
      else puzzle.fail(v < 0.7 ? 'Too high: the claw grabs nothing but air.' : 'Too low: the claw bumps the token away.');
    },
  });
  const tokenObjects = world.map((spot) => ({ id: `pick-${spot}`, wallId: { top: 'west', bench: 'west', drawer: 'south', claw: 'east', vend: 'south', hockey: 'north' }[spot], label: 'token (pick up)', title: '', text: '' }));

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={[...objects, ...tokenObjects]}
      objective={objective}
      hints={hints}
      par={[180, 420]}
      dust="#9a7aff"
      successText="Six tokens, six clinks, and the turnstile spins. Game on!"
      hud={`🪙 Found ${found} / ${TOKENS_NEEDED} · Inserted ${inserted}`}
      intercept={(id) => {
        if (id.startsWith('drawer-')) { toggleDrawer(Number(id.split('-')[1]) - 1); return true; }
        if (id.startsWith('pick-')) { collect(id.slice(5)); return true; }
        if (id === 'slot' && puzzle.inHand) { insert(puzzle.inHand); return true; }
        return false;
      }}
      scene={<Scene solved={puzzle.solved} world={world} collect={collect} drawers={drawers} toggleDrawer={toggleDrawer} inserted={inserted} insert={insert} clawWon={clawWon} onScratched={() => { setScratched(true); sfx('ding'); puzzle.note('Scratch card', `It says VENDING ${VENDING_CODE}.`); }} scratched={scratched} />}
      widgets={{
        claw: () => (clawWon
          ? null
          : <>
              <p>Hold the button to lower the claw. Release when the meter is in the green zone to grab the token.</p>
              <button type="button" className={ui.primary} {...clawHold} style={{ touchAction: 'none' }}>Hold to lower claw ▼</button>
            </>),
        airhockey: () => (hockeyWon
          ? null
          : <AirHockey target={3} onWin={() => { setHockeyWon(true); setWorld((w) => [...w, 'hockey']); puzzle.say('You win! A token pops out onto the table.', 'success'); }} />),
        vending: () => (vended
          ? null
          : (
            <>
              <p>Please enter a code to pick your item</p>
              <div className={ui.row}>
                {['A', 'B', 'C', '1', '2', '3'].map((k) => <button key={k} type="button" className={ui.tile} onClick={() => setCode((c) => (c + k).slice(-2))}>{k}</button>)}
              </div>
              <p className={ui.quiet}><b>{code || '--'}</b></p>
              <button type="button" className={ui.primary} onClick={() => {
                if (code === VENDING_CODE) { setVended(true); setWorld((w) => [...w, 'vend']); puzzle.say('Whirr… clunk! A token drops into the tray.', 'success'); }
                else { puzzle.fail(`${code || 'Nothing'}: just a bag of chips. Not useful.`); setCode(''); }
              }}>Vend</button>
            </>
          )),
        scratch: () => <p>{scratched ? `Vending code revealed: ${VENDING_CODE}. Enter it at the vending machine.` : 'Drag across the silver scratch card on the counter to reveal the vending code.'}</p>,
      }}
    />
  );
}

'use client';

import { QuadraticBezierLine } from '@react-three/drei';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useMemo, useState } from 'react';
import { cartridges, hints, objective, objects, solution, timeline, walls, type Cartridge } from '@/doors/brynlee/door-08/room';
import { drawShape, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import type { Item, Recipe } from '@/game/rooms/daniel-theme/engine/game';
import { Draggable, DropZone, Interactive, Label, Openable } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { Books, Plant, Rug, StickyNote, TV } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';

const palette: Palette = { wall: '#d9c7a3', line: '#c9b58e', band: '#4a3b6b', stripe: '#e05a3c', floor: '#6b5a48', ceiling: '#e8dcc4', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood', floorSurface: 'carpet' };
const SYMBOL = { circle: '●', triangle: '▲', star: '★', square: '■' } as const;

const ITEMS: Record<string, Item> = {
  controller: { id: 'controller', label: 'Controller', icon: '🎮', description: 'No batteries.' },
  batteries: { id: 'batteries', label: 'Batteries', icon: '🔋' },
  'controller-on': { id: 'controller-on', label: 'Powered controller', icon: '🕹️' },
  ...Object.fromEntries(cartridges.map((c) => [`cart-${c.id}`, { id: `cart-${c.id}`, label: c.title, icon: SYMBOL[c.shape], iconColor: c.color, description: `${SYMBOL[c.shape]} label` }])),
};
const RECIPES: Recipe[] = [{ a: 'controller', b: 'batteries', result: 'controller-on', message: 'Batteries in. The controller light blinks green!' }];

const drawPoster: Draw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#060a1e'); g.addColorStop(1, '#1a1040');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 120; i += 1) { ctx.fillStyle = `rgba(255,255,255,${Math.random()})`; ctx.fillRect(Math.random() * w, Math.random() * h * 0.5, 2, 2); }
  ctx.fillStyle = '#ffd34d'; ctx.font = `bold ${h * 0.12}px Arial`; ctx.textAlign = 'center'; ctx.fillText('STAR QUEST', w / 2, h * 0.17, w * 0.92);
  ctx.font = `${h * 0.05}px Arial`; ctx.fillStyle = '#c9d4ff'; ctx.fillText('THE STORY TIMELINE', w / 2, h * 0.27, w * 0.92);
  ctx.strokeStyle = '#c9d4ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.6); ctx.lineTo(w * 0.92, h * 0.6); ctx.stroke();
  timeline.forEach((t, i) => {
    const x = w * (0.17 + i * 0.22);
    ctx.fillStyle = '#fff'; drawShape(ctx, t.shape, x, h * 0.6, h * 0.07); ctx.fill();
    ctx.fillStyle = '#ffd34d'; ctx.font = `bold ${h * 0.06}px Arial`; ctx.fillText(String(t.year), x, h * 0.78);
  });
  ctx.fillStyle = '#ffffff55'; ctx.font = `${h * 0.035}px Arial`; ctx.fillText('Released 1987 · 1989 · 1991 · 1994 (not in story order!)', w / 2, h * 0.92, w * 0.92);
};

function cartridgeDrawing(c: Cartridge): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = c.color; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f7f3e8'; ctx.fillRect(w * 0.1, h * 0.08, w * 0.8, h * 0.62);
    ctx.fillStyle = c.color; drawShape(ctx, c.shape, w / 2, h * 0.3, w * 0.18); ctx.fill();
    ctx.font = `bold ${w * 0.11}px Arial`; ctx.textAlign = 'center'; ctx.fillText(c.title.toUpperCase(), w / 2, h * 0.62, w * 0.92);
  };
}

function CartridgeModel({ c }: { c: Cartridge }) {
  const draw = useMemo(() => cartridgeDrawing(c), [c]);
  return (
    <group>
      <Box size={[0.36, 0.42, 0.06]} position={[0, 0, 0]} color={c.color} surface="plastic" radius={0.01} />
      <Picture draw={draw} position={[0, 0, 0.031]} width={0.34} height={0.4} />
    </group>
  );
}

function CartPickup({ c, position, rotation, take }: { c: Cartridge; position: Vec3; rotation?: Vec3; take: (id: string) => void }) {
  return <Interactive id={`pick-${c.id}`} position={position} rotation={rotation} onSelect={() => take(c.id)} sound={null}><CartridgeModel c={c} /></Interactive>;
}

const screenOff: Draw = (ctx, w, h) => { ctx.fillStyle = '#0c0f10'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffffff10'; ctx.fillRect(w * 0.1, h * 0.1, w * 0.3, h * 0.15); };
const screenOn: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#0a2a4a'; ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = '#00000033'; ctx.fillRect(0, y, w, 2); }
  ctx.fillStyle = '#9fe0ff'; ctx.font = `bold ${h * 0.12}px Courier New`; ctx.textAlign = 'center';
  ctx.fillText('INSERT CARTRIDGES', w / 2, h * 0.45, w * 0.92); ctx.fillText('IN STORY ORDER', w / 2, h * 0.62, w * 0.92);
};

interface SceneProps {
  solved: boolean; world: string[]; take: (id: string) => void; plugged: boolean; plug: () => boolean; powered: boolean;
  drawerOpen: boolean; toggleDrawer: () => void; batteriesTaken: boolean; takeBatteries: () => void; posterPeeled: boolean; peel: () => void;
  rugMoved: boolean; moveRug: () => boolean; docked: string[]; applyToConsole: (item: string) => boolean;
}

function Scene(p: SceneProps) {
  const has = (id: string) => p.world.includes(id);
  const cart = (id: string) => cartridges.find((c) => c.id === id)!;
  return (
    <>
      <RoomLights color="#ffeccc" />
      <RoomShell palette={palette} />
      <Dressing theme="arcade" skip={['North.sideR', 'North.sideL', 'North.highR', 'South.sideL', 'South.sideR', 'West.sideR']} hideTrash={['dress-North-floorR', 'dress-East-floorL']} />
      <ExitDoor solved={p.solved} color="#4a3b6b" />
      <OnWall dir="North">
        <Interactive id="shelf" position={[2.3, 0, 0.25]}>
          <Box size={[1.2, 2.6, 0.45]} position={[0, 1.3, 0]} color="#5a3a22" surface="wood" radius={0.02} />
          {[0.6, 1.3, 2.0].map((y, i) => <Books key={y} position={[-0.5, y, 0.05]} count={10} seed={i + 3} />)}
        </Interactive>
        {has('orbit') && <CartPickup c={cart('orbit')} position={[2.3, 2.85, 0.25]} rotation={[-0.4, 0, 0.1]} take={p.take} />}
        <Plant position={[-2.5, 0, 0.4]} />
      </OnWall>
      <OnWall dir="South">
        <Box size={[2.4, 0.7, 0.8]} position={[0, 0.35, 0.45]} color="#3b2a1d" surface="wood" radius={0.02} />
        <Interactive id="drawer" position={[-0.6, 0.35, 0.86]} onSelect={p.toggleDrawer} sound="wood">
          <Openable open={p.drawerOpen} kind="drawer" amount={0.35}>
            <Box size={[0.9, 0.3, 0.6]} position={[0, 0, -0.3]} color="#4a3626" surface="wood" />
            <Box size={[0.2, 0.04, 0.04]} position={[0, 0, 0.02]} color="#c0c6cf" metal={0.9} radius={0.01} />
            {has('origins') && <CartPickup c={cart('origins')} position={[-0.2, 0.17, -0.3]} rotation={[-Math.PI / 2, 0, 0.3]} take={p.take} />}
            {!p.batteriesTaken && (
              <Interactive id="pick-batteries" position={[0.25, 0.18, -0.3]} onSelect={p.takeBatteries} sound={null}>
                {[0, 1].map((i) => <mesh key={i} position={[i * 0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.1, 16]} /><meshStandardMaterial color={i ? '#c8433b' : '#222'} metalness={0.4} /></mesh>)}
              </Interactive>
            )}
          </Openable>
        </Interactive>
        <Interactive id="tv" position={[-0.3, 1.2, 0.45]}>
          <Box size={[1.3, 0.95, 0.7]} position={[0, 0, 0]} color="#2b2b2b" surface="plastic" radius={0.06} />
          <TV position={[0, 0.02, 0.36]} draw={p.powered ? screenOn : screenOff} width={1.0} />
          <Box size={[0.08, 0.08, 0.06]} position={[0.7, -0.25, 0.1]} color={p.plugged ? '#f2c230' : '#111'} radius={0.01} />
        </Interactive>
        <DropZone id="tv-port" position={[0.42, 0.95, 0.6]} radius={0.25} size={[0.3, 0.3]} accepts={(id) => id === 'plug'} />
        <Interactive id="console" position={[0.85, 0.77, 0.55]} onUse={p.applyToConsole}>
          <Box size={[0.7, 0.14, 0.45]} position={[0, 0, 0]} color="#bdbdbd" surface="plastic" radius={0.03} />
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[-0.24 + i * 0.16, 0.09, -0.05]}>
              <Box size={[0.13, 0.03, 0.06]} position={[0, 0, 0]} color={p.powered ? '#3ad27a' : '#222'} emissive={p.powered ? '#1a6a3a' : '#000'} />
              {p.docked[i] && <group position={[0, 0.12, 0]} scale={0.5}><CartridgeModel c={cart(p.docked[i])} /></group>}
            </group>
          ))}
          <mesh position={[0.3, 0.02, 0.23]}><circleGeometry args={[0.015, 12]} /><meshBasicMaterial color={p.powered ? '#3ad27a' : '#5a1010'} toneMapped={false} /></mesh>
        </Interactive>
        <Interactive id="sticker" position={[0.85, 0.77, 0.781]}><Label text="STORY ORDER!" position={[0, 0, 0]} size={0.035} color="#c8433b" /></Interactive>
        {p.plugged
          ? <QuadraticBezierLine start={[0.85, 0.77, 0.55]} end={[0.42, 0.95, 0.6]} mid={[0.9, 0.5, 0.9]} color="#222" lineWidth={4} />
          : (
            <>
              <QuadraticBezierLine start={[0.85, 0.77, 0.55]} end={[1.45, 0.05, 1.1]} mid={[1.3, 0.2, 0.7]} color="#222" lineWidth={4} />
              <Draggable id="plug" position={[1.45, 0.08, 1.1]} onDrop={() => p.plug()} sound="plastic">
                <Box size={[0.05, 0.05, 0.12]} position={[0, 0, 0]} color="#f2c230" radius={0.01} />
              </Draggable>
            </>
          )}
      </OnWall>
      <OnWall dir="East">
        <Interactive id="poster" position={[0, 2.4, 0.03]}>
          <Picture draw={drawPoster} position={[0, 0, 0.01]} width={3} height={1.8} />
        </Interactive>
        <Openable open={p.posterPeeled} kind="lid" position={[1.5, 1.5, 0.045]} amount={-1.2}>
          <Interactive id="corner" position={[-0.2, 0.2, 0]} onSelect={p.peel} sound="paper">
            <mesh position={[0, 0, 0]}><planeGeometry args={[0.4, 0.4]} /><meshStandardMaterial color="#1a1040" side={2} /></mesh>
          </Interactive>
        </Openable>
        {p.posterPeeled && has('quest') && <CartPickup c={cart('quest')} position={[1.25, 1.65, 0.04]} take={p.take} />}
      </OnWall>
      <OnWall dir="West">
        <Framed position={[0, 2.4, 0.03]} width={1.6} height={0.7}><Picture draw={drawPoster} position={[0, 0, 0]} width={1.6} height={0.7} /></Framed>
        <Interactive id="release-note" position={[1.0, 2.0, 0.05]} sound="paper"><StickyNote position={[0, 0, 0]} text={'release\n≠ story'} /></Interactive>
        {has('rising') && <CartPickup c={cart('rising')} position={[-0.4, 0.04, 1.3]} rotation={[-Math.PI / 2, 0, 0.6]} take={p.take} />}
        {p.rugMoved
          ? <Rug position={[-1.9, 0, 1.6]} size={[1.6, 1.1]} color="#4a3b6b" border="#e05a3c" />
          : (
            <>
              <Draggable id="rug" position={[-0.4, 0.02, 1.3]} onDrop={() => p.moveRug()} sound="leather"><Rug position={[0, 0, 0]} size={[1.6, 1.1]} color="#4a3b6b" border="#e05a3c" /><mesh position={[0, 0.05, 0]} scale={[1, 0.25, 0.7]}><sphereGeometry args={[0.2, 12, 8]} /><Mat surface="carpet" color="#4a3b6b" /></mesh></Draggable>
              <DropZone id="rug-aside" position={[-2.0, 0.3, 1.5]} radius={1.2} size={[1.5, 1]} rotation={[-Math.PI / 2, 0, 0]} accepts={(id) => id === 'rug'} />
            </>
          )}
        <mesh position={[2.2, 0.22, 0.7]} scale={[1, 0.5, 0.9]}><sphereGeometry args={[0.45, 32, 20]} /><Mat surface="leather" color="#e05a3c" /></mesh>
      </OnWall>
    </>
  );
}

export default function RetroConsole() {
  const puzzle = usePuzzle(8, { items: ITEMS, recipes: RECIPES, startItems: ['controller'], par: [240, 540], coachIntro: 'This old console still works… if you can get it running. Check every corner.' });
  const [world, setWorld] = useState<string[]>(cartridges.map((c) => c.id));
  const [plugged, setPlugged] = useState(false);
  const [powered, setPowered] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [batteriesTaken, setBatteriesTaken] = useState(false);
  const [posterPeeled, setPosterPeeled] = useState(false);
  const [rugMoved, setRugMoved] = useState(false);
  const [docked, setDocked] = useState<string[]>([]);

  const take = (id: string) => { setWorld((w) => w.filter((x) => x !== id)); puzzle.addItem(`cart-${id}`); };
  const applyToConsole = (item: string) => {
    if (item === 'controller') { puzzle.coachSay('The controller is dead. It needs batteries.'); return true; }
    if (item === 'controller-on') {
      if (!plugged) { puzzle.coachSay('It hums… but the TV shows nothing. Is the cable plugged in?'); return true; }
      setPowered(true); puzzle.removeItem('controller-on'); sfx('ding'); puzzle.coachSay('It’s alive! Now the cartridges, in story order.'); return true;
    }
    if (item.startsWith('cart-')) {
      if (!powered) { puzzle.coachSay('Power the console first.'); return true; }
      const id = item.slice(5);
      const next = [...docked, id];
      puzzle.removeItem(item);
      setDocked(next);
      sfx('plastic');
      if (next.length === 4) {
        if (next.every((d, i) => d === solution[i])) puzzle.solve();
        else {
          puzzle.fail('ERROR: SAVE FILE OUT OF ORDER. The console ejects the cartridges.');
          window.setTimeout(() => { next.forEach((d) => puzzle.addItem(`cart-${d}`)); setDocked([]); }, 600);
        }
      }
      return true;
    }
    return false;
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={[...objects, ...world.map((id) => ({ id: `pick-${id}`, wallId: { orbit: 'north', origins: 'south', quest: 'east', rising: 'west' }[id] ?? 'south', label: 'cartridge (pick up)', title: '', text: '' }))]}
      objective={objective}
      hints={hints}
      par={[240, 540]}
      successText="Rising Sun, Star Quest, Origins, Final Orbit. The saga boots in story order and the door unlocks."
      hud={`💾 ${cartridges.length - world.length} / 4 · ${plugged ? '🔌' : '⚪'} ${powered ? '⚡' : ''}`}
      intercept={(id) => {
        if (id.startsWith('pick-')) { if (id === 'pick-batteries') { setBatteriesTaken(true); puzzle.addItem('batteries'); } else take(id.slice(5)); return true; }
        if (id === 'drawer') { setDrawerOpen((o) => !o); return true; }
        if (id === 'rug') { setRugMoved(true); return true; }
        if (id === 'tv' && !plugged) { setPlugged(true); sfx('click'); return true; }
        if (id === 'console' && puzzle.inHand) { applyToConsole(puzzle.inHand); return true; }
        return false;
      }}
      notes={{ 'release-note': { text: 'release\n≠ story' } }}
      scene={(
        <Scene
          solved={puzzle.solved} world={world} take={take} plugged={plugged} plug={() => { setPlugged(true); puzzle.coachSay('Plugged in!'); return true; }} powered={powered}
          drawerOpen={drawerOpen} toggleDrawer={() => setDrawerOpen((o) => !o)} batteriesTaken={batteriesTaken} takeBatteries={() => { setBatteriesTaken(true); puzzle.addItem('batteries'); puzzle.coachSay('Batteries! Click the controller, then the batteries, to combine them.'); }}
          posterPeeled={posterPeeled} peel={() => { setPosterPeeled(true); puzzle.coachSay('Something was hidden behind the poster!'); }}
          rugMoved={rugMoved} moveRug={() => { setRugMoved(true); return true; }} docked={docked} applyToConsole={applyToConsole}
        />
      )}
    />
  );
}

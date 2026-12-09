'use client';

import { useMemo, useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { cellNames, differenceCells, hints, live, objective, objects, replay, walls, type Figure } from '@/doors/jenna/door-09/room';
import { drawShape, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Bench, Bleachers, Medal, SportsBag, StickyNote } from '@/game/rooms/daniel-theme/props';
import { Box, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#20262e', line: '#2a313b', band: '#111418', stripe: '#f2e030', floor: '#2f8f57', ceiling: '#2a313b', pattern: 'panels', floorSurface: 'grass', bandSurface: 'tile' };
const SCREEN_W = 2.7;
const SCREEN_H = 1.6;

/** Small details (shirt numbers, flag shape) are drawn tiny on purpose: use the magnifier. */
function screenDrawing(figures: Figure[], title: string, marks: number[], grid: boolean): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#2f8f57'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i += 1) { ctx.fillStyle = i % 2 ? '#2c8752' : '#33975c'; ctx.fillRect((w / 12) * i, 0, w / 12, h); }
    ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.12, 0, Math.PI * 2); ctx.stroke();
    if (grid) {
      ctx.strokeStyle = '#ffffff18';
      for (let i = 1; i < 3; i += 1) {
        ctx.beginPath(); ctx.moveTo((w * i) / 3, 0); ctx.lineTo((w * i) / 3, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, (h * i) / 3); ctx.lineTo(w, (h * i) / 3); ctx.stroke();
      }
    }
    figures.forEach((f) => {
      const x = f.x * w; const y = f.y * h;
      if (f.kind === 'player') {
        ctx.fillStyle = '#00000044'; ctx.beginPath(); ctx.ellipse(x + 4, y + h * 0.05, h * 0.045, h * 0.018, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = f.color ?? '#fff'; ctx.beginPath(); ctx.arc(x, y, h * 0.045, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = `bold ${h * 0.03}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(f.label ?? '', x, y + 1);
      } else if (f.kind === 'ball') {
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, h * 0.02, 0, Math.PI * 2); ctx.fill();
      } else if (f.kind === 'flag') {
        ctx.fillStyle = '#ddd'; ctx.fillRect(x - 2, y - h * 0.05, 3, h * 0.1);
        ctx.fillStyle = '#f2e030'; drawShape(ctx, f.shape ?? 'triangle', x + h * 0.025, y - h * 0.035, h * 0.018); ctx.fill();
      } else {
        ctx.fillStyle = '#f08a3c'; drawShape(ctx, 'triangle', x, y, h * 0.025); ctx.fill();
      }
    });
    marks.forEach((cell) => {
      ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(((cell % 3) + 0.5) * (w / 3), (Math.floor(cell / 3) + 0.5) * (h / 3), h * 0.14, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.fillStyle = '#000a'; ctx.fillRect(w - 150, 14, 136, 40);
    ctx.fillStyle = title === 'LIVE' ? '#ff4f4f' : '#4fc3ff'; ctx.font = 'bold 28px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(title, w - 82, 35);
  };
}

const drawLive = screenDrawing(live, 'LIVE', [], false);

function Scene({ solved, marks, mark, bagOpen, openBag, lensTaken, takeLens }: { solved: boolean; marks: number[]; mark: (cell: number) => void; bagOpen: boolean; openBag: () => void; lensTaken: boolean; takeLens: () => void }) {
  const drawReplay = useMemo(() => screenDrawing(replay, 'REPLAY', marks, true), [marks]);
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="stadium" cabinetDoorsOutward skip={['South.sideL', 'South.sideR', 'South.highL', 'South.highR', 'West.sideL', 'West.sideR', 'West.floorL', 'West.floorR', 'South.floorR']} />
      <ExitDoor solved={solved} color="#2a313b" frame="#f2e030" lock={<Box size={[0.18, 0.26, 0.02]} position={[0, 0, 0]} color="#e03030" emissive="#4a0000" radius={0.01} />} />
      <OnWall dir="South">
        <Box size={[SCREEN_W * 2 + 0.6, SCREEN_H + 0.3, 0.1]} position={[0, 2.1, 0.05]} color="#0b0d10" metal={0.5} radius={0.04} />
        <Picture draw={drawLive} position={[-SCREEN_W / 2 - 0.12, 2.1, 0.105]} width={SCREEN_W} height={SCREEN_H} basic resolution={420} />
        <Interactive id="replay" position={[SCREEN_W / 2 + 0.12, 2.1, 0.105]}>
          <Picture draw={drawReplay} position={[0, 0, 0]} width={SCREEN_W} height={SCREEN_H} basic resolution={420} />
        </Interactive>
        {Array.from({ length: 9 }, (_, cell) => (
          <mesh key={cell} position={[SCREEN_W / 2 + 0.12 - SCREEN_W / 2 + ((cell % 3) + 0.5) * (SCREEN_W / 3), 2.1 + SCREEN_H / 2 - (Math.floor(cell / 3) + 0.5) * (SCREEN_H / 3), 0.11]} onClick={(event) => { event.stopPropagation(); mark(cell); }} userData={{ noShadow: true }}>
            <planeGeometry args={[SCREEN_W / 3, SCREEN_H / 3]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
        <Sign lines={['VAR']} position={[0, 3.3, 0.06]} width={0.8} height={0.3} bg="#111" fg="#f2e030" basic />
        <Bench position={[0, 0, 1.0]} length={3} />
      </OnWall>
      <OnWall dir="East">
        <Box size={[2.6, 0.06, 0.45]} position={[0, 1.0, 0.22]} color="#3b2a1d" surface="wood" radius={0.01} />
        <Interactive id="rulebook" position={[-0.9, 1.08, 0.22]} sound="paper"><Box size={[0.35, 0.1, 0.26]} position={[0, 0, 0]} color="#14365c" surface="leather" radius={0.01} /></Interactive>
        <Interactive id="whistle" position={[-0.4, 1.06, 0.25]} onSelect={() => sfx('whistle')} sound={null}>
          <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.03, 0.09, 16]} /><meshStandardMaterial color="#c0c6cf" metalness={0.95} roughness={0.15} /></mesh>
        </Interactive>
        <Interactive id="cards" position={[0.1, 1.04, 0.25]}>
          <Box size={[0.08, 0.005, 0.12]} position={[0, 0, 0]} rotation={[0, 0.2, 0]} color="#f2e030" />
          <Box size={[0.08, 0.005, 0.12]} position={[0.03, 0.006, 0.02]} rotation={[0, -0.1, 0]} color="#e03030" />
        </Interactive>
        <Interactive id="kitbag" position={[0.8, 1.03, 0.25]} onSelect={openBag} sound="leather">
          <SportsBag position={[0, 0, 0]} color="#111" open={bagOpen} />
        </Interactive>
        {bagOpen && !lensTaken && (
          <Interactive id="pick-lens" position={[0.8, 1.42, 0.3]} onSelect={takeLens} sound={null}>
            <mesh rotation={[Math.PI / 2.4, 0, 0]}><torusGeometry args={[0.07, 0.012, 10, 32]} /><meshStandardMaterial color="#c9a227" metalness={0.9} roughness={0.2} /></mesh>
            <mesh rotation={[Math.PI / 2.4, 0, 0]}><circleGeometry args={[0.065, 32]} /><meshPhysicalMaterial color="#dff1ff" transmission={0.9} roughness={0} thickness={0.02} /></mesh>
            <mesh position={[0, -0.1, -0.03]} rotation={[0.3, 0, 0]}><cylinderGeometry args={[0.012, 0.014, 0.12, 10]} /><meshStandardMaterial color="#3b2a1d" /></mesh>
          </Interactive>
        )}
        <Sign lines={['FAIR PLAY']} position={[0, 2.6, 0.03]} width={2} height={0.5} bg="#f2e030" fg="#111" />
        {[-2.6, -1.9].map((x, i) => <Medal key={x} position={[x, 2.2, 0.05]} color={i ? '#c0c6cf' : '#d4af37'} ribbon="#111" />)}
      </OnWall>
      <OnWall dir="West">
        <Bleachers position={[0, 0, 0]} width={5.4} rows={4} color="#14365c" alt="#f2e030" />
        <Interactive id="proof-note" position={[2.6, 2.6, 0.05]} sound="paper"><StickyNote position={[0, 0, 0]} text={'5 mistakes\n= proof'} color="#ff9a9a" /></Interactive>
      </OnWall>
    </>
  );
}

export default function Referee() {
  const puzzle = usePuzzle(9, { par: [150, 360], coachIntro: 'That red card was a joke! The replay was edited. Prove it: find all five differences.' });
  const [marks, setMarks] = useState<number[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [lensTaken, setLensTaken] = useState(false);

  function mark(cell: number) {
    if (puzzle.solved || marks.includes(cell)) return;
    if (puzzle.selectedId !== 'replay') puzzle.select('replay');
    if (!differenceCells.includes(cell)) {
      puzzle.fail(`${cellNames[cell]}: that matches the live shot.`);
      return;
    }
    const next = [...marks, cell];
    setMarks(next);
    sfx('whistle');
    if (next.length === differenceCells.length) puzzle.solve();
    else puzzle.say(`Good eye! ${next.length} of ${differenceCells.length} found.`, null);
  }

  const takeLens = () => { setLensTaken(true); puzzle.unlockTool('lens'); puzzle.coachSay('A magnifier! Choose 🔍 on the left, then point at the screens to zoom in.'); };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[150, 360]}
      successText="Flag, shirt number, missing defender, ball and cone: the replay was fake. Call overturned!"
      hud={`🟥 Differences ${marks.length} / ${differenceCells.length}`}
      intercept={(id) => {
        if (id === 'kitbag') { setBagOpen((o) => !o); return true; }
        if (id === 'whistle') { sfx('whistle'); return true; }
        return false;
      }}
      notes={{ 'proof-note': { text: '5 mistakes\n= proof', color: '#ff9a9a' } }}
      scene={<Scene solved={puzzle.solved} marks={marks} mark={mark} bagOpen={bagOpen} openBag={() => setBagOpen((o) => !o)} lensTaken={lensTaken} takeLens={takeLens} />}
      widgets={{
        replay: () => (
          <div className={ui.grid} style={{ gridTemplateColumns: 'repeat(3, 1fr)', width: '100%' }}>
            {cellNames.map((name, cell) => (
              <button key={name} type="button" className={ui.tile} aria-pressed={marks.includes(cell)} onClick={() => mark(cell)}>{name}</button>
            ))}
          </div>
        ),
        kitbag: () => (lensTaken ? null : <button type="button" className={ui.primary} onClick={() => { setBagOpen(true); takeLens(); }}>Take the magnifier</button>),
      }}
    />
  );
}

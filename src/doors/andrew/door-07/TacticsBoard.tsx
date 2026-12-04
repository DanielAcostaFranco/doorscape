'use client';

import { useCursor } from '@react-three/drei';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useMemo, useRef, useState } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { hints, lineNames, objective, objects, PLAY, players, solution, spots, walls, type Line } from '@/doors/andrew/door-07/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Draggable, DropZone, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { JerseyModel } from '@/game/rooms/daniel-theme/jersey';
import { Ball, Box, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Calendar, Clipboard, Cone, Pennant, StickyNote, TeamPoster, WallClock } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#dfe6ee', line: '#cdd6e0', band: '#14365c', stripe: '#e0e04f', floor: '#4b5563', ceiling: '#eef2f6', pattern: 'blocks', floorSurface: 'concrete', bandSurface: 'tile' };
const BW = 4;
const BH = 2.1;
const toLocal = (u: number, v: number): [number, number] => [(u - 0.5) * BW, (0.5 - v) * BH];

const drawPitch: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#2f8f57'; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 10; i += 1) { ctx.fillStyle = i % 2 ? '#2c8752' : '#33975c'; ctx.fillRect((w / 10) * i, 0, w / 10, h); }
  ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.beginPath(); ctx.moveTo(w / 2, 20); ctx.lineTo(w / 2, h - 20); ctx.stroke();
  ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.15, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeRect(20, h * 0.3, w * 0.12, h * 0.4); ctx.strokeRect(w - 20 - w * 0.12, h * 0.3, w * 0.12, h * 0.4);
  ctx.font = `bold ${h * 0.05}px Arial`; ctx.fillStyle = '#ffffffaa'; ctx.textAlign = 'center';
  (['D', 'M', 'A'] as Line[]).forEach((l, i) => ctx.fillText(lineNames[l].toUpperCase(), w * [0.2, 0.5, 0.8][i], h * 0.1));
  ctx.setLineDash([10, 8]); ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 4;
  spots.forEach((s) => { ctx.beginPath(); ctx.arc(s.u * w, s.v * h, h * 0.065, 0, Math.PI * 2); ctx.stroke(); });
  ctx.setLineDash([]);
};

function JerseyRow() {
  const colors = ['#14365c', '#14365c', '#14365c', '#14365c', '#14365c', '#c8433b'];
  return (
    <group>
      <mesh position={[0, 0.56, -0.02]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 6.4, 12]} /><meshStandardMaterial color="#5a3a22" roughness={0.5} /></mesh>
      {[-3.1, 3.1].map((x) => <mesh key={x} position={[x, 0.56, -0.04]}><boxGeometry args={[0.05, 0.12, 0.08]} /><meshStandardMaterial color="#5a3a22" /></mesh>)}
      {players.map((n, i) => (
        <group key={n} position={[-2.5 + i, 0, 0]}>
          <JerseyModel color={colors[i]} name="" number={n} shape="circle" width={0.85} />
          {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.15, 0.27, 0.006]} rotation={[0, 0, sx * -0.42]}><boxGeometry args={[0.34, 0.022, 0.016]} /><meshStandardMaterial color="#c0c6cf" metalness={0.8} roughness={0.3} /></mesh>)}
          <mesh position={[0, 0.41, 0.006]}><cylinderGeometry args={[0.007, 0.007, 0.16, 8]} /><meshStandardMaterial color="#c0c6cf" metalness={0.8} roughness={0.3} /></mesh>
          <mesh position={[0, 0.55, -0.02]} rotation={[0, Math.PI / 2, -0.3]}><torusGeometry args={[0.035, 0.007, 8, 20, Math.PI * 1.5]} /><meshStandardMaterial color="#c0c6cf" metalness={0.8} roughness={0.3} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Magnet({ n }: { n: number }) {
  return (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.05, 32]} /><meshStandardMaterial color={n === 10 ? '#c8433b' : '#f7f7f7'} roughness={0.3} /></mesh>
      <Label text={String(n)} position={[0, 0, 0.027]} size={0.13} color={n === 10 ? '#fff' : '#14365c'} />
    </group>
  );
}

/* eslint-disable react-hooks/immutability -- the drawing canvas is painted into on purpose */
/** Freehand drawing on the board: records the path in board coordinates. */
function DrawPad({ active, onStroke }: { active: boolean; onStroke: (path: [number, number][]) => void }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && active, 'crosshair');
  const drawing = useRef<[number, number][] | null>(null);
  const { canvas, texture } = useMemo(() => {
    if (typeof document === 'undefined') return { canvas: null, texture: null };
    const c = document.createElement('canvas'); c.width = 800; c.height = 420;
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
    return { canvas: c, texture: t };
  }, []);
  const paint = (u: number, v: number, start: boolean) => {
    if (!canvas || !texture) return;
    const ctx = canvas.getContext('2d')!;
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    const x = u * canvas.width; const y = (1 - v) * canvas.height;
    if (start) { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.beginPath(); ctx.moveTo(x, y); } else { ctx.lineTo(x, y); ctx.stroke(); }
    texture.needsUpdate = true;
  };
  return (
    <mesh
      position={[0, 0, 0.06]}
      onPointerDown={(e) => { if (!active || !e.uv) return; e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); drawing.current = [[e.uv.x, 1 - e.uv.y]]; paint(e.uv.x, e.uv.y, true); sfx('scratch'); }}
      onPointerMove={(e) => { if (!drawing.current || !e.uv) return; e.stopPropagation(); drawing.current.push([e.uv.x, 1 - e.uv.y]); paint(e.uv.x, e.uv.y, false); }}
      onPointerUp={(e) => { if (!drawing.current) return; e.stopPropagation(); onStroke(drawing.current); drawing.current = null; }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      visible={active}
    >
      <planeGeometry args={[BW, BH]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* eslint-enable react-hooks/immutability */

function Scene({ solved, placed, place, stage, onStroke }: { solved: boolean; placed: Record<number, number | null>; place: (p: number, zone: string) => boolean; stage: 'lineup' | 'draw'; onStroke: (path: [number, number][]) => void }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="locker" skip={['East.sideR', 'South.sideL', 'South.sideR', 'North.highL', 'East.highL', 'South.highL', 'West.highL']} />
      <ExitDoor solved={solved} color="#14365c" />
      <OnWall dir="North">
        <Interactive id="play-note" position={[1.25, 1.55, 0.13]}><StickyNote position={[0, 0, 0]} text={'WINNING PLAY\n4 → 7 → 10'} size={0.26} /></Interactive>
        <WallClock position={[-2.4, 2.8, 0.05]} hour={2} minute={45} />
        <Cone position={[2.3, 0, 0.5]} /><Cone position={[2.7, 0, 0.8]} color="#e0e04f" />
      </OnWall>
      <OnWall dir="South">
        <Box size={[BW + 0.2, BH + 0.2, 0.06]} position={[0, 1.95, 0.03]} color="#9aa2ab" metal={0.6} radius={0.03} />
        <Interactive id="board" position={[0, 1.95, 0.07]}><Picture draw={drawPitch} position={[0, 0, 0]} width={BW} height={BH} resolution={200} /></Interactive>
        <Box size={[BW, 0.08, 0.2]} position={[0, 0.72, 0.12]} color="#7a828b" metal={0.6} radius={0.02} />
        <group position={[0, 1.95, 0.07]}>
          {spots.map((s, i) => { const [x, y] = toLocal(s.u, s.v); return <DropZone key={i} id={`spot-${i}`} position={[x, y, 0.04]} radius={0.22} size={[0.3, 0.3]} accepts={() => !Object.values(placed).includes(i)} />; })}
          {players.map((p, i) => {
            const spot = placed[p];
            const [x, y] = spot === null ? [-1.25 + i * 0.5, -1.15] : toLocal(spots[spot].u, spots[spot].v);
            return <Draggable key={p} id={`magnet-${p}`} position={[x, y, 0.05]} onDrop={(zone) => place(p, zone)} sound="metal" disabled={stage === 'draw'}><Magnet n={p} /></Draggable>;
          })}
          <DropZone id="tray" position={[0, -1.15, 0.05]} radius={0.5} visible={false} />
          <DrawPad active={stage === 'draw' && !solved} onStroke={onStroke} />
        </group>
      </OnWall>
      <OnWall dir="West">
        <Table position={[0, 0, 0.6]} size={[1.8, 0.8]} />
        <Interactive id="clipboard" position={[-0.2, 0.87, 0.6]}>
          <group rotation={[-Math.PI / 2, 0, 0.2]}><Clipboard position={[0, 0, 0]} lines={['#10 is always', 'our striker.', '(turn over →)']} title="LINEUP RULES" /></group>
        </Interactive>
        <mesh position={[0.5, 0.92, 0.6]}><cylinderGeometry args={[0.07, 0.06, 0.16, 24]} /><Mat surface="plastic" color="#c8433b" /></mesh>
        <mesh position={[0.25, 0.85, 0.45]} rotation={[0, 0.5, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.025, 0.08, 12]} /><meshStandardMaterial color="#c0c6cf" metalness={0.9} /></mesh>
        <TeamPoster position={[-1.9, 2.3, 0.02]} team="Formation 4-3-3" number="433" color="#14365c" accent="#e0e04f" width={0.9} />
        <Pennant position={[1.6, 2.6, 0.02]} text="TRAIN HARD" color="#e0e04f" fg="#14365c" width={1.3} />
        <Calendar position={[1.6, 1.75, 0.02]} month="APRIL" marks={[{ day: 4, color: '#c8433b' }, { day: 7, color: '#c8433b' }, { day: 10, color: '#c8433b', shape: 'x' }, { day: 18, color: '#2d63c8' }]} />
        <Ball position={[-2.4, 0.12, 0.6]} kind="soccer" color="#fff" radius={0.12} />
        <Ball position={[-2.1, 0.12, 0.9]} kind="soccer" color="#fff" radius={0.12} />
      </OnWall>
      <OnWall dir="East">
        <Interactive id="jerseys" position={[0, 2.1, 0.05]}><JerseyRow /></Interactive>
        <group position={[2.6, 0, 0.4]}>
          <Box size={[0.4, 0.9, 0.4]} position={[0, 0.45, 0]} color="#e8ebef" surface="plastic" radius={0.03} />
          <mesh position={[0, 1.15, 0]}><cylinderGeometry args={[0.17, 0.17, 0.5, 24]} /><meshPhysicalMaterial color="#9fd0ff" transmission={0.6} roughness={0.05} thickness={0.2} /></mesh>
        </group>
      </OnWall>
    </>
  );
}

export default function TacticsBoard() {
  const puzzle = usePuzzle(7, { par: [150, 360], coachIntro: 'Set my lineup, then draw me the winning play. My rules are on the clipboard: both sides.' });
  const [placed, setPlaced] = useState<Record<number, number | null>>(() => Object.fromEntries(players.map((p) => [p, null])));
  const [stage, setStage] = useState<'lineup' | 'draw'>('lineup');

  function place(p: number, zone: string) {
    if (zone === 'tray') { setPlaced({ ...placed, [p]: null }); return true; }
    const spot = Number(zone.split('-')[1]);
    if (Object.entries(placed).some(([q, s]) => s === spot && Number(q) !== p)) return false;
    const next = { ...placed, [p]: spot };
    setPlaced(next);
    if (players.every((q) => next[q] !== null)) {
      if (players.every((q) => spots[next[q]!].line === solution[q])) { setStage('draw'); puzzle.say('Lineup locked in! Now draw the winning play on the board.', 'whistle'); puzzle.coachSay('Good. Now show me the play from the sticky note: one stroke, no lifting.'); }
      else puzzle.fail("The coach shakes his head. That's not the lineup from the clipboard.");
    }
    return true;
  }

  function onStroke(path: [number, number][]) {
    let from = 0;
    for (const p of PLAY) {
      const spot = spots[placed[p]!];
      const idx = path.findIndex((pt, i) => i >= from && Math.hypot((pt[0] - spot.u) * 2, pt[1] - spot.v) < 0.12);
      if (idx < 0) return puzzle.fail(`The play has to go through #${p}${p === PLAY[0] ? ' first' : ''}. One stroke: ${PLAY.join(' → ')}.`);
      from = idx;
    }
    puzzle.solve();
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[150, 360]}
      successText="2 and 4 at the back, 5, 7 and 8 in the middle, #10 up front, and the 4 → 7 → 10 play. The coach finally lets you out."
      scene={<Scene solved={puzzle.solved} placed={placed} place={place} stage={stage} onStroke={onStroke} />}
      examine={{
        clipboard: {
          model: (
            <group>
              <Clipboard position={[0, 0, 0.01]} lines={['#10 is always', 'our striker.']} title="LINEUP RULES" />
              <group rotation={[0, Math.PI, 0]}><Clipboard position={[0, 0, 0.01]} lines={['Defenders wear', 'the TWO lowest', 'numbers.']} title="(back)" /></group>
            </group>
          ),
          text: 'Turn it over to read the back.',
          secret: 'Scribbled in the corner: "Everyone else runs the midfield."',
        },
      }}
      notes={{ 'play-note': { headline: 'WINNING PLAY', text: '4 → 7 → 10', signature: '— Coach' } }}
      widgets={{
        board: () => (stage === 'lineup' ? (
          <div className={ui.grid}>
            {players.map((p) => (
              <div key={p} className={ui.row}>
                <b style={{ width: 36 }}>#{p}</b>
                {(['D', 'M', 'A'] as Line[]).map((line) => {
                  const free = spots.findIndex((s, i) => s.line === line && !Object.values(placed).includes(i));
                  const here = placed[p] !== null && spots[placed[p]!].line === line;
                  return <button key={line} type="button" className={ui.tile} aria-pressed={here} disabled={!here && free < 0} onClick={() => place(p, here ? 'tray' : `spot-${free}`)}>{lineNames[line]}</button>;
                })}
              </div>
            ))}
          </div>
        ) : (
          <button type="button" className={ui.primary} onClick={() => onStroke(PLAY.map((p) => [spots[placed[p]!].u, spots[placed[p]!].v]))}>Draw the play {PLAY.join(' → ')} (keyboard)</button>
        )),
      }}
    />
  );
}

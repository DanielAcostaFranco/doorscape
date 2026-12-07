'use client';

import { useMemo, useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { Vector2 } from 'three';
import { apply, FILES, GLYPH, hints, LINE, objective, objects, START, walls, type Move, type Position } from '@/doors/boston/door-16/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Draggable, DropZone, Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, DeskLamp, Plant, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';

const palette: Palette = { wall: '#3b2f2a', line: '#47392f', band: '#1e1714', stripe: '#e8dcc0', floor: '#5a4232', ceiling: '#2a211c', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };
const LIGHT = '#e2cfa8';
const DARK = '#8b5a3c';
const SQ = 0.15;
const BOARD: [number, number, number] = [0, 0.845, 1.3];

const squarePos = (sq: string): [number, number, number] => {
  const f = FILES.indexOf(sq[0]);
  const r = Number(sq[1]) - 1;
  return [(f - 3.5) * SQ, 0, (3.5 - r) * SQ];
};

const drawBoard: Draw = (ctx, w) => {
  const s = w / 8;
  for (let r = 0; r < 8; r += 1) for (let c = 0; c < 8; c += 1) { ctx.fillStyle = (r + c) % 2 === 0 ? LIGHT : DARK; ctx.fillRect(c * s, r * s, s, s); }
};

const v = (pts: [number, number][]) => pts.map(([x, y]) => new Vector2(x, y));
const PROFILES: Record<string, Vector2[]> = {
  p: v([[0, 0], [0.05, 0], [0.05, 0.012], [0.035, 0.025], [0.022, 0.06], [0.015, 0.075], [0.025, 0.085], [0, 0.085]]),
  r: v([[0, 0], [0.055, 0], [0.055, 0.015], [0.04, 0.03], [0.035, 0.1], [0.045, 0.11], [0.045, 0.14], [0, 0.14]]),
  k: v([[0, 0], [0.06, 0], [0.06, 0.015], [0.045, 0.03], [0.03, 0.13], [0.045, 0.15], [0.03, 0.17], [0, 0.17]]),
};

function Piece({ type }: { type: string }) {
  const white = type === type.toUpperCase();
  const kind = type.toLowerCase();
  const color = white ? '#f2efe6' : '#1d1a18';
  return (
    <group>
      <mesh><latheGeometry args={[PROFILES[kind], 32]} /><meshStandardMaterial color={color} roughness={0.25} metalness={0.05} /></mesh>
      {kind === 'p' && <mesh position={[0, 0.1, 0]}><sphereGeometry args={[0.026, 20, 14]} /><meshStandardMaterial color={color} roughness={0.25} /></mesh>}
      {kind === 'r' && [0, 1, 2, 3].map((i) => <mesh key={i} position={[Math.cos((i * Math.PI) / 2) * 0.03, 0.15, Math.sin((i * Math.PI) / 2) * 0.03]}><boxGeometry args={[0.018, 0.02, 0.018]} /><meshStandardMaterial color={color} roughness={0.25} /></mesh>)}
      {kind === 'k' && (
        <group position={[0, 0.2, 0]}>
          <mesh><boxGeometry args={[0.012, 0.05, 0.012]} /><meshStandardMaterial color={color} /></mesh>
          <mesh position={[0, 0.008, 0]}><boxGeometry args={[0.035, 0.012, 0.012]} /><meshStandardMaterial color={color} /></mesh>
        </group>
      )}
    </group>
  );
}

const drawMirrorBook: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#d8ccb2'; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1);
  ctx.fillStyle = '#3b2a1d'; ctx.font = `bold ${h * 0.09}px Georgia`; ctx.textAlign = 'center';
  ['GIVE THE ROOK AWAY', 'ON THE BACK RANK.', 'THE OTHER ROOK', 'FINISHES THE JOB.'].forEach((l, i) => ctx.fillText(l, w / 2, h * (0.25 + i * 0.16), w * 0.92));
  ctx.restore();
};

function Scene({ solved, position, onMove }: { solved: boolean; position: Position; onMove: (from: string, to: string) => boolean }) {
  return (
    <>
      <RoomLights color="#fff0dc" intensity={24} />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3, 2.2]} color="#5a1f2b" border="#e8dcc0" />} />
      <Dressing theme="library" skip={['North.sideR', 'West.sideR', 'West.sideL']} />
      <ExitDoor solved={solved} color="#1e1714" frame="#e8dcc0" />
      <OnWall dir="North">
        {[-1.5, 1.5].map((x) => <WallClock key={x} position={[x, 2.75, 0.05]} hour={x < 0 ? 9 : 3} minute={0} />)}
        <Plant position={[2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="East">
        <Table position={[0, 0, 1.3]} size={[1.6, 1.6]} color="#3b2a1d" />
        <Interactive id="board" position={[BOARD[0], BOARD[1] - 0.005, BOARD[2]]} focus={[1.5, 1.2]} focusFrom={[0, 1.6, 1]}>
          <Box size={[8 * SQ + 0.1, 0.04, 8 * SQ + 0.1]} position={[0, -0.01, 0]} color="#2a1a0e" surface="wood" radius={0.01} />
          <group rotation={[-Math.PI / 2, 0, 0]}><Picture draw={drawBoard} position={[0, 0, 0.012]} width={8 * SQ} height={8 * SQ} resolution={400} /></group>
        </Interactive>
        <group position={BOARD}>
          {FILES.flatMap((f) => [1, 2, 3, 4, 5, 6, 7, 8].map((r) => `${f}${r}`)).map((sq) => (
            <DropZone key={sq} id={`sq-${sq}`} position={squarePos(sq)} radius={0.07} size={[SQ * 0.9, SQ * 0.9]} rotation={[-Math.PI / 2, 0, 0]} />
          ))}
          {Object.entries(position).map(([sq, piece]) => {
            const white = piece === piece.toUpperCase();
            return white
              ? <Draggable key={`${piece}-${sq}`} id={`piece-${sq}`} position={squarePos(sq)} onDrop={(zone) => onMove(sq, zone.slice(3))} sound="wood"><Piece type={piece} /></Draggable>
              : <group key={`${piece}-${sq}`} position={squarePos(sq)}><Piece type={piece} /></group>;
          })}
        </group>
        <DeskLamp position={[0.72, 0.84, 0.57]} rotation={[0, -2.4, 0]} />
      </OnWall>
      <OnWall dir="South">
        <Interactive id="card" position={[0, 2.1, 0.03]}>
          <Framed position={[0, 0, 0]} width={2.4} height={1.1} color="#b08d57"><Sign lines={['WHITE TO PLAY', 'MATE IN TWO']} position={[0, 0, 0]} width={2.4} height={1.1} bg="#f7f3e8" fg="#1e1714" font="Georgia" /></Framed>
        </Interactive>
      </OnWall>
      <OnWall dir="West">
        {[0.6, 1.4, 2.2].map((y, i) => <Shelf key={y} position={[-1.1, y, 0]} width={2.9}><Books position={[-1.3, 0, -0.05]} count={26} seed={i + 1} /></Shelf>)}
        <Interactive id="book" position={[1.6, 1.0, 0.35]}>
          <group rotation={[-1.1, 0, 0]}><Box size={[0.5, 0.36, 0.03]} position={[0, 0, -0.02]} color="#7a1f1f" surface="leather" radius={0.01} /><Picture draw={drawMirrorBook} position={[0, 0, 0]} width={0.46} height={0.32} resolution={600} /></group>
        </Interactive>
        <Box size={[0.7, 1.0, 0.04]} position={[1.6, 2.35, 0.06]} color="#2a1a0e" surface="wood" radius={0.01} />
        <mesh position={[1.6, 2.35, 0.085]}><planeGeometry args={[0.6, 0.9]} /><meshStandardMaterial color="#cfd8df" metalness={1} roughness={0.08} /></mesh>
        {/* Reading stand for the book */}
        <Box size={[0.08, 0.9, 0.08]} position={[1.6, 0.45, 0.35]} color="#3b2a1d" surface="wood" />
        <Box size={[0.45, 0.04, 0.45]} position={[1.6, 0.02, 0.35]} color="#3b2a1d" surface="wood" />
      </OnWall>
    </>
  );
}

const same = (a: Move, b: Move) => a.from === b.from && a.to === b.to;

export default function Checkmate() {
  const puzzle = usePuzzle(16, { par: [120, 300], coachIntro: 'Mate in two. Drag the white pieces on the board. There is a book about this somewhere…' });
  const [position, setPosition] = useState<Position>(START);
  const [stage, setStage] = useState<'first' | 'mate' | 'done'>('first');
  const [typed, setTyped] = useState('');

  function reset(message: string) {
    setPosition(START);
    setStage('first');
    puzzle.fail(message);
  }

  function onMove(from: string, to: string) {
    if (from === to || stage === 'done') return false;
    const piece = position[to];
    if (piece && piece === piece.toUpperCase()) return false;
    const move = { from, to };
    if (stage === 'first') {
      if (!same(move, LINE.first)) { setPosition(apply(position, move)); window.setTimeout(() => reset("Black escapes. That move doesn't force mate in two. The board resets."), 500); return true; }
      const afterWhite = apply(position, move);
      setPosition(afterWhite);
      puzzle.say('Check! Black has only one answer…', 'wood');
      window.setTimeout(() => { setPosition(apply(afterWhite, LINE.reply)); setStage('mate'); sfx('wood', 0.8); puzzle.say('Black takes on e8 with the rook. Your move: finish it.', null); }, 800);
      return true;
    }
    if (!same(move, LINE.mate)) { setPosition(apply(position, move)); window.setTimeout(() => reset('Not mate. Black survives. The board resets.'), 500); return true; }
    setPosition(apply(position, move));
    setStage('done');
    puzzle.solve();
    return true;
  }

  const listing = useMemo(() => Object.entries(position).map(([sq, p]) => `${GLYPH[p]}${sq}`).join(' '), [position]);

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects.map((o) => (o.id === 'book' ? { ...o, text: 'The page is printed in mirror writing. Read it right to left.' } : o.id === 'board' ? { ...o, text: 'Drag a white piece to a square, or type a move below (like e2-e4).' } : o))}
      objective={objective}
      hints={hints}
      par={[120, 300]}
      successText="Rook to e8, check. Rook takes. Rook takes: checkmate on the back rank!"
      scene={<Scene solved={puzzle.solved} position={position} onMove={onMove} />}
      examine={{ book: { model: <group scale={2.6}><Box size={[0.5, 0.36, 0.03]} position={[0, 0, -0.02]} color="#7a1f1f" surface="leather" radius={0.01} /><Picture draw={drawMirrorBook} position={[0, 0, 0]} width={0.46} height={0.32} resolution={600} /></group>, text: 'Mirror writing. Read it backwards.', secret: 'Translated: "Give the rook away on the back rank. The other rook finishes the job."' } }}
      widgets={{
        board: () => (
          <>
            <p style={{ fontSize: 13 }}>{listing}</p>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <input aria-label="Move, for example e2-e8" value={typed} onChange={(e) => setTyped(e.target.value.toLowerCase().slice(0, 5))} placeholder="e2-e8" style={{ width: 90, padding: 6, borderRadius: 5, background: '#222d3c', color: '#f3ede3', border: '1px solid #ffffff2a' }} />
              <button type="button" onClick={() => { const [a, b] = typed.split('-'); if (a && b) onMove(a, b); setTyped(''); }} style={{ padding: '6px 12px', borderRadius: 5 }}>Play move</button>
            </div>
          </>
        ),
      }}
    />
  );
}

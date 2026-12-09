'use client';

import { useState } from 'react';
import { hints, objects, SOLUTION, SYMBOLS, walls, type SymbolId } from '@/doors/boston/door-06/room';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, DeskLamp, Rug, Shelf } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#201a2a', line: '#43334d', band: '#0e0b12', stripe: '#9975ad', floor: '#16121b', ceiling: '#1b1522', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };

function Scene({ solved, sequence }: { solved: boolean; sequence: SymbolId[] }) {
  return <>
    <RoomLights color="#bca0db" intensity={13} /><RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3.2, 2.4]} color="#24192d" border="#805b8f" />} /><ExitDoor solved={solved} color="#100c15" frame="#9975ad" />
    <OnWall dir="North"><Sign lines={['THE LAST SEANCE', solved ? 'THE SPIRIT REMEMBERS' : 'DO NOT SPEAK']} position={[0, 2.65, 0.03]} width={2.5} height={0.65} bg="#100c15" fg="#cfb9d8" font="Georgia" /></OnWall>
    <OnWall dir="West"><Table position={[0, 0, 0.9]} size={[2.5, 1.2]} color="#30202d" surface="wood" /><Interactive id="symbols" position={[0, 1.1, 0.55]}><Framed position={[0, 0, 0]} width={2.2} height={1.0} color="#6f4c63"><Sign lines={[...sequence, 'THE ORDER OF THE DEAD']} position={[0, 0, 0.02]} width={2.0} height={0.9} bg="#17111c" fg="#c9a9d5" font="Georgia" /></Framed></Interactive></OnWall>
    <OnWall dir="East"><Box size={[2.8, 2.5, 0.08]} position={[0, 1.4, 0.05]} color="#141017" /><Shelf position={[-1.4, 0.55, 0.1]} width={1.0}><Books position={[-0.35, 0, -0.05]} count={7} seed={11} /></Shelf><Interactive id="photographs" position={[0.8, 1.7, 0.08]}><Sign lines={['EYE', 'BELL', 'CROW', 'KEY']} position={[0, 0, 0]} width={1.0} height={1.5} bg="#e3d8d0" fg="#261a28" font="Courier New" /></Interactive><DeskLamp position={[1.7, 0.6, 0.3]} on={!solved} /></OnWall>
    <OnWall dir="South"><Interactive id="bell" position={[0, 0, 0.5]}><Box size={[1.3, 0.8, 0.7]} position={[0, 0.6, 0]} color="#3c2837" surface="wood" radius={0.03} /><Sign lines={['THE BELL', 'REMEMBERS']} position={[0, 1.35, 0.03]} width={1.4} height={0.45} bg="#1b1118" fg="#b78dbb" font="Georgia" /></Interactive></OnWall>
  </>;
}

export default function SeanceSequence() {
  const puzzle = usePuzzle(6, { par: [120, 300], coachIntro: 'The séance is still active. Recover the spirit\'s memory before it chooses one for you.' });
  const [sequence, setSequence] = useState<SymbolId[]>([]);
  const press = (symbol: SymbolId) => {
    const next = [...sequence, symbol]; setSequence(next);
    if (next.length === SOLUTION.length) {
      if (next.join('|') === SOLUTION.join('|')) puzzle.solve();
      else { puzzle.fail('The bell screams. That memory is false; the sigils reset.'); setSequence([]); }
    }
  };
  return <PuzzleRoom puzzle={puzzle} walls={walls} objects={objects} objective={objective} hints={hints} par={[120, 300]} successText="Eye, bell, crow, key. The séance circle goes dark and the spirit releases the door." scene={<Scene solved={puzzle.solved} sequence={sequence} />} widgets={{ symbols: () => <><p style={{ fontSize: 13 }}>Sequence: {sequence.join('  ') || 'none'}</p><div className={ui.row}>{SYMBOLS.map((symbol) => <button key={symbol} type="button" className={ui.tile} onClick={() => press(symbol)}>{symbol}</button>)}</div><button type="button" className={ui.primary} onClick={() => setSequence([])}>Clear sigils</button></> }} />;
}

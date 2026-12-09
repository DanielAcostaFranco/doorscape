'use client';

import { useState } from 'react';
import { CLUES, hints, MOTIVES, objects, SOLUTION, SUSPECTS, walls } from '@/doors/boston/door-15/room';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, Clipboard, DeskLamp, Newspaper, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#321f2a', line: '#593244', band: '#140e15', stripe: '#b18b68', floor: '#211820', ceiling: '#24151e', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };

function Scene({ solved, suspect, motive, clue }: { solved: boolean; suspect: string; motive: string; clue: string }) {
  return <>
    <RoomLights color="#d9a89e" intensity={14} /><RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3.2, 2.4]} color="#351b29" border="#9f6d62" />} /><ExitDoor solved={solved} color="#120c13" frame="#b18b68" />
    <OnWall dir="North"><WallClock position={[-1.7, 2.45, 0.03]} hour={12} minute={20} /><Sign lines={['CASE 15', solved ? 'CONFESSION ACCEPTED' : 'WHO IS LYING?']} position={[0.7, 2.65, 0.03]} width={2.0} height={0.6} bg="#130d14" fg="#d8b8ab" font="Georgia" /></OnWall>
    <OnWall dir="West"><Box size={[2.8, 2.4, 0.08]} position={[0, 1.4, 0.04]} color="#171018" /><Interactive id="case" position={[0, 1.5, 0.08]}><Framed position={[0, 0, 0]} width={2.4} height={1.7} color="#7b514e"><Sign lines={['MARA VALE', 'THE CARETAKER', 'DR. BELL', '', `MOTIVE: ${motive || '???'}`, `CLUE: ${clue || '???'}`]} position={[0, 0, 0.02]} width={2.2} height={1.5} bg="#272027" fg="#d8c4bd" font="Courier New" /></Framed></Interactive><Shelf position={[-2.1, 0.5, 0]} width={1.0}><Books position={[-0.35, 0, -0.05]} count={6} seed={15} /></Shelf></OnWall>
    <OnWall dir="East"><Table position={[0, 0, 0.8]} size={[2.7, 1.1]} color="#432a2d" surface="wood" /><Interactive id="evidence" position={[0, 1.0, 0.7]}><Clipboard position={[-0.65, 0.05, 0]} title="EVIDENCE" lines={['CLOCK KEY', 'RED THREAD', 'WET MATCH']} rotation={[0, 0.25, -0.08]} /><Newspaper position={[0.65, 0.12, 0]} headline="BODY FOUND" body="The victim was preparing to speak." width={0.68} rotation={[0, -0.15, 0.1]} /></Interactive><DeskLamp position={[1.3, 1.0, 0.45]} on={!solved} /></OnWall>
    <OnWall dir="South"><Box size={[2.6, 2.1, 0.06]} position={[0, 1.3, 0.04]} color="#101014" /><Interactive id="mirror" position={[0, 1.35, 0.08]}><Sign lines={['SHE KNEW', 'THE HOUR']} position={[0, 0, 0]} width={1.4} height={0.65} bg="#bfc4c8" fg="#301e2c" font="Georgia" /></Interactive><Box size={[0.7, 0.9, 0.05]} position={[2.2, 0.8, 0.1]} color="#4c2c2b" surface="wood" /></OnWall>
  </>;
}

export default function Interrogation() {
  const puzzle = usePuzzle(15, { par: [120, 300], coachIntro: 'The interrogation room has one chance left. Identify the killer before the witness mirror goes dark.' });
  const [suspect, setSuspect] = useState(''); const [motive, setMotive] = useState(''); const [clue, setClue] = useState('');
  const submit = () => {
    if (suspect === SOLUTION.suspect && motive === SOLUTION.motive && clue === SOLUTION.clue) puzzle.solve();
    else puzzle.fail('The mirror clouds over. One of your conclusions contradicts the evidence.');
  };
  return <PuzzleRoom puzzle={puzzle} walls={walls} objects={objects} objective={objective} hints={hints} par={[120, 300]} successText="Mara Vale, silence, and the clock key. The witness mirror clears, the confession is recorded, and the interrogation exit opens." scene={<Scene solved={puzzle.solved} suspect={suspect} motive={motive} clue={clue} />} widgets={{ case: () => <><p style={{ fontSize: 13 }}>Select the three answers from the case board.</p><div className={ui.row}>{SUSPECTS.map((x) => <button key={x} type="button" className={ui.tile} aria-pressed={suspect === x} onClick={() => setSuspect(x)}>{x}</button>)}</div><div className={ui.row}>{MOTIVES.map((x) => <button key={x} type="button" className={ui.tile} aria-pressed={motive === x} onClick={() => setMotive(x)}>{x}</button>)}</div><div className={ui.row}>{CLUES.map((x) => <button key={x} type="button" className={ui.tile} aria-pressed={clue === x} onClick={() => setClue(x)}>{x}</button>)}</div><button type="button" className={ui.primary} onClick={submit}>Read the verdict</button></> }} />;
}

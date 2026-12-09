'use client';

import { useState } from 'react';
import { CLOCKS, hints, objects, SOLUTION, walls, type ClockTime } from '@/doors/boston/door-16/room';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, Clipboard, DeskLamp, Newspaper, Plant, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#25202d', line: '#44394e', band: '#120f18', stripe: '#b59bc4', floor: '#1a1620', ceiling: '#1d1825', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };

function Scene({ solved, order }: { solved: boolean; order: ClockTime[] }) {
  return <>
    <RoomLights color="#c5addb" intensity={13} /><RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3.2, 2.3]} color="#342035" border="#9b789e" />} /><ExitDoor solved={solved} color="#100d15" frame="#b59bc4" />
    <OnWall dir="North">{order.map((time, i) => <WallClock key={i} position={[-1.4 + i * 1.4, 2.1, 0.04]} hour={Number(time.slice(0, 2)) % 12} minute={Number(time.slice(3))} />)}<Sign lines={['THE MANOR', solved ? 'CASE CLOSED' : 'TIME WILL TELL']} position={[0, 2.85, 0.03]} width={2.5} height={0.5} bg="#120e17" fg="#cdb7d3" font="Georgia" /></OnWall>
    <OnWall dir="East"><Table position={[0, 0, 0.9]} size={[2.4, 1.1]} color="#35252e" surface="wood" /><Interactive id="desk" position={[0, 1.05, 0.7]}><Clipboard position={[-0.5, 0, 0]} title="WATCH" lines={['STOPPED AT', '12:20', 'CASE 16']} rotation={[0, 0.25, -0.08]} /><DeskLamp position={[0.8, 0.9, 0.4]} on={!solved} /></Interactive></OnWall>
    <OnWall dir="South"><Interactive id="report" position={[0, 1.8, 0.04]}><Framed position={[0, 0, 0]} width={2.8} height={1.3} color="#795e68"><Sign lines={['FINAL REPORT', 'ALIVE: 11:40', 'BLACKOUT: 12:00', 'THE END: ?????']} position={[0, 0, 0.02]} width={2.6} height={1.1} bg="#ded5d4" fg="#2b1b2c" font="Georgia" /></Framed></Interactive><Newspaper position={[2.0, 0.7, 0.04]} headline="MANOR SEALED" body="No witness survived the final hour." width={0.65} rotation={[0, 0, 0.12]} /></OnWall>
    <OnWall dir="West"><Shelf position={[-1.4, 0.7, 0]} width={2.7}><Books position={[-1.2, 0, -0.05]} count={18} seed={16} /></Shelf><Interactive id="portrait" position={[1.5, 1.7, 0.04]}><Box size={[0.8, 1.2, 0.05]} position={[0, 0, 0]} color="#3e202c" surface="wood" /><Sign lines={['TIME', 'IS THE', 'WITNESS']} position={[0, 0, 0.04]} width={0.62} height={0.95} bg="#20202a" fg="#bda7c4" font="Georgia" /></Interactive><Plant position={[2.5, 0, 0.4]} /></OnWall>
  </>;
}

export default function ManorTimeline() {
  const puzzle = usePuzzle(16, { par: [120, 300], coachIntro: 'The manor murder was never solved. Rebuild the final timeline and the clocks may release you.' });
  const [order, setOrder] = useState<ClockTime[]>(['12:20', '11:40', '12:00']);
  const rotate = (index: number) => { const next = [...order]; next[index] = CLOCKS[(CLOCKS.indexOf(next[index]) + 1) % CLOCKS.length]; setOrder(next); };
  const submit = () => { if (order.join('|') === SOLUTION.join('|')) puzzle.solve(); else puzzle.fail('The clocks strike out of order. The manor rejects your timeline.'); };
  return <PuzzleRoom puzzle={puzzle} walls={walls} objects={objects} objective={objective} hints={hints} par={[120, 300]} successText="11:40, 12:00, 12:20. The final hour is restored, the manor exhales, and the murder-room door opens." scene={<Scene solved={puzzle.solved} order={order} />} widgets={{ clocks: () => <><p style={{ fontSize: 13 }}>Click each clock to advance its remembered time.</p><div className={ui.row}>{order.map((time, i) => <button key={i} type="button" className={ui.tile} onClick={() => rotate(i)}>Clock {i + 1}: {time}</button>)}</div><button type="button" className={ui.primary} onClick={submit}>Restore the final hour</button></> }} />;
}

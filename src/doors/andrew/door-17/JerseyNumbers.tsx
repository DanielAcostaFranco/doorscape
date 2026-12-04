'use client';

import { useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { clues, hints, NUMBERS, objective, objects as baseObjects, PLAYERS, POSITIONS, solution, walls, type Player, type Position } from '@/doors/andrew/door-17/room';
import { Draggable, DropZone, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { JerseyModel } from '@/game/rooms/daniel-theme/jersey';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Bench, StickyNote, Towel } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#e6e1d6', line: '#d6d0c2', band: '#3d2a5a', stripe: '#f08a3c', floor: '#7a6a5a', ceiling: '#efebe3', pattern: 'blocks', bandSurface: 'tile', floorSurface: 'concrete' };
const SHORT: Record<Position, string> = { Goalkeeper: 'GK', Defender: 'DEF', Midfielder: 'MID', Forward: 'FWD' };
type Sheet = Record<Position, { name: Player | null; number: number | null }>;
const empty = (): Sheet => Object.fromEntries(POSITIONS.map((p) => [p, { name: null, number: null }])) as Sheet;

function wrap(text: string, n = 17) {
  const out: string[] = []; let line = '';
  text.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ` ${w}`; });
  out.push(line.trim());
  return out;
}

function ClueBoard({ wall }: { wall: 'east' | 'south' | 'west' }) {
  const list = clues.map((c, i) => ({ ...c, i })).filter((c) => c.wall === wall);
  return (
    <>
      <Box size={[5.2, 2.2, 0.05]} position={[0, 2.05, 0.02]} color="#b08d57" surface="cork" radius={0.02} />
      {list.map((c, k) => (
        <Interactive key={c.i} id={`clue-${c.i + 1}`} position={[-1.7 + k * (list.length === 2 ? 3.4 : 1.7), 2.05, 0.06]} sound="paper">
          <StickyNote position={[0, 0, 0]} text={wrap(c.text).join('\n')} rotation={[0, 0, (k % 2 ? -1 : 1) * 0.04]} size={1.4} color={['#fff7c2', '#c2f0ff', '#ffd2e0'][k % 3]} />
        </Interactive>
      ))}
    </>
  );
}

function NameTag({ name }: { name: string }) {
  return (
    <group>
      <Box size={[0.42, 0.14, 0.02]} position={[0, 0, 0]} color="#fbfbf7" radius={0.01} />
      <Label text={name} position={[0, 0, 0.012]} size={0.07} color="#3d2a5a" />
    </group>
  );
}

const ROW0 = 2.75;

function Scene({ solved, sheet, place }: { solved: boolean; sheet: Sheet; place: (item: string, zone: string) => boolean }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="locker" skip={['South.sideL', 'South.sideR', 'North.sideL', 'North.highL', 'North.sideR', 'North.highR', 'East.highL', 'East.highR', 'South.highL', 'South.highR', 'West.highL', 'West.highR']} />
      <ExitDoor solved={solved} color="#3d2a5a" x={1.6} />
      <OnWall dir="North">
        <Interactive id="sheet" position={[-1.6, 2.25, 0.1]}>
          <Box size={[2.6, 2.1, 0.04]} position={[0, 0, -0.01]} color="#2a1f3d" surface="wood" radius={0.03} />
          <Label text="TEAM SHEET" position={[0, 0.88, 0.02]} size={0.12} color="#f08a3c" />
        </Interactive>
        {POSITIONS.map((pos, i) => {
          const y = ROW0 - i * 0.45;
          return (
            <group key={pos}>
              <Label text={SHORT[pos]} position={[-2.65, y, 0.125]} size={0.09} color="#f3ede3" />
              <DropZone id={`name-${pos}`} position={[-1.75, y, 0.13]} radius={0.2} size={[0.44, 0.16]} accepts={(id) => id.startsWith('tag-') && !sheet[pos].name} />
              <DropZone id={`num-${pos}`} position={[-0.8, y, 0.13]} radius={0.2} size={[0.3, 0.3]} accepts={(id) => id.startsWith('shirt-') && sheet[pos].number === null} />
              <Box size={[0.46, 0.18, 0.01]} position={[-1.75, y, 0.115]} color="#3d2a5a" />
              <Box size={[0.32, 0.32, 0.01]} position={[-0.8, y, 0.115]} color="#3d2a5a" />
            </group>
          );
        })}
        {PLAYERS.map((name, i) => {
          const pos = POSITIONS.find((p) => sheet[p].name === name);
          const position: [number, number, number] = pos ? [-1.75, ROW0 - POSITIONS.indexOf(pos) * 0.45, 0.14] : [-2.6 + i * 0.5, 0.75, 0.15];
          return <Draggable key={name} id={`tag-${name}`} position={position} onDrop={(z) => place(`tag-${name}`, z)} sound="paper"><NameTag name={name} /></Draggable>;
        })}
        {NUMBERS.map((n, i) => {
          const pos = POSITIONS.find((p) => sheet[p].number === n);
          const position: [number, number, number] = pos ? [-0.8, ROW0 - POSITIONS.indexOf(pos) * 0.45, 0.14] : [-2.4 + i * 0.55, 0.48, 0.15];
          return <Draggable key={n} id={`shirt-${n}`} position={position} onDrop={(z) => place(`shirt-${n}`, z)} sound="leather"><JerseyModel color="#3d2a5a" name="" number={n} shape="circle" width={0.34} /></Draggable>;
        })}
        <Box size={[2.8, 0.05, 0.4]} position={[-1.6, 0.25, 0.2]} color="#5a3a22" surface="wood" />
        <DropZone id="tray" position={[-1.6, 0.55, 0.2]} radius={0.5} visible={false} />
      </OnWall>
      <OnWall dir="East"><ClueBoard wall="east" /></OnWall>
      <OnWall dir="South">
        <ClueBoard wall="south" />
        <Interactive id="liar" position={[0, 0.95, 0.06]}><StickyNote position={[0, 0, 0]} text={'BENNY SAYS:\nDrew is our\ngoalkeeper!'} size={0.55} color="#ff9a9a" rotation={[0, 0, -0.06]} /></Interactive>
      </OnWall>
      <OnWall dir="West">
        <ClueBoard wall="west" />
        <Framed position={[0, 0.85, 0.04]} width={1.6} height={0.5}><Sign lines={['NOTE: Benny never tells the truth.']} position={[0, 0, 0]} width={1.6} height={0.5} bg="#fbfbf7" fg="#c8433b" font="'Marker Felt', 'Comic Sans MS', Arial" /></Framed>
        <Bench position={[0, 0, 1.4]} length={3} />
        <Towel position={[0.8, 0.51, 1.4]} color="#f08a3c" />
      </OnWall>
    </>
  );
}

export default function JerseyNumbers() {
  const puzzle = usePuzzle(17, { par: [300, 720], coachIntro: 'The referee wants a team sheet. Every clue is pinned up somewhere… and do not trust Benny.' });
  const [sheet, setSheet] = useState<Sheet>(empty);

  function place(item: string, zone: string) {
    const isTag = item.startsWith('tag-');
    const value = isTag ? (item.slice(4) as Player) : Number(item.slice(6));
    const next: Sheet = Object.fromEntries(POSITIONS.map((p) => [p, { name: isTag && sheet[p].name === value ? null : sheet[p].name, number: !isTag && sheet[p].number === value ? null : sheet[p].number }])) as Sheet;
    if (zone !== 'tray') {
      const [kind, pos] = zone.split('-') as ['name' | 'num', Position];
      if (kind === 'name' && isTag) next[pos].name = value as Player;
      else if (kind === 'num' && !isTag) next[pos].number = value as number;
      else return false;
    }
    setSheet(next);
    return true;
  }

  function submit() {
    if (POSITIONS.some((p) => !sheet[p].name || sheet[p].number === null)) return puzzle.fail('The sheet is not finished: every position needs a name and a shirt.');
    const ok = POSITIONS.every((p) => { const name = sheet[p].name!; return solution[name].position === p && solution[name].number === sheet[p].number; });
    if (ok) puzzle.solve();
    else puzzle.fail("The referee rejects the sheet. Something doesn't fit the notes.");
  }

  const selectStyle = { padding: '6px 8px', borderRadius: 5, background: '#222d3c', color: '#f3ede3', border: '1px solid #ffffff2a', fontSize: 14 };
  const objects = [
    ...baseObjects.map((o) => (o.id === 'sheet' ? { ...o, text: 'Drag a name tag and a numbered shirt onto each position. Then hand it in.' } : o)),
    { id: 'liar', wallId: 'south', label: "Benny's note", title: "Benny's note", text: '"Drew is our goalkeeper!" (A note on the west wall says Benny never tells the truth.)' },
  ];

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[300, 720]}
      successText="Alex #11 forward, Blake #3 keeper, Casey #23 defender, Drew #8 midfielder. The referee signs the sheet."
      notes={{ ...Object.fromEntries(clues.map((c, i) => [`clue-${i + 1}`, { text: c.text, color: ['#fff7c2', '#c2f0ff', '#ffd2e0'][clues.filter((d, j) => d.wall === c.wall && j < i).length % 3] }])), liar: { headline: 'BENNY SAYS:', text: 'Drew is our goalkeeper!', color: '#ff9a9a' } }}
      scene={<Scene solved={puzzle.solved} sheet={sheet} place={place} />}
      widgets={{
        sheet: () => (
          <>
            <div className={ui.grid} style={{ gridTemplateColumns: 'auto auto auto', alignItems: 'center' }}>
              {POSITIONS.map((pos) => (
                <div key={pos} style={{ display: 'contents' }}>
                  <b>{SHORT[pos]}</b>
                  <select aria-label={`${pos} name`} value={sheet[pos].name ?? ''} onChange={(e) => (e.target.value ? place(`tag-${e.target.value}`, `name-${pos}`) : setSheet({ ...sheet, [pos]: { ...sheet[pos], name: null } }))} style={selectStyle}>
                    <option value="">Name?</option>
                    {PLAYERS.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <select aria-label={`${pos} number`} value={sheet[pos].number ?? ''} onChange={(e) => (e.target.value ? place(`shirt-${e.target.value}`, `num-${pos}`) : setSheet({ ...sheet, [pos]: { ...sheet[pos], number: null } }))} style={selectStyle}>
                    <option value="">#?</option>
                    {NUMBERS.map((n) => <option key={n} value={n}>#{n}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <button type="button" className={ui.primary} onClick={submit}>Hand in the sheet</button>
          </>
        ),
      }}
    />
  );
}

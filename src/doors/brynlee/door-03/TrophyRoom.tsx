'use client';

import { useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { hints, objective, objects, shelf, SLOTS, solution, walls, type Trophy as TrophyData } from '@/doors/brynlee/door-03/room';
import { Draggable, DropZone, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Medal, Newspaper, Pennant, Plant, Rug, Shelf, TrashCan, Trophy } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#e8dcc4', line: '#d6c8ab', band: '#5a1f2b', stripe: '#d4af37', floor: '#6b4a2f', ceiling: '#efe7d8', pattern: 'panels', wallSurface: 'plaster', bandSurface: 'wood' };

const SHELF_X = (i: number) => -2.55 + i * 0.85;
const SLOT_X = (i: number) => -1.6 + i * 0.8;
const STEP_H = (i: number) => 0.2 + i * 0.12;
const PODIUM_Z = 0.35;

function TrophyOf({ t, scale = 1.3 }: { t: TrophyData; scale?: number }) {
  return <Trophy position={[0, 0, 0]} style={t.id} metal={t.champion ? '#d4af37' : '#c0c6cf'} plaque={`${t.champion ? 'CHAMPIONS' : 'RUNNER-UP'} ${t.year}`} scale={scale} />;
}

function Scene({ solved, slots, place }: { solved: boolean; slots: (string | null)[]; place: (trophy: string, zone: string) => boolean }) {
  return (
    <>
      <RoomLights color="#fff4dc" />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3, 2]} color="#5a1f2b" />} />
      <Dressing theme="library" skip={['West', 'South.sideL', 'North.sideL', 'South.highR', 'East.highL', 'East.highR']} hideTrash={['dress-East-floorL', 'dress-North-floorR']} coatRackShirtColor="#2f8f57" />
      <ExitDoor solved={solved} color="#6b3a2a" frame="#3b2318" />
      <OnWall dir="North">
        <Framed position={[2.4, 1.9, 0.03]} width={1.6} height={0.55}><Sign lines={['Honor our history', 'and the door will open']} position={[0, 0, 0]} width={1.6} height={0.55} bg="#5a1f2b" fg="#f3e3b5" font="Georgia" /></Framed>
        <Plant position={[-2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="West">
        <Shelf position={[0, 1.55, 0]} width={6.4} />
        <Shelf position={[0, 2.7, 0]} width={6.4} />
        {[-2.4, -1.2, 0, 1.2, 2.4].map((x, i) => <Medal key={x} position={[x, 3.0, 0.08]} color={['#d4af37', '#c0c6cf', '#cd7f32', '#d4af37', '#c0c6cf'][i]} ribbon={['#2d63c8', '#c8433b', '#2f8f57', '#5a1f2b', '#14365c'][i]} label={String(i + 1)} />)}
        {shelf.map((t, i) => {
          const slot = slots.indexOf(t.id);
          const position: [number, number, number] = slot >= 0 ? [SLOT_X(slot), STEP_H(slot), PODIUM_Z] : [SHELF_X(i), 1.58, 0.17];
          return (
            <Draggable key={t.id} id={t.id} position={position} onDrop={(zone) => place(t.id, zone)} sound="metal" disabled={solved}>
              <TrophyOf t={t} />
            </Draggable>
          );
        })}
        <Interactive id="podium" position={[0, 0, PODIUM_Z]}>
          {Array.from({ length: SLOTS }, (_, i) => (
            <group key={i} position={[SLOT_X(i), 0, 0]}>
              <Box size={[0.72, STEP_H(i), 0.6]} position={[0, STEP_H(i) / 2, 0]} color="#5a1f2b" surface="fabric" radius={0.02} />
              <Box size={[0.74, 0.03, 0.62]} position={[0, STEP_H(i) - 0.01, 0]} color="#d4af37" metal={0.85} rough={0.3} radius={0.01} />
              <Label text={String(i + 1)} position={[0, STEP_H(i) / 2, 0.305]} size={0.16} color="#f2d27a" />
            </group>
          ))}
        </Interactive>
        {Array.from({ length: SLOTS }, (_, i) => (
          <DropZone key={i} id={`slot-${i}`} position={[SLOT_X(i), STEP_H(i) + 0.3, PODIUM_Z]} radius={0.45} size={[0.6, 0.6]} accepts={() => !slots[i]} />
        ))}
        <DropZone id="shelf" position={[0, 1.9, 0.2]} radius={2.6} visible={false} />
      </OnWall>
      <OnWall dir="East">
        <TrashCan position={[0, 0, 0.35]} />
        <Interactive id="banner" position={[0, 2.6, 0.03]}>
          <Sign lines={['ONLY CHAMPIONS ON THE PODIUM', 'OUR STORY STARTS WITH THE OLDEST WIN']} position={[0, 0, 0]} width={5} height={0.9} bg="#5a1f2b" fg="#d4af37" font="Georgia" />
        </Interactive>
        {[-2, -0.65, 0.7, 2.05].map((x, i) => (
          <Framed key={x} position={[x, 1.55, 0.03]} width={0.9} height={0.65}>
            <Sign lines={[['TEAM 1987', 'CUP 1998', 'FINAL 2006', 'SQUAD 2010'][i]]} position={[0, 0, 0]} width={0.9} height={0.65} bg={['#7a6a55', '#556b7a', '#6a557a', '#557a62'][i]} fg="#f3ede3" font="Georgia" />
          </Framed>
        ))}
      </OnWall>
      <OnWall dir="South">
        <Box size={[3.4, 1.8, 0.05]} position={[-0.8, 2.0, 0.02]} color="#b08d57" surface="cork" radius={0.02} />
        <group position={[-0.8, 2.0, 0.06]}>
          <Interactive id="news-1" position={[-1.1, 0.1, 0]}><Newspaper position={[0, 0, 0]} headline={'SO CLOSE!\nRunner-up again'} body="1992. The city held its breath, but the Silver Plate was all we took home." rotation={[0, 0, 0.04]} width={0.7} /></Interactive>
          <Interactive id="news-2" position={[0, -0.05, 0.005]}><Newspaper position={[0, 0, 0]} headline={'FIRST EVER\nTITLE!'} body="1987. The City Shield comes home and the party lasts all week." rotation={[0, 0, -0.03]} width={0.7} /></Interactive>
          <Interactive id="news-3" position={[1.1, 0.08, 0.01]}><Newspaper position={[0, 0, 0]} headline={'Heartbreak\nin the final'} body="2006. A finalist figure is no consolation for the fans." rotation={[0, 0, 0.05]} width={0.7} /></Interactive>
        </group>
        <Pennant position={[2.1, 2.6, 0.02]} text="CHAMPIONS" color="#5a1f2b" fg="#d4af37" width={1.4} />
      </OnWall>
    </>
  );
}

export default function TrophyRoom() {
  const puzzle = usePuzzle(3, { par: [100, 240], coachIntro: 'Our trophy wall is a mess. Put the real winners on the podium: drag them there.' });
  const [slots, setSlots] = useState<(string | null)[]>(() => Array.from({ length: SLOTS }, () => null));

  function check(next: (string | null)[]) {
    if (next.some((s) => !s)) return;
    if (next.every((id, i) => id === solution[i])) puzzle.solve();
    else {
      const fakes = next.filter((id) => !shelf.find((t) => t.id === id)?.champion).length;
      puzzle.fail(fakes ? 'The podium rejects it: a runner-up trophy is standing there.' : 'Champions only… but that is not the order the story goes.');
      window.setTimeout(() => setSlots(Array.from({ length: SLOTS }, () => null)), 900);
    }
  }

  function place(trophy: string, zone: string) {
    const without = slots.map((s) => (s === trophy ? null : s));
    if (zone === 'shelf') { setSlots(without); return true; }
    const index = Number(zone.split('-')[1]);
    if (without[index]) return false;
    const next = without.map((s, i) => (i === index ? trophy : s));
    setSlots(next);
    check(next);
    return true;
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[100, 240]}
      successText="1987, 1995, 1998, 2003, 2010: only champions, oldest first. The door swings open."
      scene={<Scene solved={puzzle.solved} slots={slots} place={place} />}
      examine={Object.fromEntries(shelf.map((t) => [t.id, { model: <group position={[0, -0.35, 0]} scale={1.6}><TrophyOf t={t} scale={1.15} /></group>, text: 'Look at the plaque on the base.' }]))}
      notes={{
        'news-1': { kind: 'newspaper', headline: 'So close!\nRunner-up again', text: '1992. The city held its breath, but the Silver Plate was all we took home. Fans lined the streets anyway, waving scarves at a bus that carried no cup.' },
        'news-2': { kind: 'newspaper', headline: 'First ever title!', text: '1987. The City Shield comes home and the party lasts all week. Nobody remembers the score; everybody remembers the night.' },
        'news-3': { kind: 'newspaper', headline: 'Heartbreak\nin the final', text: '2006. A finalist figure is no consolation for the fans. The players stood still on the pitch long after the whistle.' },
      }}
      widgets={{
        podium: () => (
          <>
            {slots.map((s, i) => (
              <label key={i} className={ui.row} style={{ fontSize: 14 }}>
                Spot {i + 1}
                <select value={s ?? ''} onChange={(e) => place(e.target.value || (s ?? ''), e.target.value ? `slot-${i}` : 'shelf')} style={{ padding: 6, borderRadius: 5, background: '#222d3c', color: '#f3ede3', border: '1px solid #ffffff2a' }}>
                  <option value="">(empty)</option>
                  {shelf.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
            ))}
          </>
        ),
      }}
    />
  );
}

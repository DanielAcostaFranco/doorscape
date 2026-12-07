'use client';

import { useState } from 'react';
import { door, hints, objects, SOLUTION, objective, walls } from '@/content/themes/boston-theme/rooms/room-02/room';
import { ControlledDials } from '@/game/rooms/daniel-theme/widgets';
import { Interactive, Openable, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, PanelMesh, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, DeskLamp, Newspaper, Plant, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { Candle as DecorCandle, CoveredFurniture, Flower, Lantern, MoonWindow, Pond, Rock, RockingChair, Suitcase, Vase } from '@/game/rooms/daniel-theme/door-101/decor';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import type { Item } from '@/game/rooms/daniel-theme/engine/game';

const palette: Palette = {
  wall: '#d8d0e0',
  line: '#aaa0b8',
  band: '#4a3a5a',
  stripe: '#8a7fb0',
  floor: '#6b5a4a',
  ceiling: '#c9c0d2',
  pattern: 'panels',
  wallSurface: 'plaster',
  bandSurface: 'wood',
  floorSurface: 'wood',
};

const ITEMS: Record<string, Item> = {
  'brass-key': { id: 'brass-key', label: 'Tarnished brass key', icon: '🗝️', description: 'A small key with a thorn-shaped bow.' },
};

function FlowerBed({ color, count }: { color: string; count: number }) {
  return (
    <group>
      {Array.from({ length: count }, (_, index) => (
        <Flower key={index} position={[(index % 4) * 0.13 - 0.2, Math.floor(index / 4) * 0.03, (index % 2) * 0.04]} color={color} />
      ))}
    </group>
  );
}

function Scene({ solved, drawerOpen, musicBoxOpen, onDrawer, onMusicBox }: { solved: boolean; drawerOpen: boolean; musicBoxOpen: boolean; onDrawer: () => void; onMusicBox: (itemId: string) => boolean }) {
  return (
    <>
      <RoomLights color="#fff0d0" intensity={20} />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3.2, 2.2]} color="#4a293f" border="#8a7fb0" />} />
      <ExitDoor
        solved={solved}
        color="#493142"
        frame="#2b1b2d"
        lock={<Interactive id="exit-lock" position={[0, 0, 0]} focus={[0.7, 0.7]} sound="metal"><PanelMesh color="#27212d" screen="#bca8ef" /></Interactive>}
      />

      <OnWall dir="North">
        <MoonWindow position={[2.45, 2.35, 0.04]} />
        <Lantern position={[-2.7, 2.65, 0.08]} lit />
        <DecorCandle position={[-2.25, 1.45, 0.06]} height={0.3} />
        <DecorCandle position={[2.2, 1.35, 0.06]} height={0.22} />
        <Framed position={[2.35, 1.55, 0.04]} width={1.1} height={0.62} color="#2b1b2d">
          <Sign lines={['THE DOOR', 'REMEMBERS']} position={[0, 0, 0]} width={1.1} height={0.62} bg="#4a293f" fg="#e6d6ba" font="Georgia" />
        </Framed>
        <Plant position={[-1.45, 0, 0.42]} scale={0.85} />
      </OnWall>

      <OnWall dir="East">
        <Shelf position={[-2.35, 2.35, 0.02]} width={1.7}><Books position={[-0.4, 0.03, 0]} count={6} seed={4} /></Shelf>
        <Interactive id="music-box" position={[0, 0.86, 0.82]} onUse={onMusicBox} sound="wood" focus={[1, 0.8]}>
          <Box size={[0.8, 0.28, 0.55]} position={[0, 0.14, 0]} color="#583526" surface="wood" radius={0.03} />
          <Openable open={musicBoxOpen} kind="lid" position={[0, 0.28, -0.23]}>
            <Box size={[0.82, 0.04, 0.56]} position={[0, 0.02, 0.25]} color="#42251e" surface="wood" radius={0.02} />
          </Openable>
          <Box size={[0.15, 0.05, 0.02]} position={[0, 0.27, 0.29]} color="#c79a56" metal={0.8} radius={0.01} />
        </Interactive>
        <Table position={[0, 0, 0.8]} size={[1.5, 0.8]} height={0.78} />
        <Vase position={[1.8, 0, 0.52]} color="#5a3155" flowers={false} />
        <CoveredFurniture position={[-1.5, 0, 0.5]} size={[1, 1.1, 0.65]} rotation={[0, 0.12, 0]} />
        <Suitcase position={[2.65, 0, 0.55]} color="#3f2a42" rotation={[0, -0.2, 0]} />
        <Lantern position={[2.55, 2.65, 0.04]} lit={false} />
        <DecorCandle position={[-2.6, 2.75, 0.06]} height={0.28} />
      </OnWall>

      <OnWall dir="South">
        <Interactive id="desk-drawer" position={[-0.95, 0.58, 1.08]} onSelect={onDrawer} sound="wood">
          <Table position={[0, -0.58, -0.35]} size={[2.4, 0.9]} height={0.8} />
          <Openable open={drawerOpen} kind="drawer">
            <Box size={[0.72, 0.16, 0.48]} position={[0, 0, 0]} color="#4f3023" surface="wood" radius={0.01} />
          </Openable>
          <Box size={[0.08, 0.04, 0.04]} position={[0, 0.08, 0.25]} color="#c79a56" metal={0.8} radius={0.01} />
        </Interactive>
        <DeskLamp position={[-0.4, 0.83, 0.25]} on />
        <Interactive id="investigation-papers" position={[0.2, 0.84, 0.18]} sound="paper">
          <Newspaper position={[0, 0, 0]} headline={'MISSING\nWITHOUT A TRACE'} body="The conservatory was sealed after midnight. The owner’s final note was never found." width={0.55} rotation={[0, 0, -0.04]} />
        </Interactive>
        <WallClock position={[2.25, 2.55, 0.04]} hour={11} minute={55} />
        <RockingChair position={[-2.55, 0, 0.7]} rotation={[0, 0.12, 0]} />
        <Shelf position={[1.65, 2.15, 0.02]} width={1.7}><Books position={[-0.65, 0.03, 0]} count={5} seed={8} /></Shelf>
        <DecorCandle position={[1.05, 1.25, 0.06]} height={0.24} />
        <Label text="THE LAST ENTRY" position={[-0.95, 2.9, 0.04]} size={0.12} color="#4a293f" font="Georgia" />
      </OnWall>

      <OnWall dir="West">
        <Interactive id="flower-counts" position={[0, 1.25, 0.05]} focus={[5.4, 2.2]}>
          <Box size={[6.2, 0.08, 0.55]} position={[0, 0, 0.24]} color="#49342f" surface="wood" radius={0.02} />
          <group position={[-2, 0.06, 0.16]}><FlowerBed color="#b34466" count={4} /><Label text="RED" position={[0.2, 0.55, 0]} size={0.11} color="#b34466" /></group>
          <group position={[0, 0.06, 0.16]}><FlowerBed color="#4f82bd" count={7} /><Label text="BLUE" position={[0.2, 0.55, 0]} size={0.11} color="#4f82bd" /></group>
          <group position={[2, 0.06, 0.16]}><FlowerBed color="#d1a13d" count={2} /><Label text="YELLOW" position={[0.2, 0.55, 0]} size={0.11} color="#8c6b1e" /></group>
        </Interactive>
        <Pond position={[-2.7, 0, 0.7]} size={[0.9, 0.55]} />
        <Rock position={[2.75, 0, 0.52]} scale={1.1} color="#51495b" />
        <Lantern position={[-2.7, 1.7, 0.05]} lit />
        <Plant position={[2.3, 0, 0.42]} scale={0.75} />
        <MoonWindow position={[0, 2.85, 0.04]} />
        <DecorCandle position={[1.2, 2.45, 0.05]} height={0.26} />
      </OnWall>
    </>
  );
}

export default function WidowsConservatory() {
  const puzzle = usePuzzle(door.number, { door, theme: 'library', items: ITEMS, par: [120, 300] });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [musicBoxOpen, setMusicBoxOpen] = useState(false);
  const [code, setCode] = useState([0, 0, 0]);

  function openDrawer() {
    if (drawerOpen) return;
    setDrawerOpen(true);
    puzzle.addItem('brass-key');
  }

  function useKey(itemId: string) {
    if (itemId !== 'brass-key' || musicBoxOpen) return false;
    setMusicBoxOpen(true);
    puzzle.removeItem('brass-key');
    return true;
  }

  function tryCode() {
    if (code.every((digit, index) => digit === SOLUTION[index])) puzzle.solve();
    else puzzle.fail('');
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={[120, 300]}
      successText="The spectral flowers counted 4, 7, 2. The conservatory door opens, but the widow’s music continues behind you."
      scene={<Scene solved={puzzle.solved} drawerOpen={drawerOpen} musicBoxOpen={musicBoxOpen} onDrawer={openDrawer} onMusicBox={useKey} />}
      notes={musicBoxOpen ? { 'music-box': { kind: 'sticky', headline: 'A note in the music box', text: 'The flowers wake in this order:\nred, blue, yellow.\nCount their ghostly blooms.' } } : {}}
      widgets={{ 'exit-lock': () => <ControlledDials values={code} onChange={setCode} onSubmit={tryCode} /> }}
    />
  );
}

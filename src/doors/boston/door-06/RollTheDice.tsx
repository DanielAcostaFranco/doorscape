'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Group, MeshBasicMaterial } from 'three';
import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import { Candle, Gramophone } from '@/doors/team/door-21/decor';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { focusOn, Interactive, Label, Openable } from '@/game/rooms/daniel-theme/engine/interact';
import type { NotePaper } from '@/game/rooms/daniel-theme/engine/note';
import {
  Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette, type Vec3,
} from '@/game/rooms/daniel-theme/kit';
import { Books, Crate, Rug } from '@/game/rooms/daniel-theme/props';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import {
  door, drawerId, hints, keepsakeId, keepsakeIds, keepsakes, legacyDoor, makeSeance, matchesSeance,
  objective, objects, photoId, spirits, stationId, stations, symbols, walls, type Keepsake, type Symbol as ZodiacSign,
} from './room';

const palette: Palette = {
  wall: '#d8d0d5', line: '#b9aeb8', band: '#463746', stripe: '#9b789e',
  floor: '#4a3d43', ceiling: '#c8bdc5', pattern: 'panels',
  wallSurface: 'plaster', bandSurface: 'wood', floorSurface: 'wood',
};
const brass = '#b38b55';
const wood = '#4b2e3a';
const linen = '#e8d8bd';
const par: [number, number] = [150, 360];
const noteIds = new Set(['lenora', 'desk-notes', 'phonograph', ...spirits.map(photoId)]);
// Fast Refresh can preserve the randomized round. Remount it when the guests’ signs change.
const guestSignsKey = spirits.map(({ name, symbol }) => `${name}:${symbol}`).join('|');

type Inspect = (id: string) => void;

function Target({ id, position, inspect, focus, children }: {
  id: string; position: Vec3; inspect: Inspect; focus?: [number, number]; children: ReactNode;
}) {
  const anchor = useRef<Group>(null);

  return (
    <Interactive
      id={id}
      position={position}
      focus={focus}
      onSelect={inspect}
      onUse={() => {
        if (focus && anchor.current) focusOn(id, anchor.current, focus);
        inspect(id);
        return true;
      }}
    >
      <group ref={anchor}>{children}</group>
    </Interactive>
  );
}

function HitBox({ size, position }: { size: Vec3; position?: Vec3 }) {
  return (
    <mesh position={position} userData={{ noShadow: true }}>
      <boxGeometry args={size} />
      <meshBasicMaterial visible={false} />
    </mesh>
  );
}

function BrassDisk({ position, radius = 0.14 }: { position: Vec3; radius?: number }) {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[radius, radius + 0.018, 0.045, 28]} />
      <meshStandardMaterial color={brass} roughness={0.58} />
    </mesh>
  );
}

function Bell({ color = '#c6bdac' }: { color?: string }) {
  return (
    <>
      <mesh position={[0, 0.081, 0]}>
        <cylinderGeometry args={[0.073, 0.127, 0.14, 24]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.175, 0]}>
        <sphereGeometry args={[0.026, 12, 8]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </>
  );
}

function KeepsakeModel({ item }: { item: Keepsake }) {
  switch (item) {
    case 'bell':
      return <Bell />;
    case 'eye':
      return (
        <group position={[0, 0.098, 0]}>
          <mesh scale={[1.25, 0.93, 0.82]}>
            <sphereGeometry args={[0.1, 24, 16]} />
            <meshStandardMaterial color="#e1d9c5" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0, 0.074]}>
            <sphereGeometry args={[0.044, 20, 12]} />
            <meshStandardMaterial color="#295963" roughness={0.27} />
          </mesh>
          <mesh position={[0, 0, 0.111]}>
            <sphereGeometry args={[0.018, 12, 8]} />
            <meshStandardMaterial color="#25252b" />
          </mesh>
        </group>
      );
    case 'key':
      return (
        <group position={[0, 0.13, 0.01]} rotation={[0, 0, -0.34]}>
          <mesh position={[0, 0.077, 0]}>
            <torusGeometry args={[0.052, 0.016, 10, 24]} />
            <meshStandardMaterial color={brass} roughness={0.42} />
          </mesh>
          <Box size={[0.026, 0.15, 0.032]} position={[0, -0.035, 0]} color={brass} />
          <Box size={[0.061, 0.025, 0.032]} position={[0.022, -0.09, 0]} color={brass} />
        </group>
      );
    case 'figurine':
      return (
        <group rotation={[0, 0.4, 0]}>
          <mesh position={[-0.014, 0.09, 0]} scale={[1.22, 0.86, 0.58]}>
            <sphereGeometry args={[0.095, 16, 12]} />
            <meshStandardMaterial color="#3a303a" />
          </mesh>
          <mesh position={[0.068, 0.163, 0]}>
            <sphereGeometry args={[0.054, 14, 10]} />
            <meshStandardMaterial color="#423441" />
          </mesh>
          <mesh position={[0.135, 0.162, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.027, 0.08, 10]} />
            <meshStandardMaterial color="#514352" />
          </mesh>
          <Box size={[0.11, 0.032, 0.052]} position={[-0.113, 0.055, 0]} rotation={[0, 0, 0.2]} color="#372d37" />
        </group>
      );
  }
}

const zodiacGlyphs: Record<ZodiacSign, string> = {
  Leo: 'M10 15a4 4 0 1 0-8 0 4 4 0 0 0 8 0c0-4-3-5-3-8a5 5 0 0 1 10 0c0 4-4 7-4 11 0 3 3 5 6 3l2-2',
  Cancer: 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6m0 0c5-3 10-2 13 1M16 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6m0 0c-5 3-10 2-13-1',
  Gemini: 'M4 3q8 4 16 0M4 21q8-4 16 0M9 5v14m6-14v14',
  Virgo: 'M3 5c2 0 3 2 3 4v9m0-9c0-4 5-4 5 0v9m0-9c0-4 5-4 5 0v7c0 3 2 5 5 5m-5-8c0-4 6-5 6 0 0 4-4 7-8 8',
};

function stampZodiacSeal(ctx: CanvasRenderingContext2D, sign: ZodiacSign) {
  ctx.save();
  ctx.translate(68, 95);
  ctx.beginPath();
  ctx.arc(12, 12, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#dfc69a';
  ctx.fill();
  ctx.strokeStyle = '#61423c';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(zodiacGlyphs[sign]));
  ctx.restore();
}

type PortraitStyle = 'swept' | 'cropped' | 'pinned' | 'silvered';

function drawPortrait(back: string, coat: string, hair: string, style: PortraitStyle, sign?: ZodiacSign): Draw {
  return (ctx, width, height) => {
    ctx.save();
    ctx.scale(width / 100, height / 130);
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, 100, 130);
    const ellipse = (x: number, y: number, rx: number, ry: number, color: string) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    };
    ellipse(50, 116, 40, 37, coat);
    ellipse(50, 53, 22, style === 'cropped' ? 22 : 28, hair);
    ellipse(51, 61, 15, 22, '#c6a183');
    if (style === 'swept') {
      ellipse(42, 49, 12, 10, hair);
      ellipse(35, 65, 5, 17, hair);
    } else if (style === 'cropped') {
      ellipse(50, 44, 16, 6, hair);
      ellipse(52, 70, 7, 2, hair);
    } else if (style === 'pinned') {
      ellipse(56, 29, 10, 10, hair);
      ellipse(47, 47, 12, 7, hair);
    } else {
      ellipse(37, 55, 5, 12, '#afa49b');
      ellipse(64, 55, 5, 12, '#afa49b');
      ellipse(52, 77, 9, 6, '#afa49b');
    }
    const gazeX = style === 'swept' ? 2 : 0;
    const gazeY = style === 'pinned' ? 63 : 61;
    ellipse(47 + gazeX, gazeY, 1.8, 1.1, '#3b2928');
    ellipse(57 + gazeX, gazeY, 1.8, 1.1, '#3b2928');
    ellipse(53, 73, 3.8, 1.1, '#8b544c');
    ellipse(51, 91, 4.4, 5.6, '#d7b97a');
    if (sign) {
      const tint = ctx.createRadialGradient(49, 57, 29, 49, 57, 81);
      tint.addColorStop(0, '#c5a07018');
      tint.addColorStop(1, '#281b20bc');
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, 100, 130);
      stampZodiacSeal(ctx, sign);
    }
    ctx.strokeStyle = '#d9bb8b88';
    ctx.lineWidth = 2;
    ctx.strokeRect(3, 3, 94, 124);
    ctx.restore();
  };
}

const portraitPalettes = {
  Ada: ['#665451', '#644149', '#312633', 'swept'],
  Hugo: ['#65535e', '#403440', '#62463d', 'cropped'],
  Iris: ['#56616a', '#595268', '#372f3c', 'pinned'],
  Silas: ['#6d6255', '#463a36', '#594135', 'silvered'],
} as const;
const portraits = spirits.map(({ name, symbol }) => {
  const [back, coat, hair, style] = portraitPalettes[name];
  return drawPortrait(back, coat, hair, style, symbol);
});
const lenoraPortrait = drawPortrait('#564250', '#593b53', '#332731', 'pinned');

function drawMirror(top: string, bottom: string, reflection: string): Draw {
  return (ctx, width, height) => {
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = reflection;
    ctx.beginPath();
    ctx.moveTo(width * 0.09, 0);
    ctx.lineTo(width * 0.36, 0);
    ctx.lineTo(width * 0.13, height);
    ctx.lineTo(0, height);
    ctx.lineTo(0, height * 0.56);
    ctx.fill();
    ctx.strokeStyle = '#af8b5b';
    ctx.strokeRect(3, 3, width - 6, height - 6);
  };
}
const closedMirror = drawMirror('#41404d', '#1e1c29', '#8c849626');
const openMirror = drawMirror('#525975', '#26273a', '#aabaf04a');

function MirrorGlass({ revealed, lines }: { revealed: boolean; lines: string[] }) {
  const glint = useRef<MeshBasicMaterial>(null);
  const animate = useRef(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { animate.current = !preference.matches; };
    update();
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);

  useFrame(({ clock }) => {
    if (!glint.current) return;
    const moment = clock.elapsedTime % 12;
    glint.current.opacity = animate.current && moment < 1.4 ? 0.17 * Math.sin(Math.PI * moment / 1.4) ** 2 : 0;
  });

  return (
    <Framed position={[0, 0, 0]} width={1.13} height={0.94} color={brass}>
      <Picture draw={revealed ? openMirror : closedMirror} position={[0, 0, 0.02]} width={1.08} height={0.9} basic />
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[1.06, 0.88]} />
        <meshBasicMaterial ref={glint} color="#b1c9ed" transparent opacity={0} depthWrite={false} />
      </mesh>
      <Label text={lines.join('\n')} position={[0, 0, 0.029]} width={0.96} size={0.112} color={revealed ? '#eee5ff' : '#e2d6d7'} font="Georgia" />
    </Framed>
  );
}

function Portrait({ draw, caption, width = 0.49 }: { draw: Draw; caption: string; width?: number }) {
  return (
    <Framed position={[0, 0, 0]} width={width} height={width * 1.49} color="#624655">
      <Picture draw={draw} position={[0, width * 0.10, 0.015]} width={width * 0.94} height={width * 1.24} />
      <Sign lines={[caption]} position={[0, -width * 0.64, 0.023]} width={width * 0.94} height={width * 0.24} fg="#382632" bg={linen} font="Georgia" basic />
    </Framed>
  );
}

function Candlestick({ position, height }: { position: Vec3; height: number }) {
  return (
    <group position={position}>
      <BrassDisk position={[0, 0.023, 0]} radius={0.082} />
      <Candle position={[0, 0.045, 0]} height={height} />
    </group>
  );
}

function Drawers({ inspect, opened, collected }: {
  inspect: Inspect; opened: readonly Keepsake[]; collected: readonly Keepsake[];
}) {
  return (
    <group position={[0.78, 0, 0]}>
      <Box size={[1.31, 1.77, 0.48]} position={[0, 0.885, 0.25]} color={wood} surface="wood" radius={0.032} />
      <Box size={[1.43, 0.085, 0.6]} position={[0, 1.8, 0.27]} color="#694454" surface="wood" radius={0.024} />
      {keepsakeIds.map((item, index) => (
        <group key={item} position={[(index % 2 - 0.5) * 0.61, 1.46 - Math.floor(index / 2) * 0.58, 0.5]}>
          <Openable open={opened.includes(item)} kind="drawer" amount={0.33}>
            <Target id={drawerId(item)} position={[0, -0.085, 0.048]} inspect={inspect}>
              <Box size={[0.56, 0.23, 0.085]} position={[0, 0, 0]} color="#754957" surface="wood" radius={0.014} />
              <Sign lines={[stations[index]]} position={[0, 0.042, 0.048]} width={0.15} height={0.07} bg="#b58a57" fg="#362623" basic />
              <Box size={[0.17, 0.03, 0.045]} position={[0, -0.04, 0.061]} color={brass} radius={0.01} />
            </Target>
            <Box size={[0.53, 0.038, 0.32]} position={[0, -0.045, -0.13]} color="#653e4a" surface="wood" />
            {opened.includes(item) && !collected.includes(item) && (
              <Target id={keepsakeId(item)} position={[0, -0.01, -0.041]} inspect={inspect}>
                <HitBox size={[0.48, 0.22, 0.25]} position={[0, 0.112, 0]} />
                <KeepsakeModel item={item} />
              </Target>
            )}
          </Openable>
        </group>
      ))}
      <Candlestick position={[-0.38, 1.843, 0.32]} height={0.28} />
      <Candlestick position={[0.39, 1.843, 0.32]} height={0.2} />
      <Books position={[-0.09, 1.843, 0.31]} count={3} seed={9} />
    </group>
  );
}

function SouthTable({ inspect, slots }: { inspect: Inspect; slots: readonly (Keepsake | null)[] }) {
  return (
    <OnWall dir="South">
      <Sign lines={['LENORA VALE · THE FINAL SITTING']} position={[0, 2.93, 0.09]} width={2.64} height={0.24} bg={wood} fg={linen} font="Georgia" basic />
      {spirits.map((guest, index) => (
        <Target key={guest.name} id={photoId(guest)} position={[(index - 1.5) * 0.68, 2.28, 0.12]} inspect={inspect}>
          <Portrait draw={portraits[index]} caption={`${guest.name} · ${guest.symbol}`} />
        </Target>
      ))}
      <group position={[0, 0, 1.02]}>
        <mesh position={[0, 0.82, 0]} scale={[1.53, 1, 0.68]}>
          <cylinderGeometry args={[1, 0.97, 0.12, 40]} />
          <meshStandardMaterial color={wood} roughness={0.83} />
        </mesh>
        {[-0.93, 0.93].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh position={[0, 0.36, 0]}>
              <cylinderGeometry args={[0.085, 0.11, 0.76, 16]} />
              <meshStandardMaterial color={wood} />
            </mesh>
            <mesh position={[0, 0.58, 0]} scale={[0.84, 1.3, 0.84]}>
              <sphereGeometry args={[0.13, 16, 10]} />
              <meshStandardMaterial color="#6f4b54" />
            </mesh>
            <Box size={[0.21, 0.11, 0.73]} position={[0, 0.055, 0]} color={wood} radius={0.045} />
          </group>
        ))}
        <mesh position={[0, 0.886, 0]} scale={[1.29, 1, 0.56]}>
          <cylinderGeometry args={[1, 1, 0.014, 40]} />
          <meshStandardMaterial color="#694d69" roughness={1} />
        </mesh>
      </group>
      <Candlestick position={[-1.2, 0.9, 0.66]} height={0.3} />
      <Candlestick position={[1.2, 0.9, 0.66]} height={0.23} />
      {stations.map((station, index) => (
        <Target key={station} id={stationId(index)} position={[(index - 1.5) * 0.61, 0.925, 1.25]} inspect={inspect}>
          <HitBox size={[0.51, 0.29, 0.41]} position={[0, 0.13, 0.03]} />
          <BrassDisk position={[0, 0, 0]} radius={0.17} />
          <Sign lines={[station]} position={[0, -0.014, 0.225]} width={0.24} height={0.1} bg="#9a744c" fg="#241b21" font="Georgia" basic />
          {slots[index] && <group position={[0, 0.023, 0]}><KeepsakeModel item={slots[index]} /></group>}
        </Target>
      ))}
      <Target id="witness-bell" position={[0, 0.9, 0.66]} inspect={inspect}>
        <HitBox size={[0.31, 0.24, 0.3]} position={[0, 0.12, 0]} />
        <BrassDisk position={[0, 0.013, 0]} radius={0.15} />
        <group position={[0, 0.035, 0]}><Bell color={brass} /></group>
      </Target>
      <Table position={[1.72, 0, 0.33]} height={0.92} size={[0.63, 0.61]} color={wood} />
      <Target id="phonograph" position={[1.72, 0.955, 0.33]} inspect={inspect}>
        <Gramophone position={[0, 0, 0]} />
      </Target>
    </OnWall>
  );
}

function WritingDesk({ inspect }: { inspect: Inspect }) {
  return (
    <OnWall dir="West">
      <Framed position={[-0.45, 2.42, 0.07]} width={1.3} height={1.32} color={wood}>
        <Box size={[1.3, 1.32, 0.095]} position={[0, 0, 0.019]} color="#474552" />
        <Box size={[0.035, 1.31, 0.04]} position={[0, 0, 0.077]} color="#916a61" />
        <Box size={[1.29, 0.035, 0.04]} position={[0, 0, 0.077]} color="#916a61" />
        <Box size={[0.02, 0.58, 0.02]} position={[0.32, 0.29, 0.079]} color="#8f859e" rotation={[0, 0, -0.54]} />
        {[-0.66, 0.66].map((x) => (
          <group key={x} position={[x, 0.13, 0.12]} rotation={[0, 0, x * 0.14]}>
            {[0, 1, 2].map((fold) => <Box key={fold} size={[0.14, 1.32 - fold * 0.14, 0.11]} position={[(fold - 1) * 0.12, fold * 0.07, 0]} color={fold === 1 ? '#764958' : '#684052'} surface="fabric" radius={0.035} />)}
          </group>
        ))}
      </Framed>
      <Table position={[-0.45, 0, 0.71]} size={[1.71, 0.82]} height={0.84} color={wood} />
      <Target id="desk-notes" position={[-0.44, 0.93, 0.92]} inspect={inspect}>
        <Sign lines={['FOLLOW MY JOURNAL', '— LENORA']} position={[0, 0, 0]} width={0.62} height={0.38} bg={linen} fg="#4a3043" rotation={[-1.36, 0, 0.08]} font="Georgia" basic />
      </Target>
      <Candlestick position={[-1.06, 0.875, 0.62]} height={0.32} />
      <group position={[0.83, 0, 1.03]}>
        <Box size={[0.59, 0.53, 0.58]} position={[0, 0.265, 0]} color={wood} radius={0.035} />
        <Box size={[0.64, 0.14, 0.62]} position={[0, 0.56, 0]} color="#704451" surface="fabric" radius={0.058} />
        <Box size={[0.58, 0.74, 0.16]} position={[0, 0.96, -0.26]} color="#704451" surface="fabric" radius={0.064} />
      </group>
      <group position={[2.02, 0, 0.32]}>
        <Box size={[1.03, 2.16, 0.5]} position={[0, 1.08, 0]} color={wood} surface="wood" radius={0.026} />
        {[0.55, 1.12, 1.69].map((y, index) => (
          <group key={y} position={[0, y, 0.18]}>
            <Box size={[0.99, 0.07, 0.37]} position={[0, -0.035, 0]} color="#805665" surface="wood" />
            <group scale={0.78}><Books position={[-0.38, 0, 0]} count={6} seed={index + 24} /></group>
          </group>
        ))}
      </group>
      <Crate position={[-1.83, 0, 0.42]} size={0.46} color="#684953" />
    </OnWall>
  );
}

function SeanceRoom({ metadata }: { metadata: DanielDoor }) {
  const [seance] = useState(() => makeSeance());
  const [mirrorSeen, setMirrorSeen] = useState(false);
  const [opened, setOpened] = useState<Keepsake[]>([]);
  const [collected, setCollected] = useState<Keepsake[]>([]);
  const [slots, setSlots] = useState<(Keepsake | null)[]>(() => stations.map(() => null));
  const [failed, setFailed] = useState(false);
  const puzzle = usePuzzle(door.number, { door: metadata, items: keepsakes, par, ownLock: true });
  const callingOrder = seance.guestOrder.map((guest, index) => `${stations[index]} ${guest.name}`).join(' · ');
  const reflectionsBySign = [...seance.reflections].sort((a, b) => symbols.indexOf(a.symbol) - symbols.indexOf(b.symbol));
  const photosRead = spirits.filter((guest) => puzzle.journal.some(({ title }) => title === guest.name)).length;
  const filled = slots.filter(Boolean).length;

  function getNextStep() {
    if (!puzzle.journal.some(({ title }) => title === 'Lenora’s calling order')) return 'Read Lenora’s séance journal on the east table for the order of the four guests.';
    if (collected.length < keepsakeIds.length) return `Open the east cabinet drawers and select the keepsakes inside (${collected.length} of ${keepsakeIds.length} collected).`;
    if (!mirrorSeen) return 'Inspect the black mirror above the east table. It lists a keepsake beside each zodiac sign.';
    if (photosRead < spirits.length) return `Read the zodiac signs on the guest photographs by the south séance table (${photosRead} of ${spirits.length} read).`;
    if (filled < stations.length) return `For each stand’s guest, find their zodiac sign in the mirror and place the listed keepsake (${filled} of ${stations.length} filled).`;
    return 'Ring the witness bell in the middle of the south table to test the arrangement.';
  }

  function place(index: number, item: Keepsake) {
    if (puzzle.solved || slots[index] || !puzzle.inventory.includes(item)) return;
    setSlots((current) => current.map((object, i) => i === index ? item : object));
    puzzle.removeItem(item);
    puzzle.close();
    setFailed(false);
  }

  function takeBack(index: number) {
    const item = slots[index];
    if (!item || puzzle.solved) return;
    setSlots((current) => current.map((object, i) => i === index ? null : object));
    puzzle.addItem(item);
    puzzle.hold(item);
    puzzle.close();
    setFailed(false);
  }

  function submit() {
    if (puzzle.solved || puzzle.locked || slots.includes(null)) return;
    sfx('ding');
    if (matchesSeance(seance, slots)) {
      puzzle.solve();
    } else {
      puzzle.fail('');
      setFailed(true);
    }
  }

  function inspect(id: string) {
    const drawer = keepsakeIds.find((item) => drawerId(item) === id);
    if (drawer) {
      setOpened((current) => current.includes(drawer) ? current.filter((item) => item !== drawer) : [...current, drawer]);
      puzzle.close();
      return true;
    }

    const keepsake = keepsakeIds.find((item) => keepsakeId(item) === id);
    if (keepsake && opened.includes(keepsake) && !collected.includes(keepsake)) {
      setCollected((current) => [...current, keepsake]);
      puzzle.addItem(keepsake);
      puzzle.close();
      return true;
    }

    if (id === 'journal') puzzle.note('Lenora’s calling order', callingOrder);
    if (id === 'mirror') {
      setMirrorSeen(true);
      puzzle.note('Zodiac signs in the black mirror', reflectionsBySign.map(({ item, symbol }) => `${symbol} appears on the ${keepsakes[item].label.toLowerCase()}.`).join(' '));
    }
    const stand = stations.findIndex((_, index) => stationId(index) === id);
    const held = keepsakeIds.find((item) => item === puzzle.inHand);
    if (stand !== -1 && !slots[stand] && held && !puzzle.solved) {
      place(stand, held);
      return true;
    }
    return false;
  }

  const availableObjects = objects.filter(({ id }) => !id.startsWith('keepsake-') || opened.some(
    (item) => keepsakeId(item) === id && !collected.includes(item),
  ));
  const notes: Record<string, NotePaper> = Object.fromEntries(objects.filter(({ id }) => noteIds.has(id)).map(({ id, title, text }) => {
    const guest = spirits.find((spirit) => photoId(spirit) === id);
    return [id, {
      headline: title,
      text: guest ? `Zodiac seal: ${guest.symbol}.\n\n${text}` : text,
      signature: guest || id === 'desk-notes' ? 'Lenora Vale' : undefined,
      color: linen,
    }];
  }));
  const mirrorLines = mirrorSeen
    ? reflectionsBySign.map(({ item, symbol }) => `${symbol}: ${keepsakes[item].label}`)
    : ['THE BLACK MIRROR', 'Look closer'];

  const widgets = {
    journal: () => (
      <>
        <p>Lenora’s calling order</p>
        <ol className={ui.orderList}>
          {seance.guestOrder.map((guest, index) => <li key={guest.name}><b>{stations[index]}</b><span>{guest.name}</span></li>)}
        </ol>
        <p>Each number names the guest for that stand. Read their zodiac sign on the south-wall photograph, then find the keepsake listed beside that sign in the mirror.</p>
      </>
    ),
    mirror: () => (
      <>
        <p>Find the zodiac sign from a guest’s photograph. Use the keepsake listed beside that sign.</p>
        <ul className={ui.orderList} aria-label="Zodiac signs and their keepsakes">
          {reflectionsBySign.map(({ item, symbol }) => (
            <li key={symbol}><span><strong>{symbol}</strong></span> {keepsakes[item].label}</li>
          ))}
        </ul>
        <p>You can review the zodiac signs and calling order in the room menu’s Journal.</p>
      </>
    ),
    seal: () => <p>{filled} of {stations.length} stands filled. Ring the witness bell at the south séance table to test the seal.</p>,
    'witness-bell': () => (
      <>
        <p role="status">{failed ? 'The seal held. Recheck each stand’s guest in Lenora’s journal, then match their zodiac sign to a keepsake in the mirror. Select a stand to lift its keepsake.' : `Ring once all ${stations.length} stands are filled (${filled} placed).`}</p>
        <button type="button" className={ui.primary} disabled={slots.includes(null)} onClick={submit}>Ring witness bell</button>
      </>
    ),
    ...Object.fromEntries(stations.map((station, index) => [stationId(index), () => {
      const item = slots[index];
      return item ? (
        <button type="button" className={ui.secondary} onClick={() => takeBack(index)}>Lift {keepsakes[item].label.toLowerCase()}</button>
      ) : (
        <>
          <p>Stand {station}</p>
          <div className={ui.row}>
            {keepsakeIds.filter((id) => puzzle.inventory.includes(id)).map((id) => (
              <button key={id} type="button" className={ui.tile} onClick={() => place(index, id)}>Place {keepsakes[id].label.toLowerCase()}</button>
            ))}
          </div>
          {puzzle.inventory.length === 0 && <p>Find the keepsakes in Lenora’s cabinet.</p>}
        </>
      );
    }])),
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={availableObjects}
      objective={objective}
      nextStep={getNextStep()}
      hints={hints}
      par={par}
      successText="The last echo leaves the glass. The brass seal falls quiet, and the door opens onto an empty hall."
      intercept={inspect}
      notes={notes}
      widgets={widgets}
      scene={
        <>
          <RoomLights color="#ffebd5" intensity={9} />
          <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0.22]} size={[3.7, 3.1]} color="#613f56" border="#b08b68" />} />
          <ExitDoor
            solved={puzzle.solved}
            color="#584353"
            frame="#58404b"
            bar={false}
            lock={
              <Target id="seal" position={[-0.48, 0.34, 0]} inspect={puzzle.select}>
                <Box size={[0.78, 0.21, 0.06]} position={[0, 0, 0]} color={brass} radius={0.02} />
                {stations.map((station, index) => (
                  <Sign key={station} lines={[station]} position={[(index - 1.5) * 0.18, 0, 0.035]} width={0.14} height={0.12} bg={slots[index] ? '#cda76d' : '#58424d'} fg={slots[index] ? '#2e2329' : linen} basic />
                ))}
              </Target>
            }
          />
          <OnWall dir="North">
            <Sign lines={['THE LAST SÉANCE', puzzle.solved ? 'THE SEAL IS BROKEN' : 'LEAVE THE SEAL UNDISTURBED']} position={[0, 3.43, 0.045]} width={2.35} height={0.43} bg="#4b3648" fg={linen} font="Georgia" basic />
            <Target id="lenora" position={[-1.32, 1.85, 0.08]} inspect={puzzle.select}>
              <Portrait draw={lenoraPortrait} caption="Lenora Vale" width={0.62} />
            </Target>
            <Table position={[1.35, 0, 0.47]} size={[0.7, 0.6]} height={0.82} color={wood} />
            <Candlestick position={[1.23, 0.855, 0.52]} height={0.34} />
            <Candlestick position={[1.48, 0.855, 0.52]} height={0.22} />
            <Crate position={[2.22, 0, 0.39]} size={0.51} color="#664855" />
          </OnWall>
          <OnWall dir="East">
            <Sign lines={['LENORA VALE · PRIVATE CABINET']} position={[0, 3.25, 0.055]} width={2.56} height={0.24} bg="#4b3648" fg={linen} font="Georgia" basic />
            <Target id="mirror" position={[-0.85, 2.12, 0.1]} inspect={puzzle.select} focus={[1.35, 1.12]}>
              <MirrorGlass revealed={mirrorSeen} lines={mirrorLines} />
            </Target>
            <Table position={[-0.85, 0, 0.5]} size={[1.2, 0.72]} height={0.84} color={wood} />
            <Target id="journal" position={[-0.87, 0.99, 0.68]} inspect={puzzle.select}>
              <Box size={[0.64, 0.39, 0.058]} position={[0, 0, 0]} color="#694353" rotation={[-0.78, 0, 0]} radius={0.016} />
              <Sign lines={['JOURNAL', 'LENORA VALE']} position={[0, 0.028, 0.028]} width={0.55} height={0.31} bg={linen} fg="#4a3043" font="Georgia" rotation={[-0.78, 0, 0]} basic />
            </Target>
            <Drawers inspect={puzzle.select} opened={opened} collected={collected} />
            <Crate position={[1.92, 0, 0.45]} size={0.58} color="#664855" />
          </OnWall>
          <SouthTable inspect={puzzle.select} slots={slots} />
          <WritingDesk inspect={puzzle.select} />
        </>
      }
    />
  );
}

export function LegacySeance() {
  return <SeanceRoom key={guestSignsKey} metadata={legacyDoor} />;
}

export default function LastSeance() {
  return <SeanceRoom key={guestSignsKey} metadata={door} />;
}

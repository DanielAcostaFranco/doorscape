'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MeshBasicMaterial } from 'three';
import { Gramophone, RockingChair } from '@/doors/team/door-21/decor';
import { getVolume, isMuted, sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive } from '@/game/rooms/daniel-theme/engine/interact';
import { viewStore } from '@/game/rooms/daniel-theme/engine/store';
import {
  Box, ExitDoor, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette, type Vec3,
} from '@/game/rooms/daniel-theme/kit';
import { Books, Crate, DeskLamp, Newspaper, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import dossier from '../dossier.module.css';
import {
  deskRecords, door, fileId, files, hints, legacyDoor, makeArchive, matchesArchive,
  objects, objective, otherSide, sides, walls,
  type Archive, type Cylinder, type FileId, type SealSettings,
} from './room';

const palette: Palette = {
  wall: '#3b3538',
  line: '#63565a',
  band: '#211e22',
  stripe: '#8d6661',
  floor: '#29272a',
  ceiling: '#302d30',
  pattern: 'panels',
  wallSurface: 'plaster',
  bandSurface: 'wood',
  floorSurface: 'concrete',
};

const paper = '#d7c5a6';
const ink = '#30252a';
const brass = '#a98c68';
const par: [number, number] = [300, 720];

const paintFissures: Draw = (ctx, w, h) => {
  const paths = [
    [[0.07, 0], [0.14, 0.17], [0.29, 0.24], [0.23, 0.4], [0.45, 0.58], [0.51, 0.83], [0.68, 1]],
    [[0.29, 0.24], [0.47, 0.19], [0.61, 0.29], [0.75, 0.27], [0.99, 0.42]],
    [[0.45, 0.58], [0.34, 0.7], [0.29, 0.97]],
    [[0.23, 0.4], [0.13, 0.5], [0, 0.48]],
    [[0.51, 0.83], [0.64, 0.78], [0.84, 0.84]],
  ];
  ctx.lineJoin = 'round';
  paths.forEach((path, index) => {
    ctx.beginPath();
    path.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x * w, y * h) : ctx.lineTo(x * w, y * h));
    ctx.lineWidth = w * (index === 0 ? 0.014 : 0.006);
    ctx.strokeStyle = index === 0 ? '#30282cbb' : '#312a2db3';
    ctx.stroke();
  });
};

const paintRoots: Draw = (ctx, w, h) => {
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const x = (i + 0.5) / 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, 0);
    ctx.bezierCurveTo(x * w, h * 0.12, (1 - x) * w, h * 0.48, x * w, h * (0.98 - i * 0.077));
    ctx.lineWidth = w * (0.028 - i * 0.0026);
    ctx.strokeStyle = i % 2 ? '#514035' : '#473a34';
    ctx.stroke();
  }
};

const sigils: Record<FileId, Draw> = {
  eye: (ctx) => {
    ctx.moveTo(15, 50); ctx.quadraticCurveTo(50, 8, 85, 50); ctx.quadraticCurveTo(50, 92, 15, 50);
    ctx.moveTo(60, 50); ctx.arc(50, 50, 10, 0, Math.PI * 2);
  },
  thorn: (ctx) => {
    ctx.moveTo(24, 82); ctx.quadraticCurveTo(67, 65, 73, 16);
    ctx.moveTo(46, 68); ctx.lineTo(27, 43); ctx.lineTo(58, 53);
    ctx.moveTo(64, 44); ctx.lineTo(55, 20); ctx.lineTo(71, 29);
  },
  bell: (ctx) => {
    ctx.moveTo(24, 66); ctx.quadraticCurveTo(34, 58, 35, 40);
    ctx.bezierCurveTo(35, 17, 65, 17, 65, 40); ctx.quadraticCurveTo(66, 58, 76, 66);
    ctx.closePath(); ctx.moveTo(57, 76); ctx.arc(50, 76, 7, 0, Math.PI);
  },
  key: (ctx) => {
    ctx.moveTo(53, 34); ctx.arc(39, 34, 14, 0, Math.PI * 2);
    ctx.moveTo(47, 46); ctx.lineTo(72, 77); ctx.lineTo(79, 72);
    ctx.moveTo(66, 68); ctx.lineTo(73, 62);
  },
};

function Sigil({ id, position, size = 0.28 }: { id: FileId; position: Vec3; size?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.scale(w / 100, h / 100);
    ctx.beginPath();
    ctx.arc(50, 50, 46, 0, Math.PI * 2);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.strokeStyle = brass;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = paper;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    sigils[id](ctx, w, h);
    ctx.stroke();
  }, [id]);
  return <Picture draw={draw} position={position} width={size} height={size} transparent basic resolution={512} />;
}

const tornNotice: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#bcab91';
  ctx.beginPath();
  ctx.moveTo(w * 0.03, h * 0.04);
  ctx.lineTo(w * 0.97, h * 0.01);
  ctx.lineTo(w * 0.98, h * 0.91);
  ctx.lineTo(w * 0.81, h * 0.95);
  ctx.lineTo(w * 0.72, h * 0.88);
  ctx.lineTo(w * 0.63, h * 0.98);
  ctx.lineTo(w * 0.16, h * 0.94);
  ctx.lineTo(w * 0.11, h * 0.81);
  ctx.lineTo(w * 0.025, h * 0.85);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `bold ${h * 0.16}px Georgia`;
  ctx.fillStyle = ink;
  ctx.fillText('DUPLICATES', w / 2, h * 0.33, w * 0.82);
  ctx.fillText('RETAIN BOTH', w / 2, h * 0.6, w * 0.82);
};

function DriedPlant({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.18, 0.123, 0.26, 12]} />
        <meshStandardMaterial color="#6e5147" />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.159, 0.159, 0.015, 12]} />
        <meshStandardMaterial color="#3a2d2a" />
      </mesh>
      {[-0.51, -0.27, -0.04, 0.21, 0.45].map((slope, i) => (
        <group key={slope} position={[i * 0.028 - 0.056, 0.269, 0]} rotation={[i % 2 ? 0.32 : -0.24, 0, slope]}>
          <Box position={[0, 0.22 + i * 0.016, 0]} size={[0.017, 0.44 + i * 0.032, 0.017]} color="#746b48" />
          <mesh position={[0.043, 0.34 + i * 0.032, 0]} rotation={[0, 0, 0.85]} scale={[0.035, 0.096, 0.017]}>
            <sphereGeometry args={[1, 9, 6]} />
            <meshStandardMaterial color={i % 2 ? '#777654' : '#8a7f5e'} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Fluorescent({ position }: { position: Vec3 }) {
  const tube = useRef<MeshBasicMaterial>(null);
  const motionOK = useRef(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { motionOK.current = !preference.matches; };
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);
  useFrame(({ clock }) => {
    if (!tube.current) return;
    const time = clock.elapsedTime;
    // A slow sag in the tube's glow, with no room-wide flashes.
    const sag = motionOK.current ? Math.pow((1 + Math.sin(time * 0.67) * Math.sin(time * 1.2)) / 2, 5) : 0;
    tube.current.color.setRGB(0.79 - sag * 0.23, 0.77 - sag * 0.23, 0.66 - sag * 0.18);
  });
  return (
    <group position={position}>
      <Box position={[0, 0, 0]} size={[1.55, 0.17, 0.14]} color="#453c43" />
      <mesh position={[0, -0.005, 0.08]}>
        <planeGeometry args={[1.35, 0.084]} />
        <meshBasicMaterial ref={tube} color="#ddd8c4" />
      </mesh>
    </group>
  );
}

function FilingCabinet({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box position={[0, 0.88, 0]} size={[0.69, 1.76, 0.57]} color="#4f5754" surface="brushed" radius={0.025} />
      {['TRANSFER', 'RETURNS', 'SEALED', 'EMPTY'].map((label, index) => (
        <group key={label} position={[0, 1.55 - index * 0.43, 0.3]}>
          <Box position={[0, 0, 0]} size={[0.6, 0.36, 0.046]} color="#686c63" surface="brushed" radius={0.01} />
          <Sign position={[0, 0.067, 0.025]} width={0.3} height={0.084} lines={[label]} bg={paper} fg={ink} basic />
          <Box position={[0, -0.061, 0.05]} size={[0.21, 0.037, 0.05]} color={brass} radius={0.006} />
        </group>
      ))}
    </group>
  );
}

function Ledger({ position, color = '#534344' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <Box position={[0, 0.044, 0]} size={[0.43, 0.088, 0.33]} color={color} surface="wood" radius={0.008} />
      <Box position={[0.004, 0.044, 0.015]} size={[0.4, 0.052, 0.315]} color="#a7967d" />
      <Box position={[0, 0.08, 0]} size={[0.44, 0.022, 0.337]} color={color} />
      <Sign position={[0, 0.096, 0]} rotation={[-Math.PI / 2, 0, 0]} width={0.31} height={0.17} lines={['██████', 'REDACTED']} bg={paper} fg={ink} basic />
    </group>
  );
}

function boxPosition(archive: Archive, id: FileId, shifted: boolean) {
  const { destination } = archive[id];
  return shifted ? destination : otherSide(destination);
}

function useShelfShift() {
  const [shifted, setShifted] = useState(false);
  useEffect(() => {
    const east = walls.findIndex((wall) => wall.id === 'east');
    const wallAt = () => ((viewStore.get().turn % walls.length) + walls.length) % walls.length;
    let last = wallAt();
    return viewStore.subscribe(() => {
      const now = wallAt();
      if (last === east && now !== east) setShifted(true);
      last = now;
    });
  }, []);
  return shifted;
}

function FilingShelves({ archive, shifted }: { archive: Archive; shifted: boolean }) {
  return (
    <Interactive id="shelves" position={[0, 1.85, 0.44]} sound="wood">
      <Box position={[0, -0.36, -0.28]} size={[2.16, 2.96, 0.22]} color="#413631" surface="wood" />
      <Sign position={[0, 1.26, 0.02]} width={1.95} height={0.28} lines={['TRANSFER SHELVES']} bg={ink} fg={paper} font="Georgia" basic />
      <Box position={[0, -0.36, -0.02]} size={[0.07, 2.86, 0.5]} color="#574440" surface="wood" />
      {sides.map((side, i) => (
        <Sign key={side} position={[i === 0 ? -0.51 : 0.51, 0.98, 0.032]} width={0.88} height={0.2} lines={[side.toUpperCase()]} bg={paper} fg={ink} basic />
      ))}
      {files.map((file, index) => {
        const y = 0.57 - index * 0.57;
        return (
          <group key={file.id} position={[0, y, 0]}>
            <Box position={[0, -0.2, -0.01]} size={[2.08, 0.08, 0.53]} color="#584641" surface="wood" />
            <group position={[boxPosition(archive, file.id, shifted) === 'Left' ? -0.52 : 0.52, 0, -0.018]}>
              <Box position={[0, 0, 0]} size={[0.75, 0.29, 0.38]} color={file.color} surface="plaster" radius={0.01} />
              <Box position={[0, 0.15, 0]} size={[0.8, 0.044, 0.42]} color={file.color} surface="plaster" radius={0.006} />
              <Sigil id={file.id} position={[-0.2, 0.013, 0.197]} size={0.14} />
              <Sign position={[0.066, 0.012, 0.196]} width={0.34} height={0.134} lines={[file.name.toUpperCase()]} bg={paper} fg={ink} basic />
            </group>
          </group>
        );
      })}
    </Interactive>
  );
}

function SealPanel({ settings, solved }: { settings: SealSettings; solved: boolean }) {
  const configured = files.filter(({ id }) => settings[id]).length;
  return (
    <Interactive id="seal" position={[1.36, 1.57, 0.12]} sound="metal" disabled={solved}>
      <Box position={[0, 0, 0]} size={[0.99, 1.34, 0.19]} color="#66534b" surface="brushed" radius={0.038} />
      <Box position={[0, 0, 0.11]} size={[0.9, 1.23, 0.054]} color={ink} surface="brushed" radius={0.016} />
      <Sign position={[0, 0.48, 0.14]} width={0.79} height={0.22} lines={['ARCHIVE SEAL']} bg={ink} fg={paper} font="Georgia" basic />
      {files.map((file, i) => {
        const setting = settings[file.id];
        const x = i % 2 ? 0.21 : -0.21;
        const y = i < 2 ? 0.19 : -0.20;
        return (
          <group key={file.id} position={[x, y, 0.155]}>
            <Sign position={[0, 0.133, -0.01]} width={0.38} height={0.1} lines={[file.control]} bg={ink} fg={paper} basic />
            {file.settings.length === 2
              ? <Box position={[0, -0.016, 0]} rotation={[0, setting === 'Pass' ? 0.22 : -0.22, 0]} size={[0.23, 0.145, 0.072]} color={setting ? file.color : brass} radius={0.015} />
              : <mesh position={[0, -0.016, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.11, 0.12, 0.082, 24]} />
                <meshStandardMaterial color={setting ? file.color : brass} />
              </mesh>}
            <Sign position={[0, -0.016, 0.069]} width={0.16} height={0.092} lines={[setting || '–']} bg={ink} fg={paper} basic />
          </group>
        );
      })}
      <Sign position={[0, -0.48, 0.15]} width={0.76} height={0.145} lines={[solved ? 'RELEASED' : `${configured} / ${files.length} SET`]} bg={ink} fg={paper} basic />
    </Interactive>
  );
}

function Scene({ archive, shifted, settings, solved, cylinder }: { archive: Archive; shifted: boolean; settings: SealSettings; solved: boolean; cylinder: Cylinder | null }) {
  const recording = cylinder && files.find((file) => file.id === cylinder.id);
  return (
    <>
      <RoomLights color="#f2e2d4" intensity={10} />
      <RoomShell palette={palette} floorDecor={
        <>
          <Picture draw={paintFissures} position={[0, 0.008, 0.12]} rotation={[-Math.PI / 2, 0, 0.22]} width={5.45} height={5.14} transparent basic />
          <Picture draw={paintFissures} position={[-2.55, 0.009, -2.15]} rotation={[-Math.PI / 2, 0, 2.46]} width={2.45} height={2.17} transparent basic />
        </>
      } />
      <ExitDoor solved={solved} color="#514346" frame="#7c6561" />
      <OnWall dir="North">
        <Fluorescent position={[0, 3.51, 0.25]} />
        <WallClock position={[-1.36, 2.32, 0.095]} hour={11} minute={49} />
        <Picture draw={paintRoots} position={[-2.36, 2.77, 0.015]} width={1.24} height={2.44} transparent basic />
        <Picture draw={paintFissures} position={[2.38, 2.66, 0.025]} width={1.68} height={2.36} transparent basic />
        <Sign position={[-1.42, 1.51, 0.035]} rotation={[0, 0, 0.045]} width={0.77} height={0.43} lines={['LOWER ARCHIVE', 'STAFF ACCESS']} bg={paper} fg={ink} basic />
        <Crate position={[-2.15, 0, 0.47]} size={0.56} color="#624b40" />
        <Crate position={[2.19, 0, 0.53]} size={0.54} rotation={[0, -0.17, 0]} color="#57463e" />
        <DriedPlant position={[2.79, 0, 0.59]} scale={0.85} />
        <SealPanel settings={settings} solved={solved} />
      </OnWall>
      <OnWall dir="East">
        <FilingShelves archive={archive} shifted={shifted} />
        <FilingCabinet position={[-1.53, 0, 0.36]} />
        <FilingCabinet position={[1.54, 0, 0.36]} />
        <Ledger position={[-1.54, 1.76, 0.37]} />
        <Shelf position={[1.88, 2.24, 0]} width={1.13}>
          <Books position={[-0.47, 0, -0.04]} count={6} seed={15} />
        </Shelf>
        <Sign position={[-1.9, 2.33, 0.033]} rotation={[0, 0, -0.07]} width={0.56} height={0.67} lines={['QUARANTINE', 'BOXES ONLY']} bg="#b19a86" fg={ink} basic />
        <Crate position={[2.21, 0, 0.49]} size={0.38} color="#5a4940" />
        <Picture draw={paintFissures} position={[-2.61, 1.43, 0.026]} width={1.22} height={2.72} transparent basic />
      </OnWall>
      <OnWall dir="South">
        <Fluorescent position={[0, 3.43, 0.25]} />
        <Sign position={[0, 2.86, 0.045]} width={1.94} height={0.27} lines={['ELIAS WREN · TRANSFER DESK']} bg={ink} fg={paper} font="Georgia" basic />
        <Picture draw={paintFissures} position={[-1.86, 2.85, 0.018]} width={1.34} height={1.98} transparent basic />
        <Table position={[0, 0, 0.69]} size={[3.08, 0.94]} height={1.02} color="#5d4238" />
        <Interactive id="phonograph" position={[-0.64, 1.02, 0.76]} sound="metal">
          <Gramophone position={[0, 0, 0]} />
          <mesh position={[0, 0.215, 0.09]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={cylinder ? [0.057, 0.057, 0.26, 20] : [0.021, 0.021, 0.28, 12]} />
            <meshStandardMaterial color={cylinder ? '#372b33' : brass} />
          </mesh>
          <Sign position={[0, -0.088, 0.43]} width={0.8} height={0.15} lines={[recording && cylinder ? `${recording.name.toUpperCase()} · ${cylinder.side.toUpperCase()}` : 'PHONOGRAPH']} bg={ink} fg={paper} basic />
        </Interactive>
        <Interactive id="memo" position={[-0.57, 2.25, 0.045]} sound="paper">
          <Sign position={[0, 0, 0]} width={0.95} height={0.5} lines={['SOCIETY MEMO', 'FIRST SIGHTING']} bg={paper} fg={ink} basic />
        </Interactive>
        <Interactive id="margin" position={[0.64, 2.16, 0.045]} rotation={[0, 0, -0.08]} sound="paper">
          <Sign position={[0, 0, 0]} width={0.89} height={0.49} lines={['WREN', 'PRIVATE NOTE']} bg="#b9a488" fg={ink} font="Georgia" basic />
        </Interactive>
        <DeskLamp position={[1.17, 1.02, 0.47]} />
        <Ledger position={[0.63, 1.02, 0.76]} color="#65584d" />
        <Newspaper position={[0.25, 1.032, 0.69]} headline="ARCHIVE CLOSED" body="Caretaker reports a second set of footsteps." rotation={[-Math.PI / 2, 0, 0.2]} width={0.39} />
        <Crate position={[1.76, 0, 0.43]} size={0.42} color="#654b40" />
        <RockingChair position={[-2.03, 0, 0.75]} rotation={[0, 0.26, 0]} />
      </OnWall>
      <OnWall dir="West">
        <Picture draw={paintRoots} position={[2.67, 2.66, 0.024]} width={1.1} height={2.43} transparent basic />
        <FilingCabinet position={[-1.82, 0, 0.37]} />
        <Ledger position={[-1.84, 1.76, 0.38]} />
        <Shelf position={[1.91, 1.4, 0]} width={0.99}>
          <Books position={[-0.37, 0, -0.04]} count={5} seed={16} />
        </Shelf>
        <DriedPlant position={[2.2, 0, 0.48]} />
        <Picture draw={tornNotice} position={[1.94, 2.23, 0.037]} rotation={[0, 0, 0.035]} width={0.66} height={0.52} transparent basic />
        <Box position={[0, 1.7, 0.075]} size={[2.6, 2.6, 0.15]} color="#4b3b36" surface="wood" radius={0.02} />
        <Interactive id="wiring" position={[0, 2.61, 0.165]} sound="paper">
          <Sign position={[0, 0, 0]} width={2.21} height={0.41} lines={['SOCIETY WIRING CHART']} bg={ink} fg={paper} font="Georgia" basic />
        </Interactive>
        {files.map((file, index) => (
          <Interactive key={file.id} id={fileId(file)} position={[index % 2 ? 0.57 : -0.57, index < 2 ? 1.89 : 1.05, 0.165]} sound="paper">
            <Box position={[0, 0, 0]} size={[0.98, 0.68, 0.031]} color={file.color} radius={0.013} />
            <Sigil id={file.id} position={[-0.28, 0.132, 0.022]} size={0.23} />
            <Sign position={[0.111, 0.132, 0.021]} width={0.56} height={0.22} lines={[file.name.toUpperCase(), file.record.toUpperCase()]} bg={ink} fg={paper} basic />
            {sides.map((side, i) => (
              <Sign key={side} position={[(i - 0.5) * 0.44, -0.138, 0.025]} width={0.4} height={0.19} lines={[`${side.toUpperCase()} COPY`]} bg={paper} fg={ink} basic />
            ))}
          </Interactive>
        ))}
      </OnWall>
    </>
  );
}

function ArchiveRoom({ metadata }: { metadata: typeof door }) {
  const puzzle = usePuzzle(door.number, { door: metadata, par });
  const [archive] = useState(makeArchive);
  const shifted = useShelfShift();
  const [cylinder, setCylinder] = useState<Cylinder | null>(null);
  const [transcript, setTranscript] = useState<{ cylinder: Cylinder; text: string } | null>(null);
  const [settings, setSettings] = useState<SealSettings>({});
  const [failed, setFailed] = useState(false);
  const { selectedId } = puzzle;
  const tallyRead = puzzle.journal.some(({ title }) => title === 'Transfer shelves after the shift');
  const foliosRead = files.filter(({ name }) => puzzle.journal.some(({ title }) => title === `${name} folios`)).length;
  const smudgeRecovered = puzzle.journal.some(({ title }) => title === 'Recovered cylinder setting');
  const readyToTest = files.every(({ id }) => settings[id]);

  function getNextStep() {
    if (!shifted) return 'Read Wren’s penciled note on the south desk. Visit the east shelves, then turn to a different wall.';
    if (!tallyRead) return 'Return to the east shelves and inspect them. Their tally shows where each box moved.';
    if (foliosRead < files.length) return `Read the west folios. For each name, use the copy from the box’s new shelf (${foliosRead} of ${files.length} folios read).`;
    if (!smudgeRecovered) return 'Queue the smudged west folio copy’s recording, then play it at the south phonograph.';
    if (!readyToTest) return 'Use the west wiring chart to enter each authentic folio’s setting on the matching north control.';
    return 'Select Test archive seal on the north panel. You can revise any entry if the seal holds.';
  }

  function recordClue(id: string) {
    if (id === 'memo' || id === 'margin') puzzle.note(deskRecords[id].title, deskRecords[id].text);
    if (id === 'shelves' && shifted) {
      puzzle.note('Transfer shelves after the shift', files.map((file) => `${file.name}: ${boxPosition(archive, file.id, false)} → ${boxPosition(archive, file.id, true)}`).join(' · '));
    }
    const file = files.find((entry) => id === fileId(entry));
    if (file) {
      const copies = sides.map((side) => {
        const copy = archive[file.id].copies[side];
        return `${side} copy: ${copy.smudged ? 'setting smudged' : `setting ${copy.setting}`}`;
      });
      puzzle.note(`${file.name} folios`, copies.join(' · '));
    }
    if (id === 'wiring') puzzle.note('Society wiring chart', files.map((file) => `${file.name} → ${file.control}`).join(' · '));
    return false;
  }

  useEffect(() => {
    if (selectedId !== 'phonograph') return;
    return () => window.speechSynthesis?.cancel();
  }, [selectedId]);

  function playCylinder() {
    if (!cylinder) return;
    const file = files.find((entry) => entry.id === cylinder.id)!;
    const copy = archive[file.id].copies[cylinder.side];
    const genuine = cylinder.side === archive[file.id].destination;
    const text = genuine
      ? `Wren speaking. ${file.name} folio, ${cylinder.side} copy. At the north seal, set ${file.control} to ${copy.setting}.`
      : `${file.name} folio, ${cylinder.side} copy. This is the first-sighting duplicate. It has no valid setting for the seal. Play the recording for the box’s new shelf.`;
    setTranscript({ cylinder, text });
    if (genuine && copy.smudged) puzzle.note('Recovered cylinder setting', `At the north seal, set ${file.control} to ${copy.setting}.`);
    sfx('scratch');
    if (isMuted() || getVolume() === 0 || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    window.speechSynthesis.cancel();
    const clip = new SpeechSynthesisUtterance(text);
    clip.lang = 'en-US';
    clip.rate = 0.84;
    clip.pitch = genuine ? 0.76 : 0.97;
    clip.volume = getVolume();
    window.speechSynthesis.speak(clip);
  }

  function updateSetting(id: FileId, setting: string) {
    setSettings((current) => ({ ...current, [id]: setting }));
    setFailed(false);
    sfx('switch');
  }

  function testSeal() {
    if (!shifted || !readyToTest) return;
    if (matchesArchive(archive, settings)) puzzle.solve();
    else {
      setFailed(true);
      puzzle.fail('');
    }
  }

  const widgets = {
    shelves: () => (
      <>
        <h3 className={dossier.heading}>Transfer tally</h3>
        <p>{shifted ? 'Old shelf → new shelf. Use the new shelf to choose the west-wall copy.' : 'First positions. Turn away and return to see where the boxes moved.'}</p>
        <ul className={ui.orderList}>
          {files.map((file) => (
            <li key={file.id}>
              <span>{file.name}</span>
              {shifted ? `${boxPosition(archive, file.id, false)} → ` : ''}{boxPosition(archive, file.id, shifted)}
            </li>
          ))}
        </ul>
      </>
    ),
    ...Object.fromEntries(Object.entries(deskRecords).map(([id, record]) => [id, () => (
      <section className={dossier.record}>
        <small>{record.author}</small>
        <h3>{record.title}</h3>
        <blockquote>{record.text}</blockquote>
      </section>
    )])),
    ...Object.fromEntries(files.map((file) => [
      fileId(file),
      () => (
        <>
          <h3 className={dossier.heading}>{file.name} folios · {file.record}</h3>
          <p>Use the shelf tally to choose the matching copy and read its setting.</p>
          {sides.map((side) => {
            const copy = archive[file.id].copies[side];
            const isQueued = cylinder?.id === file.id && cylinder.side === side;
            return (
              <section className={dossier.record} key={side} data-queued={isQueued}>
                <h3>{side} copy</h3>
                <dl className={dossier.fields}>
                  <div><dt>Setting</dt><dd>{copy.smudged ? 'Smudged' : copy.setting}</dd></div>
                </dl>
                <button type="button" className={ui.tile} aria-pressed={isQueued} onClick={() => setCylinder({ id: file.id, side })}>
                  Queue {side} recording
                </button>
              </section>
            );
          })}
          {cylinder?.id === file.id && <p role="status">{cylinder.side} recording queued at the south phonograph.</p>}
        </>
      ),
    ])),
    phonograph: () => (
      <>
        <h3 className={dossier.heading}>Phonograph</h3>
        <p>{cylinder
          ? `${files.find((file) => file.id === cylinder.id)?.name} · ${cylinder.side} recording`
          : 'Queue a recording from a west-wall folio.'}</p>
        {cylinder && <button type="button" className={ui.primary} onClick={playCylinder}>Play recording</button>}
        {transcript && cylinder?.id === transcript.cylinder.id && cylinder.side === transcript.cylinder.side &&
          <div className={dossier.record} role="status"><small>Recording transcript</small><blockquote>{transcript.text}</blockquote></div>}
      </>
    ),
    wiring: () => (
      <>
        <ul className={ui.orderList}>{files.map((file) => <li key={file.id}><span>{file.name}</span> {file.control}</li>)}</ul>
        <p>Enter each authentic folio’s setting on the matching north-panel control.</p>
        <p>The room menu’s Journal keeps the shelf tally, folio copies, and recovered answer.</p>
      </>
    ),
    seal: () => (
      <>
        {!shifted ? (
          <p>Visit the east transfer shelves, turn away, and return to see the second shelf reading.</p>
        ) : (
          <p>Choose a setting for each control. You can edit any entry before testing the seal.</p>
        )}
        {files.map((file) => (
          <label className={`${dossier.record} ${dossier.sealSetting}`} key={file.id}>
            <span>{file.control}</span>
            <select
              className={ui.tile}
              aria-label={`${file.control} setting`}
              value={settings[file.id] ?? ''}
              onChange={(event) => updateSetting(file.id, event.target.value)}
            >
              <option value="">Choose</option>
              {file.settings.map((setting) => <option key={setting} value={setting}>{setting}</option>)}
            </select>
          </label>
        ))}
        <button type="button" className={ui.primary} disabled={!shifted || !readyToTest} onClick={testSeal}>Test archive seal</button>
        {failed && <p role="status">The seal held. Check each setting against the copy for its box’s new shelf, then edit your entries here.</p>}
      </>
    ),
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      nextStep={getNextStep()}
      hints={hints}
      par={par}
      successText="The seal records Wren’s second entries. On the desk, the spare signature fades from the register."
      scene={<Scene archive={archive} shifted={shifted} settings={settings} solved={puzzle.solved} cylinder={cylinder} />}
      intercept={recordClue}
      widgets={widgets}
    />
  );
}

// Start a fresh round if Fast Refresh is replacing the previous seal controls.
const sealVersion = 'settings-only';
export function LegacyArchive() { return <ArchiveRoom key={sealVersion} metadata={legacyDoor} />; }
export default function HiddenArchive() { return <ArchiveRoom key={sealVersion} metadata={door} />; }

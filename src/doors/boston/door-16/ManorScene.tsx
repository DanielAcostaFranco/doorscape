'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import type { MeshBasicMaterial } from 'three';
import { Candle, RockingChair, Vase } from '@/doors/team/door-21/decor';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { Interactive, Openable } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, Table, type Palette, type Vec3 } from '@/game/rooms/daniel-theme/kit';
import { Books, Crate, DeskLamp, Newspaper, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { portraitId, timeLabel, witnesses, type Witness, type WitnessId } from './room';

const palette: Palette = {
  wall: '#34323a', line: '#59545d', band: '#211f26', stripe: '#8a6b71',
  floor: '#29272d', ceiling: '#2b2930', pattern: 'panels',
  wallSurface: 'plaster', bandSurface: 'wood', floorSurface: 'wood',
};
const wood = '#59434a';
const trim = '#866866';
const brass = '#a78a63';
const paper = '#d9cbb5';
const ink = '#352b35';

const drawFloor: Draw = (ctx, w, h) => {
  const plank = w / 15;
  for (let i = 0; i < 15; i++) {
    const x = i * plank;
    const g = ctx.createLinearGradient(x, 0, x + plank, 0);
    g.addColorStop(0, '#3b3033');
    g.addColorStop(0.2, i % 3 === 0 ? '#6c5554' : '#5b484b');
    g.addColorStop(0.95, i % 3 === 1 ? '#594548' : '#675151');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, plank + 1, h);
    ctx.strokeStyle = '#3c303387';
    ctx.lineWidth = 1.5;
    for (let j = 0; j < 4; j++) {
      const y = ((j * h / 4) + (i % 3) * h / 14) % h;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + plank, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + plank * 0.6, y + 7); ctx.quadraticCurveTo(x + plank * 0.5, y + 50, x + plank * 0.74, y + 90); ctx.stroke();
    }
  }
};

const drawRain: Draw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#192432'); g.addColorStop(0.74, '#4a5670'); g.addColorStop(1, '#272a3e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#242d40';
  ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.8);
  ctx.bezierCurveTo(w * 0.18, h * 0.54, w * 0.38, h * 0.95, w * 0.66, h * 0.76);
  ctx.quadraticCurveTo(w * 0.86, h * 0.6, w, h * 0.78); ctx.lineTo(w, h); ctx.fill();
  for (let i = 0; i < 95; i++) {
    const x = ((i * 61) % 101) * w / 100;
    const y = ((i * 37) % 97) * h / 97;
    ctx.strokeStyle = i % 6 === 0 ? '#c6d5e77d' : '#a3b9d844';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 2 - i % 7, y + h * (0.05 + (i % 5) * 0.018)); ctx.stroke();
  }
  ctx.strokeStyle = '#d3dfed85';
  ctx.beginPath(); ctx.moveTo(w * 0.76, h * 0.19); ctx.lineTo(w * 0.62, h * 0.37);
  ctx.lineTo(w * 0.7, h * 0.5); ctx.lineTo(w * 0.58, h * 0.72); ctx.stroke();
};

const drawPassage: Draw = (ctx, w, h) => {
  const light = ctx.createRadialGradient(w * 0.52, h * 0.32, 0, w * 0.5, h * 0.48, h * 0.62);
  light.addColorStop(0, '#6f687e');
  light.addColorStop(1, '#1c1725');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#28222e';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(w * 0.42, h * 0.24); ctx.lineTo(w * 0.42, h * 0.55); ctx.lineTo(0, h); ctx.fill();
  ctx.fillStyle = '#35303d';
  ctx.beginPath();
  ctx.moveTo(w, 0); ctx.lineTo(w * 0.61, h * 0.24); ctx.lineTo(w * 0.61, h * 0.55); ctx.lineTo(w, h); ctx.fill();
  ctx.strokeStyle = '#97838380';
  ctx.strokeRect(w * 0.42, h * 0.24, w * 0.19, h * 0.31);
  ctx.fillStyle = '#4b4046';
  ctx.beginPath();
  ctx.moveTo(0, h); ctx.lineTo(w * 0.42, h * 0.54);
  ctx.lineTo(w * 0.61, h * 0.54); ctx.lineTo(w, h); ctx.fill();
  ctx.strokeStyle = '#a18d8258';
  for (let i = 0; i < 6; i++) {
    const depth = (i / 5) ** 2;
    const y = h * (0.56 + depth * 0.43);
    ctx.beginPath(); ctx.moveTo(w * (0.4 - 0.4 * depth), y);
    ctx.lineTo(w * (0.63 + 0.37 * depth), y); ctx.stroke();
  }
  ctx.fillStyle = '#292129';
  for (let i = 0; i < 4; i++) {
    const depth = (i / 3) ** 1.5;
    const x = w * (i % 2 ? 0.58 : 0.45);
    const y = h * (0.62 + depth * 0.34);
    ctx.beginPath();
    ctx.ellipse(x, y, w * (0.03 + depth * 0.025), h * (0.009 + depth * 0.013), i % 2 ? -0.2 : 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
};

function StormGlow() {
  const glass = useRef<MeshBasicMaterial>(null);
  const reduced = useRef(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { reduced.current = query.matches; };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  useFrame(({ clock }) => {
    if (!glass.current) return;
    const phase = (clock.elapsedTime + 3) % 10;
    glass.current.opacity = reduced.current ? 0.05 : 0.025 + 0.27 * Math.exp(-((phase - 4) ** 2) / 0.13);
  });
  return (
    <mesh position={[0, 0, 0.034]}>
      <planeGeometry args={[1.88, 1.47]} />
      <meshBasicMaterial ref={glass} color="#c7d8ee" transparent opacity={0.05} depthWrite={false} />
    </mesh>
  );
}

function Portrait({ witness, accepted }: { witness: Witness; accepted: boolean }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.scale(w / 100, h / 120);
    const g = ctx.createRadialGradient(48, 42, 5, 52, 57, 74);
    g.addColorStop(0, '#777481'); g.addColorStop(1, '#242132');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 100, 120);
    ctx.fillStyle = witness.clothes;
    ctx.beginPath(); ctx.ellipse(50, 113, 33, 27, 0, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = '#c6b8ad';
    ctx.beginPath(); ctx.moveTo(35, 88); ctx.lineTo(65, 88); ctx.lineTo(52, 112); ctx.closePath(); ctx.fill();
    ctx.fillStyle = witness.tone;
    ctx.fillRect(44, 65, 13, 29);
    ctx.fillStyle = witness.hair;
    ctx.beginPath(); ctx.ellipse(49, 48, 22, witness.id === 'marian' ? 31 : 24, 0.07, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = witness.tone;
    ctx.beginPath(); ctx.ellipse(51, 56, 16, 22, -0.08, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = witness.hair;
    ctx.beginPath(); ctx.moveTo(34, 50); ctx.quadraticCurveTo(27, 28, 49, 26); ctx.quadraticCurveTo(67, 25, 69, 47);
    ctx.quadraticCurveTo(55, 44, 49, 36); ctx.quadraticCurveTo(45, 45, 34, 50); ctx.fill();
    ctx.fillStyle = '#312633';
    ctx.fillRect(41, 54, 4, 1.8); ctx.fillRect(55, 54, 4, 1.8); ctx.fillRect(46, 68, 9, 1.3);
    if (witness.id === 'felix') {
      ctx.fillStyle = '#453c36'; ctx.fillRect(29, 32, 42, 4); ctx.fillRect(36, 24, 28, 9);
    }
    if (witness.id === 'marian') {
      ctx.strokeStyle = '#b2aaa1';
      ctx.strokeRect(38, 50, 11, 8); ctx.strokeRect(53, 50, 11, 8);
      ctx.beginPath(); ctx.moveTo(49, 54); ctx.lineTo(53, 54); ctx.stroke();
    }
    if (witness.id === 'ruth') {
      ctx.fillStyle = '#d0ad7c';
      ctx.beginPath(); ctx.ellipse(51, 91, 4.6, 5.8, 0, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = '#6e534e';
      ctx.beginPath(); ctx.ellipse(51, 91, 2.4, 3.4, 0, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.strokeStyle = '#c9a475a6';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(4, 4, 92, 112);
    ctx.strokeRect(7, 7, 86, 106);
  }, [witness]);
  return (
    <Framed position={[0, 0, 0]} width={0.71} height={0.97} color={accepted ? '#c9a376' : trim}>
      <Picture draw={draw} position={[0, 0.075, 0]} width={0.65} height={0.8} basic resolution={384} />
      <Sign position={[0, -0.36, 0.013]} width={0.64} height={0.21} lines={[witness.name, witness.role]} bg={accepted ? '#e8c18a' : paper} fg={ink} font="Georgia" basic />
    </Framed>
  );
}

function ClockBoard({ clockTimes, solved, opened }: { clockTimes: (number | null)[]; solved: boolean; opened: boolean }) {
  return (
    <Interactive id="clocks" position={[1.31, 1.76, 0.10]} sound="metal" disabled={solved}>
      <Box size={[0.96, 1.61, 0.16]} position={[0, 0, 0]} color={wood} surface="wood" radius={0.04} />
      <Sign position={[0, 0.65, 0.09]} width={0.86} height={0.17} lines={[opened ? 'RELEASED' : solved ? 'USE EXIT KEY ON PADLOCK' : 'THREE-CLOCK SEAL']} bg={ink} fg={paper} font="Georgia" basic />
      {clockTimes.map((time, i) => {
        const y = 0.34 - 0.46 * i;
        return (
          <group key={i} position={[0, y, 0.09]}>
            <group position={[-0.235, 0, 0]} scale={0.61}>
              <WallClock position={[0, 0, 0]} hour={time === null ? 12 : Math.floor(time / 60)} minute={time === null ? 0 : time % 60} />
            </group>
            <Sign position={[0.19, 0, 0.013]} width={0.44} height={0.24} lines={['I'.repeat(i + 1), time === null ? '—' : timeLabel(time)]} bg={ink} fg={paper} basic />
          </group>
        );
      })}
    </Interactive>
  );
}

function Window({ changed }: { changed: boolean }) {
  return (
    <Interactive id="window" position={[0, 2.26, 0.07]} sound="glass">
      <Framed position={[0, 0, 0]} width={1.97} height={1.56} color={trim}>
        <Picture draw={drawRain} position={[0, 0, 0.005]} width={1.88} height={1.47} basic resolution={512} />
        <StormGlow />
        <Box position={[0, 0, 0.059]} size={[0.07, 1.56, 0.055]} color={wood} />
        <Box position={[0, 0, 0.058]} size={[1.95, 0.064, 0.055]} color={wood} />
        <Box position={[0, -0.77, 0.09]} size={[2.11, 0.085, 0.22]} color={trim} surface="wood" />
      </Framed>
      <Box position={[0, 0.85, 0.1]} size={[2.65, 0.05, 0.075]} color={brass} radius={0.015} />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (changed && side === -1 ? 0.82 : 1.13), 0, 0.15]} rotation={[0, 0, side * 0.055]}>
          {[-0.17, 0, 0.17].map((x, i) => <Box key={x} position={[x, -i * 0.024, 0]} size={[0.19, 1.59, 0.06]} color={i % 2 ? '#665067' : '#594357'} surface="fabric" radius={0.035} />)}
          <Box position={[0, -0.25, 0.042]} size={[0.55, 0.06, 0.05]} color={brass} />
        </group>
      ))}
      {changed && <Sign position={[0.43, -0.67, 0.13]} rotation={[0, 0, -0.09]} width={0.6} height={0.14} lines={['WATCHMAN']} bg={paper} fg={ink} basic />}
    </Interactive>
  );
}

function Coat({ changed, keyTaken }: { changed: boolean; keyTaken: boolean }) {
  return (
    <Interactive id="coat" position={[-1.13, 1.95, 0.12]} sound="leather">
      <Box position={[0, 0.76, -0.035]} size={[0.81, 0.18, 0.11]} color={trim} surface="wood" radius={0.025} />
      <group rotation={[0, 0, changed ? -0.08 : 0.05]}>
        <Box position={[0, -0.05, 0.07]} size={[0.59, 1.27, 0.17]} color="#667077" surface="fabric" radius={0.067} />
        {[-1, 1].map((side) => (
          <group key={side}>
            <Box position={[side * 0.34, 0.03, 0.053]} rotation={[0, 0, side * 0.21]} size={[0.21, 0.98, 0.16]} color="#555e64" surface="fabric" radius={0.047} />
            <Box position={[side * 0.105, 0.39, 0.159]} rotation={[0, 0, side * 0.28]} size={[0.1, 0.52, 0.043]} color="#7f8581" surface="fabric" radius={0.015} />
          </group>
        ))}
        <Box position={[0, -0.1, 0.16]} size={[0.047, 0.73, 0.06]} color="#454652" />
        <Box position={[0.174, -0.22, 0.173]} rotation={[0, 0, changed ? -0.18 : 0]} size={[0.19, 0.13, 0.065]} color="#4d5862" surface="fabric" radius={0.015} />
        {changed && !keyTaken && (
          <group position={[0.162, -0.154, 0.227]} rotation={[0, 0, -0.38]}>
            <mesh position={[0, 0.047, 0]}><torusGeometry args={[0.038, 0.009, 8, 18]} /><meshStandardMaterial color={brass} /></mesh>
            <Box position={[0, -0.014, 0]} size={[0.02, 0.073, 0.02]} color={brass} />
            <Box position={[0.018, -0.044, 0]} size={[0.036, 0.02, 0.02]} color={brass} />
          </group>
        )}
      </group>
    </Interactive>
  );
}

function Telephone({ changed }: { changed: boolean }) {
  return (
    <Interactive id="phone" position={[0.51, 1.065, 0.83]} sound="plastic">
      <Box position={[0, 0.105, 0]} size={[0.63, 0.21, 0.48]} color="#30303b" radius={0.065} />
      <mesh position={[0, 0.218, 0.074]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.026, 24]} /><meshStandardMaterial color={brass} />
      </mesh>
      <mesh position={[0, 0.234, 0.074]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.073, 0.073, 0.013, 24]} /><meshStandardMaterial color={ink} />
      </mesh>
      <group position={changed ? [-0.27, 0.06, 0.28] : [0, 0.29, -0.066]} rotation={changed ? [0, 0.31, -0.11] : [0, 0, 0]}>
        <Box position={[0, 0, 0]} size={[0.57, 0.085, 0.085]} color="#423941" radius={0.03} />
        {[-0.24, 0.24].map((x) => <Box key={x} position={[x, -0.034, 0]} size={[0.133, 0.142, 0.149]} color="#35303b" radius={0.034} />)}
      </group>
      <Sign position={[0.1, 0.079, 0.246]} width={0.34} height={0.08} lines={[changed ? 'CONNECTED' : 'DISCONNECTED']} bg={paper} fg={ink} basic />
    </Interactive>
  );
}

function Notebook({ id, position, diary = false, open = true }: { id: string; position: Vec3; diary?: boolean; open?: boolean }) {
  return (
    <Interactive id={id} position={position} sound="paper">
      <Box position={[0, -0.122, -0.085]} size={[open ? 0.63 : 0.36, 0.073, 0.24]} color={wood} surface="wood" radius={0.013} />
      <group rotation={[-1.05, 0, diary ? -0.13 : 0.08]}>
        <Box position={[0, 0, 0]} size={[open ? 0.86 : 0.49, 0.48, 0.06]} color={diary ? '#714248' : '#4e5364'} surface="leather" radius={0.023} />
        {open ? (
          <>
            {[-0.206, 0.206].map((x) => (
              <Sign key={x} position={[x, 0, 0.039]} width={0.4} height={0.435}
                lines={x < 0 ? [diary ? 'EYEWITNESS' : 'FIRST PASS', '────────', '────────'] : [diary ? 'PASSAGE SEEN' : 'VERIFIED', '────────', '────────']}
                bg={paper} fg={ink} font="Georgia" basic />
            ))}
            {diary
              ? <Box position={[0.28, -0.18, 0.041]} rotation={[0, 0, 0.21]} size={[0.15, 0.03, 0.006]} color="#99595a" radius={0.008} />
              : <Sign position={[0, -0.242, 0.05]} width={0.76} height={0.102} lines={['DETECTIVE’S NOTEBOOK']} bg={ink} fg={paper} font="Georgia" basic />}
          </>
        ) : <Sign position={[0, 0.03, 0.039]} width={0.37} height={0.18} lines={['DIARY']} bg="#74464d" fg={paper} font="Georgia" basic />}
      </group>
    </Interactive>
  );
}

function DeskDrawer({ open, onUse }: { open: boolean; onUse: (item: string) => boolean }) {
  return (
    <Interactive id="drawer" position={[0.54, 0.84, 1.13]} onUse={onUse} sound="wood">
      <Box position={[0, -0.003, -0.19]} size={[1.08, 0.28, 0.47]} color="#3c303a" surface="wood" />
      <Openable open={open} kind="drawer" amount={0.29}>
        <Box position={[0, -0.085, -0.15]} size={[0.94, 0.055, 0.4]} color={wood} surface="wood" />
        <Box position={[0, 0, 0.025]} size={[1, 0.22, 0.09]} color={trim} surface="wood" radius={0.015} />
        <Box position={[0, 0.047, 0.084]} size={[0.22, 0.037, 0.046]} color={brass} radius={0.012} />
        <Sign position={[0, -0.037, 0.073]} width={0.61} height={0.10} lines={['EVIDENCE DRAWER']} bg={ink} fg={paper} basic />
        {open && (
          <>
            <Sign position={[-0.2, 0.027, -0.151]} rotation={[-Math.PI / 2, 0, 0.1]} width={0.44} height={0.21} lines={['HOUSEHOLD REGISTER']} bg={paper} fg={ink} basic />
            <group position={[0.21, 0.016, -0.172]} rotation={[0, -0.27, 0]}>
              <Box position={[0, -0.012, 0]} size={[0.36, 0.03, 0.21]} color="#63555d" surface="fabric" />
              <Box position={[0.055, 0.008, -0.04]} size={[0.22, 0.04, 0.05]} color="#34303b" radius={0.009} />
              <Box position={[-0.078, 0.008, 0.011]} rotation={[0, -0.37, 0]} size={[0.065, 0.044, 0.142]} color="#634953" radius={0.012} />
              <Sign position={[0.068, 0.028, 0.048]} rotation={[-Math.PI / 2, 0, 0]} width={0.16} height={0.06} lines={['SEALED']} bg={paper} fg={ink} basic />
            </group>
          </>
        )}
      </Openable>
    </Interactive>
  );
}

function Candlestick({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.041, 0]}><cylinderGeometry args={[0.1, 0.13, 0.082, 16]} /><meshStandardMaterial color={brass} /></mesh>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.036, 0.061, 0.17, 12]} /><meshStandardMaterial color={brass} /></mesh>
      <Candle position={[0, 0.23, 0]} height={0.22} />
    </group>
  );
}

function Passage({ open }: { open: boolean }) {
  return (
    <group>
      <Box position={[0, 1.25, 0.02]} size={[0.86, 2.5, 0.06]} color="#514450" surface="wood" radius={0.015} />
      <Box position={[0, 1.24, 0.058]} size={[0.72, 2.36, 0.025]} color="#262431" />
      {open && (
        <>
          <Picture draw={drawPassage} position={[0, 1.24, 0.076]} width={0.69} height={2.29} basic resolution={384} />
          <Sign position={[0, 2.55, 0.085]} width={0.89} height={0.18} lines={['STUDY PASSAGE']} bg={ink} fg={paper} font="Georgia" basic />
        </>
      )}
      <Openable open={open} kind="hinge" amount={-1.1} position={[-0.37, 0, 0.085]}>
        <Box position={[0.365, 1.24, 0]} size={[0.74, 2.36, 0.11]} color="#585265" surface="wood" radius={0.01} />
        <Sign position={[0.365, 1.8, 0.062]} width={0.715} height={1.2} lines={[]} bg="#565773" basic />
        <Sign position={[0.365, 0.63, 0.062]} width={0.715} height={1.13} lines={[]} bg="#32334c" basic />
        <Box position={[0.365, 1.197, 0.066]} size={[0.74, 0.041, 0.014]} color={palette.stripe} />
      </Openable>
    </group>
  );
}

export function ManorScene({ eastChanged, southChanged, keyTaken, drawerOpen, onUseKey, witness, clockTimes, solved, opened }: {
  eastChanged: boolean; southChanged: boolean; keyTaken: boolean; drawerOpen: boolean;
  onUseKey: (item: string) => boolean; witness: WitnessId | null; clockTimes: (number | null)[]; solved: boolean; opened: boolean;
}) {
  return (
    <>
      <RoomLights color="#d9e4ef" intensity={12} />
      <RoomShell palette={palette} floorDecor={
        <>
          <Picture draw={drawFloor} position={[0, 0.002, 0]} width={7.98} height={7.98} rotation={[-Math.PI / 2, 0, 0]} resolution={512} basic />
          <Rug position={[0, 0.004, 0.35]} size={[3.6, 2.7]} color="#4f384e" border="#8f6e70" />
        </>
      } />
      <ExitDoor solved={solved} color="#574450" frame="#8a6b71" />
      <OnWall dir="North">
        <ClockBoard clockTimes={clockTimes} solved={solved} opened={opened} />
        <Framed position={[-1.47, 2.17, 0.063]} width={1.04} height={0.53} color={trim}>
          <Sign position={[0, 0, 0.012]} width={1.04} height={0.53} lines={['BLACKWOOD INQUEST', 'NOTEBOOK · WEST GALLERY']} bg={paper} fg={ink} font="Georgia" basic />
        </Framed>
        <Shelf position={[-1.49, 1.18, 0]} width={1.01}>
          <Candlestick position={[0.06, 0, -0.13]} />
          <Candlestick position={[-0.28, 0, -0.12]} />
        </Shelf>
        <Crate position={[-2.36, 0, 0.51]} size={0.58} color="#715858" />
        <Crate position={[2.37, 0, 0.51]} size={0.46} color="#65515a" />
      </OnWall>
      <OnWall dir="East">
        <Sign position={[0.54, 2.93, 0.057]} width={1.68} height={0.25} lines={['ELEANOR’S PRIVATE STUDY']} bg={ink} fg={paper} font="Georgia" basic />
        <Coat changed={eastChanged} keyTaken={keyTaken} />
        <Table position={[0.51, 0, 0.68]} size={[2.18, 0.97]} height={1.05} color={wood} />
        <DeskDrawer open={drawerOpen} onUse={onUseKey} />
        <Telephone changed={eastChanged} />
        <DeskLamp position={[1.31, 1.05, 0.48]} />
        <Newspaper position={[-0.22, 1.095, 0.68]} width={0.37} rotation={[-Math.PI / 2, 0, -0.21]} headline="MANOR SEALED" body="Detective orders a new statement." />
        <RockingChair position={[2.04, 0, 0.68]} rotation={[0, -0.26, 0]} />
        <Crate position={[-2.07, 0, 0.5]} size={0.49} color="#65505a" />
      </OnWall>
      <OnWall dir="South">
        <Window changed={southChanged} />
        <Table position={[0.26, 0, 0.64]} size={[1.84, 0.83]} height={1.02} color={wood} />
        <Notebook id="diary" position={[0.49, 1.20, 0.79]} diary open={southChanged} />
        <Candlestick position={[-0.34, 1.02, 0.49]} />
        <Crate position={[-1.76, 0, 0.53]} size={0.56} color="#775f5c" />
        <Vase position={[1.86, 0, 0.49]} color="#84736e" flowers={false} />
        {[-0.26, 0.13, 0.3].map((tilt) => (
          <group key={tilt} position={[1.86, 0.31, 0.49]} rotation={[0, 0, tilt]}>
            <Box position={[0, 0.29, 0]} size={[0.019, 0.64, 0.019]} color="#80745a" />
            <mesh position={[0.05, 0.44, 0]} rotation={[0, 0, -0.58]} scale={[0.035, 0.113, 0.02]}><sphereGeometry args={[1, 10, 7]} /><meshStandardMaterial color="#848267" /></mesh>
          </group>
        ))}
      </OnWall>
      <OnWall dir="West">
        <Interactive id="passage" position={[-1.98, 0, 0.085]} sound="metal" disabled={!witness}>
          <Passage open={!!witness} />
        </Interactive>
        {witnesses.map((person, i) => (
          <Interactive key={person.id} id={portraitId(person.id)} position={[(i - 1) * 0.87, 2.17, 0.065]} sound="wood">
            <Portrait witness={person} accepted={person.id === witness} />
          </Interactive>
        ))}
        <Table position={[0, 0, 0.57]} size={[2.1, 0.76]} height={1.03} color={wood} />
        <Notebook id="notebook" position={[0, 1.21, 0.77]} />
        <Candlestick position={[-0.72, 1.03, 0.47]} />
        <Candlestick position={[0.72, 1.03, 0.47]} />
        <Shelf position={[1.84, 1.72, 0]} width={0.88}>
          <Books position={[-0.32, 0, -0.05]} count={5} seed={16} />
        </Shelf>
        <Newspaper position={[1.84, 2.5, 0.033]} width={0.57} rotation={[0, 0, 0.08]} headline="BLACKWOOD INQUEST" body="Who saw the final hour?" />
        <Crate position={[1.9, 0, 0.43]} size={0.45} color="#6a535b" />
        <Framed position={[0, 2.94, 0.066]} width={1.96} height={0.23} color={trim}>
          <Sign position={[0, 0, 0.012]} width={1.96} height={0.23} lines={['BLACKWOOD HOUSEHOLD']} bg={ink} fg={paper} font="Georgia" basic />
        </Framed>
      </OnWall>
    </>
  );
}

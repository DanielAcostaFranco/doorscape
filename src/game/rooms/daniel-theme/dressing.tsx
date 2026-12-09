'use client';

import { useState, type ReactNode } from 'react';
import type { WallDirection } from './types';
import { fitFont, type Draw } from './canvasTexture';
import { Interactive, Openable } from './engine/interact';
import { Mat } from './engine/materials';
import { Box, Framed, OnWall, Picture, Sign, type Vec3 } from './kit';
import { BallProp, Books, Cone, Crate, Dumbbell, Helmet, Kettlebell, Pennant, Plant, Shelf, Sneaker, SportsBag, TeamPoster, Towel, TrashCan, Trophy, WaterBottle } from './props';
import { JerseyModel } from './jersey';

/* ------------------------------------------------------------------ */
/* Furniture and clutter                                               */
/* ------------------------------------------------------------------ */

/** A plain wooden chair. Seat at 0.45 m; faces +z unless rotated. */
export function Chair({ position, rotation, color = '#7b5232', seat = '#c8433b' }: { position: Vec3; rotation?: Vec3; color?: string; seat?: string }) {
  return (
    <group position={position} rotation={rotation}>
      {[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([x, z]) => <Box key={`${x}${z}`} size={[0.04, 0.45, 0.04]} position={[x, 0.225, z]} color={color} surface="wood" />)}
      <Box size={[0.44, 0.05, 0.44]} position={[0, 0.47, 0]} color={seat} surface="fabric" radius={0.02} />
      <Box size={[0.44, 0.5, 0.04]} position={[0, 0.76, -0.2]} color={color} surface="wood" radius={0.02} />
    </group>
  );
}

/** A desk against the wall: top at 0.75 m, 1.3 x 0.6. */
export function Desk({ position, rotation, color = '#8a5a34', children }: { position: Vec3; rotation?: Vec3; color?: string; children?: ReactNode }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[1.3, 0.05, 0.6]} position={[0, 0.725, 0]} color={color} surface="wood" radius={0.01} />
      {[-0.6, 0.6].map((x) => <Box key={x} size={[0.05, 0.7, 0.55]} position={[x, 0.35, 0]} color={color} surface="wood" />)}
      <Box size={[1.15, 0.3, 0.02]} position={[0, 0.55, -0.26]} color={color} surface="wood" />
      <group position={[0, 0.75, 0]}>{children}</group>
    </group>
  );
}

function screenDraw(kind: 'login' | 'game' | 'chart' | 'static' | 'score' | 'news', accent: string): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#1b2433'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (kind === 'login') {
      ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(w / 2, h * 0.32, h * 0.13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f4efe0'; ctx.fillRect(w * 0.25, h * 0.58, w * 0.5, h * 0.12);
      ctx.fillStyle = '#1b2433'; fitFont(ctx, 'PASSWORD', w * 0.4, h * 0.08); ctx.fillText('• • • • ?', w / 2, h * 0.64, w * 0.45);
    } else if (kind === 'game') {
      ctx.fillStyle = '#3fae5a'; ctx.fillRect(0, h * 0.75, w, h * 0.25);
      ctx.fillStyle = accent; ctx.fillRect(w * 0.2, h * 0.55, w * 0.08, h * 0.2);
      ctx.fillStyle = '#f2d23a'; [0.45, 0.6, 0.75].forEach((x) => { ctx.beginPath(); ctx.arc(w * x, h * 0.45, h * 0.04, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#f4efe0'; fitFont(ctx, 'LEVEL 3', w * 0.4, h * 0.1); ctx.fillText('LEVEL 3', w / 2, h * 0.15, w * 0.9);
    } else if (kind === 'chart') {
      [0.3, 0.55, 0.4, 0.8, 0.65].forEach((v, i) => { ctx.fillStyle = i % 2 ? accent : '#9fd2ff'; ctx.fillRect(w * (0.12 + i * 0.16), h * (0.9 - v * 0.7), w * 0.1, h * v * 0.7); });
    } else if (kind === 'score') {
      ctx.fillStyle = '#f4efe0'; fitFont(ctx, 'HOME 2 - 1 AWAY', w * 0.85, h * 0.18); ctx.fillText('HOME 2 - 1 AWAY', w / 2, h * 0.45, w * 0.9);
      ctx.fillStyle = accent; ctx.fillRect(w * 0.1, h * 0.7, w * 0.8, h * 0.06);
    } else if (kind === 'news') {
      ctx.fillStyle = accent; ctx.fillRect(0, h * 0.72, w, h * 0.16);
      ctx.fillStyle = '#f4efe0'; fitFont(ctx, 'BREAKING NEWS', w * 0.8, h * 0.11); ctx.fillText('BREAKING NEWS', w / 2, h * 0.8, w * 0.9);
      ctx.fillStyle = '#9fd2ff'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.38, h * 0.18, 0, Math.PI * 2); ctx.fill();
    } else {
      for (let i = 0; i < 160; i += 1) { ctx.fillStyle = i % 2 ? '#c9ced6' : '#5a6270'; ctx.fillRect(((i * 37) % 97) / 97 * w, ((i * 53) % 89) / 89 * h, w * 0.04, h * 0.02); }
    }
  };
}

type Screen = Parameters<typeof screenDraw>[0];

/** A laptop that opens and closes. Sits on a surface at y = 0. */
export function Laptop({ id, position, rotation, screen = 'login', accent = '#2d8fd8' }: { id: string; position: Vec3; rotation?: Vec3; screen?: Screen; accent?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Interactive id={id} position={position} rotation={rotation} onSelect={() => setOpen((v) => !v)} sound="plastic">
      <Box size={[0.36, 0.02, 0.25]} position={[0, 0.01, 0]} color="#9aa3ad" metal={0.25} radius={0.005} />
      <group position={[0, 0.02, -0.12]} rotation={[open ? -1.85 : -0.02, 0, 0]}>
        <Box size={[0.36, 0.25, 0.012]} position={[0, 0, 0.125]} rotation={[Math.PI / 2, 0, 0]} color="#9aa3ad" metal={0.25} radius={0.005} />
        {open && <Picture draw={screenDraw(screen, accent)} position={[0, 0.007, 0.125]} rotation={[-Math.PI / 2, 0, 0]} width={0.32} height={0.21} basic />}
      </group>
    </Interactive>
  );
}

/** A TV on a low cabinet; click to switch it on and off. Floor-standing. */
export function TVCabinet({ id, position, rotation, screen = 'news', accent = '#c8433b', color = '#5a3a24' }: { id: string; position: Vec3; rotation?: Vec3; screen?: Screen; accent?: string; color?: string }) {
  const [on, setOn] = useState(false);
  return (
    <group position={position} rotation={rotation}>
      <Box size={[1.3, 0.5, 0.42]} position={[0, 0.25, 0]} color={color} surface="wood" radius={0.02} />
      {[-0.32, 0.32].map((x) => <Box key={x} size={[0.6, 0.4, 0.02]} position={[x, 0.25, 0.21]} color={color} surface="wood" radius={0.01} />)}
      <Interactive id={id} position={[0, 0.5, 0]} onSelect={() => setOn((v) => !v)} sound="switch">
        <Box size={[0.25, 0.04, 0.16]} position={[0, 0.02, 0]} color="#1f1f1f" />
        <Box size={[0.04, 0.12, 0.04]} position={[0, 0.08, 0]} color="#1f1f1f" />
        <Box size={[1.0, 0.6, 0.05]} position={[0, 0.44, 0]} color="#1a1a1a" radius={0.015} />
        {on
          ? <Picture draw={screenDraw(screen, accent)} position={[0, 0.44, 0.027]} width={0.92} height={0.52} basic />
          : <Box size={[0.92, 0.52, 0.005]} position={[0, 0.44, 0.026]} color="#2a3038" metal={0.2} rough={0.3} />}
      </Interactive>
    </group>
  );
}

/** A floor lamp you can switch on. */
export function FloorLamp({ id, position, color = '#e8c26a' }: { id: string; position: Vec3; color?: string }) {
  const [on, setOn] = useState(true);
  return (
    <Interactive id={id} position={position} onSelect={() => setOn((v) => !v)} sound="switch">
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.16, 0.18, 0.04, 20]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
      <mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.015, 0.015, 1.55, 8]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.13, 0.22, 0.28, 20, 1, true]} /><meshStandardMaterial color={color} emissive={on ? color : '#000000'} emissiveIntensity={on ? 0.6 : 0} side={2} /></mesh>
    </Interactive>
  );
}

/** A two-seat sofa; seat at 0.42 m. */
export function Sofa({ position, rotation, color = '#2d63c8', children }: { position: Vec3; rotation?: Vec3; color?: string; children?: ReactNode }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[1.6, 0.3, 0.75]} position={[0, 0.27, 0]} color={color} surface="fabric" radius={0.06} />
      <Box size={[1.6, 0.5, 0.2]} position={[0, 0.62, -0.28]} color={color} surface="fabric" radius={0.06} />
      {[-0.75, 0.75].map((x) => <Box key={x} size={[0.18, 0.5, 0.75]} position={[x, 0.37, 0]} color={color} surface="fabric" radius={0.06} />)}
      {[-0.5, 0.5].map((x) => [-0.3, 0.3].map((z) => <Box key={`${x}${z}`} size={[0.05, 0.12, 0.05]} position={[x, 0.06, z]} color="#2a2420" />))}
      <group position={[0, 0.42, 0.05]}>{children}</group>
    </group>
  );
}

/** A stack of folded clothes (t-shirts, towels). Rests on y = 0. */
export function FoldedClothes({ position, rotation, colors = ['#c8433b', '#f2f2f2', '#2d63c8'] }: { position: Vec3; rotation?: Vec3; colors?: string[] }) {
  return (
    <group position={position} rotation={rotation}>
      {colors.map((c, i) => <Box key={i} size={[0.34, 0.07, 0.26]} position={[(i % 2) * 0.015, 0.035 + i * 0.07, 0]} color={c} surface="fabric" radius={0.02} />)}
    </group>
  );
}

/** A coat rack with a separate peg for each shirt. */
export function CoatRack({ position, shirts = [{ color: '#c8433b', name: 'HOME', number: 9 }, { color: '#2d63c8', name: 'AWAY', number: 4 }] }: { position: Vec3; shirts?: { color: string; name: string; number: number }[] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.25, 0.28, 0.04, 20]} /><meshStandardMaterial color="#5a3a24" /></mesh>
      <mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.025, 0.03, 1.85, 10]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
      <mesh position={[0, 1.88, 0]}><sphereGeometry args={[0.05, 12, 10]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
      <Box size={[Math.max(0.12, (shirts.length - 1) * 0.6 + 0.12), 0.05, 0.05]} position={[0, 1.7, 0.03]} color="#6b4a2f" surface="wood" radius={0.015} />
      {shirts.map((s, i) => {
        const x = (i - (shirts.length - 1) / 2) * 0.6;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 1.7, 0.11]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.018, 0.018, 0.18, 10]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
            <mesh position={[0, 1.7, 0.2]}><sphereGeometry args={[0.025, 10, 8]} /><meshStandardMaterial color="#6b4a2f" /></mesh>
            <group position={[0, 1.47, 0.18]}>
              <JerseyModel color={s.color} name={s.name} number={s.number} shape="circle" width={0.55} />
            </group>
          </group>
        );
      })}
      <mesh position={[0, 1.8, 0.09]} rotation={[0.2, 0, 0]}><sphereGeometry args={[0.09, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#f2d23a" /></mesh>
    </group>
  );
}

/** An upright pool cue, with its rubber bumper resting at the origin. */
function PoolCue({ position, color }: { position: Vec3; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.021, 0.021, 0.024, 16]} /><Mat surface="rubber" color="#191919" /></mesh>
      <mesh position={[0, 0.31, 0]}><cylinderGeometry args={[0.015, 0.02, 0.572, 16]} /><Mat surface="wood" color={color} /></mesh>
      <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.019, 0.02, 0.3, 16]} /><Mat surface="fabric" color="#28251f" /></mesh>
      {[0.11, 0.45, 0.59].map((y) => (
        <mesh key={y} position={[0, y, 0]}><cylinderGeometry args={[0.019, 0.019, 0.012, 16]} /><meshStandardMaterial color="#d4bd82" metalness={0.6} roughness={0.3} /></mesh>
      ))}
      <mesh position={[0, 1.03, 0]}><cylinderGeometry args={[0.007, 0.015, 0.86, 16]} /><Mat surface="wood" color="#e7c995" /></mesh>
      <mesh position={[0, 1.475, 0]}><cylinderGeometry args={[0.007, 0.007, 0.03, 16]} /><meshStandardMaterial color="#f2ead8" roughness={0.4} /></mesh>
      <mesh position={[0, 1.495, 0]}><cylinderGeometry args={[0.007, 0.007, 0.01, 16]} /><meshStandardMaterial color="#4c91ad" roughness={0.9} /></mesh>
    </group>
  );
}

/** A wardrobe whose doors open to show shirts or a rack of pool cues. Floor-standing, 1.9 m tall. */
export function Wardrobe({ id, position, rotation, color = '#8a5a34', shirts = ['#c8433b', '#f2f2f2', '#2d63c8', '#3fae5a'], poolCues = false, equipment = false, boardGames = false, doorsOutward = false }: { id: string; position: Vec3; rotation?: Vec3; color?: string; shirts?: string[]; poolCues?: boolean; equipment?: boolean; boardGames?: boolean; doorsOutward?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <group position={position} rotation={rotation}>
      {poolCues || equipment || boardGames ? (
        <>
          <Box size={[1.0, 1.9, 0.04]} position={[0, 0.95, -0.23]} color={color} surface="wood" />
          {[-0.48, 0.48].map((x) => <Box key={x} size={[0.04, 1.9, 0.5]} position={[x, 0.95, 0]} color={color} surface="wood" />)}
          {[0.04, 1.86].map((y) => <Box key={y} size={[0.96, 0.08, 0.5]} position={[0, y, 0]} color={color} surface="wood" />)}
          {boardGames ? (
            <>
              {[0.12, 0.68, 1.24].map((y) => <Box key={y} size={[0.92, 0.04, 0.44]} position={[0, y, 0]} color="#926239" surface="wood" />)}
              {[
                ['CHECKMATE', '#293c64'], ['WORD PLAY', '#8c345c'],
                ['TRAIL QUEST', '#346647'], ['DICE DASH', '#994524'],
                ['STAR TRADERS', '#53437c'], ['COLOR MATCH', '#946b20'],
              ].map(([title, boxColor], i) => (
                <group key={title} position={[(i % 2) * 0.035 - 0.02, 0.2 + Math.floor(i / 2) * 0.56 + (i % 2) * 0.12, 0.015]} rotation={[0, i % 2 ? -0.025 : 0.02, 0]}>
                  <Box size={[0.68, 0.11, 0.35]} position={[0, 0, 0]} color="#e4dcc7" surface="paper" radius={0.006} />
                  <Box size={[0.69, 0.085, 0.36]} position={[0, 0.014, 0]} color={boxColor} surface="paper" radius={0.006} />
                  <Sign lines={[title]} position={[0, 0.015, 0.183]} width={0.59} height={0.06} bg={boxColor} fg="#fff6da" />
                </group>
              ))}
            </>
          ) : equipment ? (
            <>
              {[0.12, 0.68, 1.24].map((y) => <Box key={y} size={[0.92, 0.04, 0.44]} position={[0, y, 0]} color="#926239" surface="wood" />)}
              <BallProp position={[0, 1.41, 0.02]} radius={0.15} color="#f4f4f4" kind="soccer" />
              <Cone position={[0, 0.7, 0.02]} />
              <group position={[0, 0.14, 0.02]} scale={0.9}><SportsBag position={[0, 0, 0]} color="#c8433b" /></group>
            </>
          ) : (
            <>
              {[0.14, 1.42].map((y) => <Box key={y} size={[0.86, 0.045, 0.12]} position={[0, y, 0.07]} color="#926239" surface="wood" />)}
              {['#714024', '#45251a', '#956132', '#5a3420'].map((c, i) => <PoolCue key={i} position={[-0.3 + i * 0.2, 0.17, 0.15]} color={c} />)}
            </>
          )}
        </>
      ) : (
        <>
          <Box size={[1.0, 1.9, 0.5]} position={[0, 0.95, 0]} color={color} surface="wood" radius={0.02} />
          <Box size={[0.9, 1.75, 0.02]} position={[0, 0.95, 0.24]} color="#2a2420" />
          <Box size={[0.86, 0.02, 0.02]} position={[0, 1.65, 0.12]} color="#c0c6cf" metal={0.6} />
          {shirts.map((c, i) => <Box key={i} size={[0.05, 0.55, 0.32]} position={[-0.3 + i * 0.2, 1.35, 0.1]} color={c} surface="fabric" radius={0.02} />)}
        </>
      )}
      <Interactive id={id} position={[0, 0, 0.25]} onSelect={() => setOpen((v) => !v)} sound="wood">
        {[-1, 1].map((s) => (
          <Openable key={s} open={open} kind="hinge" amount={s * (doorsOutward ? 1.6 : -1.6)} position={[s * 0.48, 0, 0]}>
            <Box size={[0.47, 1.84, 0.03]} position={[-s * 0.235, 0.95, 0.015]} color={color} surface="wood" radius={0.01} />
            <Box size={[0.03, 0.18, 0.03]} position={[-s * 0.42, 0.95, 0.05]} color="#c9a227" metal={0.6} />
          </Openable>
        ))}
      </Interactive>
    </group>
  );
}

/** A side table with a drawer that opens (empty, of course). Top at 0.6 m. */
export function SideTable({ id, position, rotation, color = '#7b5232', children }: { id: string; position: Vec3; rotation?: Vec3; color?: string; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.55, 0.04, 0.45]} position={[0, 0.58, 0]} color={color} surface="wood" radius={0.01} />
      {[[-0.24, -0.19], [0.24, -0.19], [-0.24, 0.19], [0.24, 0.19]].map(([x, z]) => <Box key={`${x}${z}`} size={[0.04, 0.56, 0.04]} position={[x, 0.28, z]} color={color} surface="wood" />)}
      <Interactive id={id} position={[0, 0.49, 0]} onSelect={() => setOpen((v) => !v)} sound="wood">
        <Openable open={open} kind="drawer" amount={0.3}>
          <Box size={[0.46, 0.12, 0.4]} position={[0, 0, 0]} color={color} surface="wood" radius={0.01} />
          <Box size={[0.08, 0.02, 0.02]} position={[0, 0, 0.21]} color="#c9a227" metal={0.6} />
        </Openable>
      </Interactive>
      <group position={[0, 0.6, 0]}>{children}</group>
    </group>
  );
}

/** A mug; rests on y = 0. */
export function Mug({ position, color = '#f4efe0' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.04, 0.035, 0.1, 16]} /><meshStandardMaterial color={color} /></mesh>
      <mesh position={[0.045, 0.05, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.025, 0.007, 6, 12]} /><meshStandardMaterial color={color} /></mesh>
    </group>
  );
}

/** A cardboard box with a lid that opens (empty). Rests on y = 0. */
export function CardBox({ id, position, rotation, label = 'MISC', size = 0.45 }: { id: string; position: Vec3; rotation?: Vec3; label?: string; size?: number }) {
  const [open, setOpen] = useState(false);
  const draw: Draw = (ctx, w, h) => { ctx.fillStyle = '#c99a5f'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#4a3420'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fitFont(ctx, label, w * 0.8, h * 0.4, 'Arial'); ctx.fillText(label, w / 2, h / 2, w * 0.85); };
  return (
    <Interactive id={id} position={position} rotation={rotation} onSelect={() => setOpen((v) => !v)} sound="paper">
      <Box size={[size, size * 0.7, size * 0.8]} position={[0, size * 0.35, 0]} color="#c99a5f" surface="paper" />
      <Picture draw={draw} position={[0, size * 0.35, size * 0.401]} width={size * 0.7} height={size * 0.3} />
      <Openable open={open} kind="lid" position={[0, size * 0.7, -size * 0.4]} amount={-2.0}>
        <Box size={[size, 0.01, size * 0.8]} position={[0, 0.005, size * 0.4]} color="#b88a52" surface="paper" />
      </Openable>
    </Interactive>
  );
}

const ART = ['mountain', 'sun', 'stripes', 'circles', 'boat', 'field'] as const;
type Art = (typeof ART)[number];

function artDraw(kind: Art, a: string, b: string): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#f4efe0'; ctx.fillRect(0, 0, w, h);
    if (kind === 'mountain') {
      ctx.fillStyle = '#9fd2ff'; ctx.fillRect(0, 0, w, h * 0.6);
      ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(w * 0.35, h * 0.3); ctx.lineTo(w * 0.7, h); ctx.fill();
      ctx.fillStyle = b; ctx.beginPath(); ctx.moveTo(w * 0.4, h); ctx.lineTo(w * 0.72, h * 0.45); ctx.lineTo(w, h); ctx.fill();
    } else if (kind === 'sun') {
      ctx.fillStyle = '#fde9b8'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = a; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.62, h * 0.28, Math.PI, 0); ctx.fill();
      ctx.fillStyle = b; ctx.fillRect(0, h * 0.62, w, h * 0.38);
    } else if (kind === 'stripes') {
      [a, b, '#f2d23a', '#3fae5a'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, (i * h) / 4, w, h / 4); });
    } else if (kind === 'circles') {
      [[0.3, 0.35, a], [0.65, 0.55, b], [0.4, 0.72, '#f2d23a']].forEach(([x, y, c]) => { ctx.fillStyle = c as string; ctx.beginPath(); ctx.arc(w * (x as number), h * (y as number), Math.min(w, h) * 0.2, 0, Math.PI * 2); ctx.fill(); });
    } else if (kind === 'boat') {
      ctx.fillStyle = '#9fd2ff'; ctx.fillRect(0, 0, w, h * 0.65); ctx.fillStyle = '#2d63c8'; ctx.fillRect(0, h * 0.65, w, h * 0.35);
      ctx.fillStyle = a; ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.65); ctx.lineTo(w * 0.7, h * 0.65); ctx.lineTo(w * 0.62, h * 0.75); ctx.lineTo(w * 0.38, h * 0.75); ctx.fill();
      ctx.fillStyle = '#f4efe0'; ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.2); ctx.lineTo(w * 0.5, h * 0.62); ctx.lineTo(w * 0.68, h * 0.62); ctx.fill();
    } else {
      ctx.fillStyle = '#bfe3a8'; ctx.fillRect(0, h * 0.5, w, h * 0.5); ctx.fillStyle = '#9fd2ff'; ctx.fillRect(0, 0, w, h * 0.5);
      for (let i = 0; i < 9; i += 1) { ctx.fillStyle = i % 2 ? a : b; ctx.beginPath(); ctx.arc(w * (0.1 + i * 0.1), h * (0.65 + (i % 3) * 0.1), h * 0.035, 0, Math.PI * 2); ctx.fill(); }
    }
  };
}

/** A framed painting, flat on the wall. */
export function Painting({ position, art, width = 0.8, height = 0.6, a = '#c8433b', b = '#3fae5a', frame = '#6b4a2f' }: { position: Vec3; art: Art; width?: number; height?: number; a?: string; b?: string; frame?: string }) {
  return (
    <Framed position={position} width={width} height={height} color={frame}>
      <Picture draw={artDraw(art, a, b)} position={[0, 0, 0]} width={width} height={height} />
    </Framed>
  );
}

/* ------------------------------------------------------------------ */
/* Themed room dressing                                                */
/* ------------------------------------------------------------------ */

export type Slot = 'cornerL' | 'cornerR' | 'sideL' | 'sideR' | 'highL' | 'highR' | 'floorL' | 'floorR';
/** One corner item and one floor cluster per wall (on its right), so two walls never fill the same corner. */
export const ALL_SLOTS: Slot[] = ['cornerR', 'sideL', 'sideR', 'highL', 'highR', 'floorR'];
const DIRS: WallDirection[] = ['North', 'East', 'South', 'West'];

type Style = { team: [string, string]; words: string[]; wood: string; sofa: string; screen: Screen; sporty: boolean };
const STYLES = {
  locker: { team: ['#c8433b', '#f2f2f2'], words: ['GO TEAM', 'DEFENSE', 'NO PAIN NO GAIN', 'CHAMPS'], wood: '#8a5a34', sofa: '#2d63c8', screen: 'score', sporty: true },
  gym: { team: ['#2d63c8', '#f2d23a'], words: ['LIFT', 'PUSH', 'STRONG', 'ONE MORE REP'], wood: '#6b4a2f', sofa: '#3a3a3a', screen: 'chart', sporty: true },
  stadium: { team: ['#24553a', '#f2f2f2'], words: ['HOME', 'GOAL!', 'FANS', 'MATCH DAY'], wood: '#7b5232', sofa: '#24553a', screen: 'score', sporty: true },
  arena: { team: ['#9a4ac8', '#f2d23a'], words: ['FINALS', 'LEGENDS', 'ALL STARS', 'VICTORY'], wood: '#5a3a24', sofa: '#9a4ac8', screen: 'score', sporty: true },
  arcade: { team: ['#f08acb', '#2d8fd8'], words: ['HIGH SCORE', 'PLAYER 1', 'INSERT COIN', 'GAME ON'], wood: '#3a3a5a', sofa: '#9a4ac8', screen: 'game', sporty: false },
  lounge: { team: ['#e8c26a', '#c8433b'], words: ['GAME NIGHT', 'YOUR TURN', 'NO CHEATING', 'HOUSE RULES'], wood: '#8a5a34', sofa: '#c8433b', screen: 'news', sporty: false },
  library: { team: ['#5a1f2b', '#e8c26a'], words: ['QUIET', 'THINK', 'CHECKMATE', 'READ'], wood: '#5a3a24', sofa: '#5a1f2b', screen: 'chart', sporty: false },
  casino: { team: ['#24553a', '#e8c26a'], words: ['ALL IN', 'JACKPOT', 'LUCKY 7', 'ROYAL'], wood: '#3a1a10', sofa: '#24553a', screen: 'login', sporty: false },
} satisfies Record<string, Style>;

/** What goes in each slot. `w` is the wall index (0..3), `side` -1 left / 1 right. */
function fill(slot: Slot, w: number, st: Style, uid: string, athleticEquipment: boolean, boardGames: boolean, cabinetDoorsOutward: boolean, hideTrash: string[], coatRackShirtColor: string | undefined, hideSideTables: string[]): ReactNode {
  const side = slot.endsWith('L') ? -1 : 1;
  const x = side;
  const [c1, c2] = st.team;
  const k = (w + (side > 0 ? 1 : 0)) % 4;
  switch (slot) {
    case 'cornerL':
    case 'cornerR': {
      const items = [
        <Plant key="p" position={[x * 3.45, 0, 0.45]} scale={1.3} />,
        <FloorLamp key="l" id={`${uid}-lamp`} position={[x * 3.45, 0, 0.4]} />,
        <group key="c" position={[x * 3.4, 0, 0.4]}><Crate position={[0, 0, 0]} size={0.55} /><Crate position={[0.02, 0.55, 0]} size={0.42} rotation={[0, 0.3, 0]} /></group>,
        <CoatRack key="r" position={[x * 3.4, 0, 0.4]} shirts={[{ color: coatRackShirtColor ?? c1, name: st.words[0].split(' ')[0], number: 7 + w }]} />,
      ];
      return items[k];
    }
    case 'sideL':
    case 'sideR': {
      const px = x * 2.2;
      const sets = [
        <group key="desk" position={[px, 0, 0.32]}>
          <Desk position={[0, 0, 0]} color={st.wood}>
            <Laptop id={`${uid}-laptop`} position={[-0.15, 0, 0.02]} rotation={[0, 0.15, 0]} screen={st.screen} accent={c1} />
            <Mug position={[0.4, 0, 0.1]} color={c1} />
            <Books position={[0.42, 0, -0.18]} count={4} seed={w + 3} />
          </Desk>
          <Chair position={[0, 0, 0.62]} rotation={[0, Math.PI, 0]} color={st.wood} seat={c1} />
        </group>,
        <group key="sofa" position={[px, 0, 0.42]}>
          <Sofa position={[0, 0, 0]} color={st.sofa}>
            <FoldedClothes position={[-0.4, 0, 0]} colors={[c1, c2]} />
            {st.sporty ? <BallProp position={[0.35, 0.12, 0]} color="#f4f4f4" kind="soccer" /> : <Box size={[0.3, 0.06, 0.3]} position={[0.35, 0.03, 0]} color={c2} radius={0.02} />}
          </Sofa>
        </group>,
        <group key="wardrobe" position={[px, 0, 0.27]}>
          <Wardrobe id={`${uid}-wardrobe`} position={[0, 0, 0]} color={st.wood} shirts={[c1, c2, '#f2f2f2', c1]} poolCues={st === STYLES.casino} equipment={athleticEquipment} boardGames={boardGames} doorsOutward={cabinetDoorsOutward} />
        </group>,
        <group key="tv" position={[px, 0, 0.24]}>
          <TVCabinet id={`${uid}-tv`} position={[0, 0, 0]} screen={st.screen === 'login' ? 'static' : st.screen} accent={c1} color={st.wood} />
          {!hideSideTables.includes(uid) && <SideTable id={`${uid}-side`} position={[x * -0.95, 0, 0.05]} color={st.wood}>
            <Mug position={[0.1, 0, 0.05]} color={c2} />
          </SideTable>}
        </group>,
      ];
      return sets[w];
    }
    case 'highL':
    case 'highR': {
      const px = x * 2.4;
      const sets = [
        <Painting key="pa" position={[px, 3.05, 0.03]} art={ART[(w * 2 + (side > 0 ? 1 : 0)) % ART.length]} a={c1} b={c2} />,
        st.sporty
          ? <TeamPoster key="po" position={[px, 2.95, 0.02]} team={st.words[(w + 1) % 4]} number={String(w * 3 + 4)} color={c1} accent={c2} width={0.55} />
          : <Painting key="pb" position={[px, 3.05, 0.03]} art={ART[(w + 3) % ART.length]} width={0.6} height={0.75} a={c2} b={c1} />,
        <Pennant key="pe" position={[px, 3.25, 0.02]} text={st.words[w % 4]} color={c1} fg={c2} width={1.0} />,
        <Shelf key="sh" position={[px, 2.85, 0]} width={1.1}>
          {st.sporty ? <Trophy position={[-0.3, 0, 0]} scale={0.45} /> : <Books position={[-0.3, 0, 0]} count={5} seed={w + 11} />}
          <Books position={[0.2, 0, 0]} count={4} seed={w + 5} />
        </Shelf>,
      ];
      return sets[(k + (side > 0 ? 2 : 0)) % 4];
    }
    case 'floorL':
    case 'floorR': {
      const px = x * 2.3;
      const z = 1.7;
      if (st.sporty) {
        const sets = [
          <group key="balls" position={[px, 0, z]}><BallProp position={[0, 0.12, 0]} color="#d9692b" kind="basket" /><BallProp position={[0.28, 0.12, 0.1]} color="#f4f4f4" kind="soccer" /><Cone position={[-0.3, 0, 0.1]} /></group>,
          <group key="bag" position={[px, 0, z]}><SportsBag position={[0, 0, 0]} color={c1} rotation={[0, 0.6, 0]} /><WaterBottle position={[0.35, 0, 0.2]} /><Towel position={[-0.3, 0.01, 0.25]} color={c2} rotation={[0, 0.4, 0]} />{!hideTrash.includes(uid) && <TrashCan position={[side * 0.55, 0, -0.35]} />}</group>,
          <group key="gym" position={[px, 0, z]}><Dumbbell position={[0, 0.09, 0]} rotation={[0, 0.5, 0]} /><Dumbbell position={[0.1, 0.09, 0.25]} rotation={[0, 0.3, 0]} /><Kettlebell position={[-0.3, 0, 0.1]} color={c1} /></group>,
          <group key="kit" position={[px, 0, z]}>{!athleticEquipment && <Helmet position={[0, 0, 0]} color={c1} rotation={[0, 0.8, 0]} />}<Sneaker position={[0.18, 0, 0.1]} color={athleticEquipment ? '#f4f4f4' : c2} accent={c1} rotation={[0, 0.2, 0]} /><Sneaker position={[0.42, 0, 0.14]} color={athleticEquipment ? '#f4f4f4' : c2} accent={c1} rotation={[0, -0.1, 0]} /></group>,
        ];
        return sets[k];
      }
      const sets = [
        <group key="boxes" position={[px, 0, z]}><CardBox id={`${uid}-box`} position={[0, 0, 0]} label={st.words[1]} rotation={[0, 0.3, 0]} /><Box size={[0.3, 0.06, 0.3]} position={[0.4, 0.03, 0.15]} color={c1} radius={0.02} /><Box size={[0.3, 0.06, 0.3]} position={[0.42, 0.09, 0.13]} color={c2} radius={0.02} /></group>,
        <group key="cushions" position={[px, 0, z]}><Box size={[0.45, 0.14, 0.45]} position={[0, 0.07, 0]} color={c1} surface="fabric" radius={0.06} /><Box size={[0.4, 0.12, 0.4]} position={[0.35, 0.06, 0.3]} color={c2} surface="fabric" radius={0.06} />{!hideTrash.includes(uid) && <TrashCan position={[side * 0.55, 0, -0.35]} />}</group>,
        <group key="books" position={[px, 0, z]}><FoldedClothes position={[0, 0, 0]} colors={[c1, '#f2f2f2', c2, '#9fd2ff']} rotation={[0, 0.4, 0]} /><Mug position={[0.35, 0, 0.1]} color={c2} /></group>,
        <group key="chair" position={[px, 0, z - 0.2]}><Chair position={[0, 0, 0]} rotation={[0, side * 0.9, 0]} color={st.wood} seat={c2} /></group>,
      ];
      return sets[k];
    }
  }
}

/**
 * Lots of theme-appropriate furniture and clutter around the edges of a room: desks with laptops,
 * sofas, wardrobes, TVs, lamps, paintings, posters, boxes. Some of it can be clicked (laptops open,
 * TVs switch on, drawers and boxes open) but none of it is part of the puzzle.
 * Leave out any slot that would cover a puzzle object with `skip`, e.g. ['North.sideL', 'East.highR'].
 */
export function Dressing({ theme, skip = [], athleticEquipment = false, boardGames = false, cabinetDoorsOutward = false, hideTrash = [], coatRackShirtColor, hideSideTables = [] }: { theme: keyof typeof STYLES; skip?: string[]; athleticEquipment?: boolean; boardGames?: boolean; cabinetDoorsOutward?: boolean; hideTrash?: string[]; coatRackShirtColor?: string; hideSideTables?: string[] }) {
  const st = STYLES[theme];
  return (
    <>
      {DIRS.map((dir, w) => (
        <OnWall key={dir} dir={dir}>
          {ALL_SLOTS.filter((s) => !skip.includes(`${dir}.${s}`) && !skip.includes(dir) && !skip.includes(`*.${s}`)).map((slot) => (
            <group key={slot} userData={{ dress: `${dir}.${slot}` }}>{fill(slot, w, st, `dress-${dir}-${slot}`, athleticEquipment, boardGames, cabinetDoorsOutward, hideTrash, coatRackShirtColor, hideSideTables)}</group>
          ))}
        </OnWall>
      ))}
    </>
  );
}


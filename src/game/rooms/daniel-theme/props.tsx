'use client';

import { useMemo, type ReactNode } from 'react';
import { DoubleSide, Shape, Vector2 } from 'three';
import { fitFont, type Draw } from './canvasTexture';
import { Mat } from './engine/materials';
import { Openable } from './engine/interact';
import { Box, Picture, type Vec3 } from './kit';
import { SoccerBall } from './soccer-ball';

/* All props sit on the floor at y = 0 (or hang from their origin) and face +z. */

const lathe = (pts: [number, number][]) => pts.map(([x, y]) => new Vector2(x, y));

const STAR = (() => {
  const s = new Shape();
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 ? 0.05 : 0.12;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
})();

/* ---------- Locker room ---------- */

export function Locker({ position, number, color = '#2d4b79', open = false, children, tag }: { position: Vec3; number?: string; color?: string; open?: boolean; children?: ReactNode; tag?: ReactNode }) {
  const plate = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = '#d9dde2'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a929c'; ctx.lineWidth = h * 0.06; ctx.strokeRect(0, 0, w, h);
    const text = (number ?? '').toUpperCase();
    let px = h * 0.62;
    ctx.font = `bold ${px}px Arial`;
    while (ctx.measureText(text).width > w * 0.86 && px > 8) { px -= 2; ctx.font = `bold ${px}px Arial`; }
    ctx.fillStyle = '#1a1a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 2, w * 0.92);
  }, [number]);
  return (
    <group position={position}>
      <Box size={[0.9, 2.3, 0.02]} position={[0, 1.15, -0.24]} color="#1a2028" metal={0.4} />
      {[-0.44, 0.44].map((x) => <Box key={x} size={[0.02, 2.3, 0.5]} position={[x, 1.15, 0]} color={color} surface="brushed" metal={0.5} />)}
      <Box size={[0.9, 0.02, 0.5]} position={[0, 2.29, 0]} color={color} surface="brushed" metal={0.5} />
      <Box size={[0.9, 0.06, 0.5]} position={[0, 0.03, 0]} color="#1a2028" />
      <Box size={[0.82, 0.03, 0.44]} position={[0, 1.18, 0.02]} color="#3a4250" metal={0.5} />
      {open && <pointLight position={[0, 1.9, 0.35]} intensity={1.2} distance={1.6} color="#fff1cf" />}
      <group position={[0, 0, 0.02]}>{children}</group>
      <Openable open={open} kind="hinge" position={[-0.42, 0, 0.26]} amount={-1.8}>
        <group position={[0.42, 0, 0]}>
          <Box size={[0.84, 2.2, 0.025]} position={[0, 1.15, 0]} color={color} surface="brushed" metal={0.5} radius={0.006} />
          {Array.from({ length: 6 }, (_, i) => <Box key={i} size={[0.42, 0.025, 0.01]} position={[0, 2.0 - i * 0.05, 0.016]} color="#14233b" />)}
          {Array.from({ length: 6 }, (_, i) => <Box key={`b${i}`} size={[0.42, 0.025, 0.01]} position={[0, 0.5 - i * 0.05, 0.016]} color="#14233b" />)}
          <Box size={[0.05, 0.18, 0.04]} position={[0.32, 1.15, 0.03]} color="#c7ccd3" metal={0.9} rough={0.2} radius={0.01} />
          {number && <Picture draw={plate} position={[0, 1.6, 0.016]} width={0.4} height={0.12} resolution={500} />}
          {tag}
        </group>
      </Openable>
    </group>
  );
}

export function Bench({ position, length = 3.6, rotation }: { position: Vec3; length?: number; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[length, 0.07, 0.4]} position={[0, 0.47, 0]} color="#a8794b" surface="wood" radius={0.02} />
      {[-length / 2 + 0.25, 0, length / 2 - 0.25].map((x) => <Box key={x} size={[0.07, 0.44, 0.32]} position={[x, 0.22, 0]} color="#2b2f36" metal={0.6} radius={0.01} />)}
    </group>
  );
}

export function SportsBag({ position, color = '#c8433b', rotation, open = false, children }: { position: Vec3; color?: string; rotation?: Vec3; open?: boolean; children?: ReactNode }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.17, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.85]}>
        <cylinderGeometry args={[0.17, 0.17, 0.65, 24]} />
        <Mat surface="fabric" color={color} />
      </mesh>
      {[-0.33, 0.33].map((x) => <mesh key={x} position={[x, 0.17, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.172, 0.172, 0.02, 24]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
      <mesh position={[0, 0.36, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.13, 0.015, 8, 24, Math.PI]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      <Openable open={open} kind="lid" position={[0, 0.33, -0.05]} amount={-1.2}>
        <Box size={[0.5, 0.02, 0.12]} position={[0, 0, 0.06]} color="#1a1a1a" />
      </Openable>
      {open && <group position={[0, 0.2, 0]}>{children}</group>}
    </group>
  );
}

export function WaterBottle({ position, color = '#3cb4e0' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0, 0]}>
        <latheGeometry args={[lathe([[0, 0], [0.04, 0], [0.042, 0.02], [0.042, 0.18], [0.03, 0.22], [0.018, 0.25], [0, 0.25]]), 24]} />
        <meshPhysicalMaterial color={color} roughness={0.15} transmission={0.5} thickness={0.05} />
      </mesh>
      <mesh position={[0, 0.265, 0]}><cylinderGeometry args={[0.02, 0.02, 0.03, 16]} /><meshStandardMaterial color="#222" /></mesh>
    </group>
  );
}

export function Towel({ position, color = '#f2f2f2', rotation }: { position: Vec3; color?: string; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      {[0, 1, 2].map((i) => <Box key={i} size={[0.42, 0.035, 0.3]} position={[0, 0.018 + i * 0.036, 0]} color={color} surface="fabric" radius={0.015} />)}
      <Box size={[0.42, 0.01, 0.04]} position={[0, 0.09, 0.12]} color="#2d63c8" />
    </group>
  );
}

export function Sneaker({ position, color = '#ffffff', accent = '#c8433b', rotation }: { position: Vec3; color?: string; accent?: string; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.14, 0.025, 0.32]} position={[0, 0.013, 0]} color="#333531" radius={0.012} surface="rubber" />
      <Box size={[0.138, 0.03, 0.315]} position={[0, 0.035, 0]} color="#e9e7df" radius={0.014} surface="rubber" />
      <mesh position={[0, 0.074, 0.055]} scale={[0.066, 0.04, 0.101]}><sphereGeometry args={[1, 28, 18]} /><Mat surface="fabric" color={color} /></mesh>
      <Box size={[0.12, 0.09, 0.15]} position={[0, 0.09, -0.07]} color={color} radius={0.025} surface="leather" />
      <Box size={[0.07, 0.012, 0.11]} position={[0, 0.124, -0.015]} rotation={[-0.25, 0, 0]} color={color} surface="fabric" radius={0.005} />
      <mesh position={[0, 0.139, -0.09]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.25, 1]}><torusGeometry args={[0.037, 0.012, 10, 24]} /><Mat surface="fabric" color={accent} /></mesh>
      <mesh position={[0, 0.135, -0.09]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.032, 24]} /><meshStandardMaterial color="#252525" /></mesh>
      {[-1, 1].map((s) => <Box key={s} size={[0.005, 0.023, 0.1]} position={[s * 0.06, 0.08, -0.01]} rotation={[s * 0.1, 0, 0.3 * s]} color={accent} radius={0.002} />)}
      {[0, 1, 2, 3].map((i) => <Box key={i} size={[0.07, 0.004, 0.006]} position={[0, 0.134 - i * 0.004, -0.04 + i * 0.021]} rotation={[0, i % 2 ? 0.2 : -0.2, 0]} color="#f9f8ef" radius={0.002} />)}
      {[-0.11, -0.05, 0.01, 0.07, 0.13].map((z) => <Box key={z} size={[0.142, 0.006, 0.012]} position={[0, 0.006, z]} color="#20221f" radius={0.002} />)}
    </group>
  );
}

export function Cone({ position, color = '#f08a3c' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <Box size={[0.36, 0.025, 0.36]} position={[0, 0.0125, 0]} color="#252725" surface="rubber" radius={0.018} />
      <Box size={[0.32, 0.02, 0.32]} position={[0, 0.035, 0]} color={color} surface="plastic" radius={0.02} />
      <mesh><latheGeometry args={[lathe([[0.13, 0.045], [0.032, 0.49], [0.024, 0.49], [0.024, 0.46], [0.119, 0.045]]), 48]} /><Mat surface="plastic" color={color} /></mesh>
      {[0.19, 0.33].map((y) => {
        const radiusAt = (height: number) => 0.13 - (height - 0.045) * (0.098 / 0.445) + 0.0007;
        return <mesh key={y} position={[0, y + 0.025, 0]}><cylinderGeometry args={[radiusAt(y + 0.05), radiusAt(y), 0.05, 48, 1, true]} /><meshStandardMaterial color="#f6f4e8" roughness={0.35} /></mesh>;
      })}
      <mesh position={[0, 0.49, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.028, 0.004, 8, 32]} /><Mat surface="plastic" color={color} /></mesh>
    </group>
  );
}

/* ---------- Trophies & awards ---------- */

export type TrophyStyle = 'cup' | 'ball' | 'star' | 'shield' | 'boot' | 'figure' | 'plate';

export function Trophy({ position, style = 'cup', metal = '#d4af37', base = '#2a2420', scale = 1, plaque }: { position: Vec3; style?: TrophyStyle; metal?: string; base?: string; scale?: number; plaque?: string }) {
  const gold = <meshStandardMaterial color={metal} metalness={0.85} roughness={0.3} envMapIntensity={1.6} />;
  const plaqueDraw = useMemo<Draw>(() => (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e3cd8f'); g.addColorStop(1, '#b8995a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#7a5f2a'; ctx.lineWidth = h * 0.06; ctx.strokeRect(0, 0, w, h);
    ctx.fillStyle = '#2a1a0a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const words = (plaque ?? '').split(' ');
    const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words;
    lines.forEach((l, i) => {
      fitFont(ctx, l, w * 0.86, h * (lines.length > 1 ? (i ? 0.46 : 0.3) : 0.55), 'Georgia');
      ctx.fillText(l, w / 2, lines.length > 1 ? h * (i ? 0.66 : 0.28) : h / 2, w * 0.92);
    });
  }, [plaque]);
  return (
    <group position={position} scale={scale}>
      <Box size={[0.3, 0.08, 0.22]} position={[0, 0.04, 0]} color={base} surface="wood" radius={0.01} />
      <Box size={[0.24, 0.07, 0.17]} position={[0, 0.115, 0]} color={base} surface="wood" radius={0.01} />
      {plaque && <Picture draw={plaqueDraw} position={[0, 0.042, 0.111]} width={0.26} height={0.07} resolution={900} />}
      <mesh position={[0, 0.15, 0]}>
        <latheGeometry args={[lathe([[0, 0], [0.06, 0], [0.05, 0.02], [0.018, 0.05], [0.015, 0.12], [0.03, 0.14], [0, 0.14]]), 32]} />
        {gold}
      </mesh>
      {style === 'cup' && (
        <group position={[0, 0.29, 0]}>
          <mesh><latheGeometry args={[lathe([[0, 0], [0.03, 0], [0.09, 0.06], [0.12, 0.17], [0.125, 0.22], [0.115, 0.22], [0.11, 0.17], [0.08, 0.07], [0, 0.02]]), 40]} />{gold}</mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 0.13, 0]} rotation={[0, 0, s * 0.3]}><torusGeometry args={[0.05, 0.01, 8, 20, Math.PI * 1.3]} />{gold}</mesh>)}
        </group>
      )}
      {style === 'ball' && <mesh position={[0, 0.38, 0]}><sphereGeometry args={[0.09, 32, 24]} />{gold}</mesh>}
      {style === 'star' && (
        <mesh position={[0, 0.4, 0]}>
          <extrudeGeometry args={[STAR, { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008 }]} />
          {gold}
        </mesh>
      )}
      {style === 'shield' && <Box size={[0.2, 0.25, 0.03]} position={[0, 0.42, 0]} color={metal} metal={1} rough={0.18} radius={0.012} />}
      {style === 'plate' && <mesh position={[0, 0.42, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.015, 40]} />{gold}</mesh>}
      {style === 'boot' && (
        <group position={[0, 0.3, 0]}>
          <Box size={[0.08, 0.16, 0.09]} position={[-0.03, 0.08, 0]} color={metal} metal={1} rough={0.2} radius={0.02} />
          <Box size={[0.19, 0.06, 0.09]} position={[0.03, 0.0, 0]} color={metal} metal={1} rough={0.2} radius={0.02} />
        </group>
      )}
      {style === 'figure' && (
        <group position={[0, 0.3, 0]}>
          <mesh position={[0, 0.06, 0]}><capsuleGeometry args={[0.03, 0.08, 6, 12]} />{gold}</mesh>
          <mesh position={[0, 0.15, 0]}><sphereGeometry args={[0.028, 16, 12]} />{gold}</mesh>
          <mesh position={[0.05, 0.12, 0]} rotation={[0, 0, -0.8]}><capsuleGeometry args={[0.01, 0.07, 4, 8]} />{gold}</mesh>
          <mesh position={[0.07, 0.19, 0]}><sphereGeometry args={[0.03, 16, 12]} />{gold}</mesh>
        </group>
      )}
    </group>
  );
}

export function Medal({ position, color = '#d4af37', ribbon = '#2d63c8', rotation, label }: { position: Vec3; color?: string; ribbon?: string; rotation?: Vec3; label?: string }) {
  const face = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#00000044'; ctx.lineWidth = w * 0.06; ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#3a2a00'; ctx.font = `bold ${h * 0.32}px Georgia`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label ?? '★', w / 2, h / 2 + 2, w * 0.92);
  }, [color, label]);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.29, 0.01]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.03, 10]} /><meshStandardMaterial color="#8a8f96" metalness={0.8} roughness={0.3} /></mesh>
      <Box size={[0.05, 0.28, 0.005]} position={[-0.03, 0.14, 0]} rotation={[0, 0, 0.18]} color={ribbon} surface="fabric" />
      <Box size={[0.05, 0.28, 0.005]} position={[0.03, 0.14, 0]} rotation={[0, 0, -0.18]} color={ribbon} surface="fabric" />
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.07, 0.07, 0.012, 40]} /><meshStandardMaterial color={color} metalness={1} roughness={0.2} /></mesh>
      <Picture draw={face} position={[0, 0, 0.0065]} width={0.14} height={0.14} transparent resolution={600} />
    </group>
  );
}

/* ---------- Paper things ---------- */

export function StickyNote({ position, text, color = '#ffe27a', rotation = [0, 0, 0.05], size = 0.28 }: { position: Vec3; text: string; color?: string; rotation?: Vec3; size?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#00000014'; ctx.fillRect(0, 0, w, h * 0.12);
    ctx.fillStyle = '#2a2a2a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = text.split('\n');
    const fs = Math.min(h / (lines.length + 1), (w * 1.6) / Math.max(...lines.map((l) => l.length), 1));
    ctx.font = `${fs}px 'Marker Felt', 'Comic Sans MS', Arial`;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, h * 0.16 + ((h * 0.8) / lines.length) * (i + 0.5), w * 0.9));
  }, [text, color]);
  return <Picture draw={draw} position={position} rotation={rotation} width={size} height={size} resolution={500} />;
}

export function Calendar({ position, month = 'MARCH', marks = [], rotation }: { position: Vec3; month?: string; marks?: { day: number; color: string; shape?: 'circle' | 'x' }[]; rotation?: Vec3 }) {
  const key = JSON.stringify(marks);
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    const list = JSON.parse(key) as typeof marks;
    ctx.fillStyle = '#fbfaf6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#c8433b'; ctx.fillRect(0, 0, w, h * 0.16);
    ctx.fillStyle = '#fff'; ctx.font = `bold ${h * 0.1}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(month, w / 2, h * 0.08, w * 0.92);
    ctx.fillStyle = '#333'; ctx.font = `${h * 0.055}px Arial`;
    for (let d = 1; d <= 31; d += 1) {
      const c = (d - 1) % 7; const r = Math.floor((d - 1) / 7);
      const x = (c + 0.5) * (w / 7); const y = h * 0.24 + r * h * 0.15;
      ctx.fillStyle = '#333'; ctx.fillText(String(d), x, y);
      const m = list.find((k) => k.day === d);
      if (m) {
        ctx.strokeStyle = m.color; ctx.lineWidth = w * 0.012;
        if (m.shape === 'x') { ctx.beginPath(); ctx.moveTo(x - 14, y - 14); ctx.lineTo(x + 14, y + 14); ctx.moveTo(x + 14, y - 14); ctx.lineTo(x - 14, y + 14); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(x, y, w * 0.05, 0, Math.PI * 2); ctx.stroke(); }
      }
    }
  }, [month, key]);
  return (
    <group position={position} rotation={rotation}>
      <Picture draw={draw} position={[0, 0, 0]} width={0.5} height={0.62} resolution={500} />
      {[-0.15, 0, 0.15].map((x) => <mesh key={x} position={[x, 0.31, 0.01]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.018, 0.004, 6, 12]} /><meshStandardMaterial color="#888" metalness={0.9} /></mesh>)}
    </group>
  );
}

export function Newspaper({ position, headline, body = '', rotation, width = 0.55 }: { position: Vec3; headline: string; body?: string; rotation?: Vec3; width?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = '#ece6d6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#222'; ctx.font = `bold ${h * 0.05}px Georgia`; ctx.textAlign = 'center'; ctx.fillText('THE DAILY SCORE', w / 2, h * 0.07, w * 0.92);
    ctx.fillRect(w * 0.05, h * 0.09, w * 0.9, 2);
    headline.split('\n').forEach((l, i) => { fitFont(ctx, l, w * 0.9, h * 0.075, 'Georgia'); ctx.fillText(l, w / 2, h * 0.19 + i * h * 0.085, w * 0.92); });
    ctx.font = `${h * 0.038}px Georgia`; ctx.textAlign = 'left';
    const words = body.split(' '); let line = ''; let y = h * 0.42;
    words.forEach((word) => { if ((line + word).length > 34) { ctx.fillText(line, w * 0.07, y); line = ''; y += h * 0.05; } line += `${word} `; });
    ctx.fillText(line, w * 0.07, y);
    ctx.fillStyle = '#00000022'; for (let i = 0; i < 6; i += 1) ctx.fillRect(w * 0.07, h * (0.8 + i * 0.025), w * (0.86 - (i % 3) * 0.1), 3);
  }, [headline, body]);
  return <Picture draw={draw} position={position} rotation={rotation} width={width} height={width * 1.3} resolution={450} />;
}

export function Clipboard({ position, rotation, lines, title = '' }: { position: Vec3; rotation?: Vec3; lines: string[]; title?: string }) {
  const key = lines.join('\n');
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9fc3e0'; ctx.lineWidth = 2;
    for (let y = h * 0.18; y < h; y += h * 0.07) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#1a2533'; ctx.font = `bold ${h * 0.07}px Arial`; ctx.textAlign = 'center'; ctx.fillText(title, w / 2, h * 0.1, w * 0.92);
    ctx.textAlign = 'left';
    key.split('\n').forEach((l, i) => { fitFont(ctx, l, w * 0.9, h * 0.055, "'Marker Felt', 'Comic Sans MS', Arial", 'normal'); ctx.fillText(l, w * 0.06, h * 0.23 + i * h * 0.07); });
  }, [key, title]);
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.36, 0.5, 0.012]} position={[0, 0, -0.008]} color="#8a5a33" surface="wood" radius={0.01} />
      <Box size={[0.14, 0.04, 0.02]} position={[0, 0.24, 0.004]} color="#bfc5cc" metal={0.9} rough={0.2} radius={0.005} />
      <Picture draw={draw} position={[0, -0.02, 0.0]} width={0.32} height={0.43} resolution={600} />
    </group>
  );
}

/* ---------- Wall things ---------- */

export function WallClock({ position, hour = 3, minute = 0, rotation }: { position: Vec3; hour?: number; minute?: number; rotation?: Vec3 }) {
  const face = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = '#fbfbf7'; ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.font = `bold ${h * 0.1}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i += 1) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; ctx.fillText(String(i), w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * h * 0.38); }
  }, []);
  const ha = -((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = -(minute / 60) * Math.PI * 2;
  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.06, 48]} /><meshStandardMaterial color="#222" metalness={0.6} roughness={0.3} /></mesh>
      <Picture draw={face} position={[0, 0, 0.031]} width={0.58} height={0.58} transparent resolution={400} />
      <group position={[0, 0, 0.04]} rotation={[0, 0, ha]}><Box size={[0.025, 0.16, 0.01]} position={[0, 0.07, 0]} color="#111" /></group>
      <group position={[0, 0, 0.045]} rotation={[0, 0, ma]}><Box size={[0.015, 0.24, 0.01]} position={[0, 0.11, 0]} color="#111" /></group>
      <mesh position={[0, 0, 0.05]}><cylinderGeometry args={[0.015, 0.015, 0.02, 12]} /><meshStandardMaterial color="#c8433b" /></mesh>
      <mesh position={[0, 0, 0.033]} userData={{ noShadow: true }}><circleGeometry args={[0.3, 48]} /><meshPhysicalMaterial transparent opacity={0.1} roughness={0} clearcoat={1} /></mesh>
    </group>
  );
}

export function Pennant({ position, text, color = '#f08a3c', fg = '#1f3557', rotation, width = 1.4 }: { position: Vec3; text: string; color?: string; fg?: string; rotation?: Vec3; width?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fg; ctx.fillRect(0, 0, w * 0.06, h);
    fitFont(ctx, text, w * 0.62, h * 0.2); ctx.textBaseline = 'middle'; ctx.fillText(text, w * 0.1, h / 2);
  }, [text, color, fg]);
  return <Picture draw={draw} position={position} rotation={rotation} width={width} height={width * 0.45} transparent />;
}

export function TeamPoster({ position, team, number, color = '#14365c', accent = '#f2c230', rotation, width = 0.9 }: { position: Vec3; team: string; number?: string; color?: string; accent?: string; rotation?: Vec3; width?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, color); g.addColorStop(1, '#0b0f16');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent; ctx.beginPath(); ctx.arc(w / 2, h * 0.42, w * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = color; fitFont(ctx, number ?? '★', w * 0.46, w * 0.3); ctx.fillText(number ?? '★', w / 2, h * 0.43, w * 0.92);
    ctx.fillStyle = '#fff'; fitFont(ctx, team.toUpperCase(), w * 0.9, w * 0.11); ctx.fillText(team.toUpperCase(), w / 2, h * 0.82, w * 0.92);
    ctx.fillStyle = accent; ctx.fillRect(w * 0.15, h * 0.88, w * 0.7, h * 0.01);
  }, [team, number, color, accent]);
  return <Picture draw={draw} position={position} rotation={rotation} width={width} height={width * 1.35} />;
}

export function Shelf({ position, width = 2, rotation, children }: { position: Vec3; width?: number; rotation?: Vec3; children?: ReactNode }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[width, 0.05, 0.32]} position={[0, 0, 0.16]} color="#6b4a2a" surface="wood" radius={0.01} />
      {[-width / 2 + 0.15, width / 2 - 0.15].map((x) => <Box key={x} size={[0.03, 0.15, 0.2]} position={[x, -0.08, 0.1]} color="#2b2f36" metal={0.7} />)}
      <group position={[0, 0.025, 0.16]}>{children}</group>
    </group>
  );
}

export function Books({ position, count = 8, seed = 1, rotation }: { position: Vec3; count?: number; seed?: number; rotation?: Vec3 }) {
  const colors = ['#7a1f1f', '#14365c', '#2f6b4a', '#6b4a2a', '#3b2f5a', '#a8742a', '#1a1a1a'];
  const books: { w: number; h: number; x: number }[] = [];
  let x = 0;
  for (let i = 0; i < count; i += 1) {
    const r = Math.sin((i + 1) * seed * 12.9898) * 43758.5453;
    const f = r - Math.floor(r);
    const w = 0.04 + f * 0.04;
    books.push({ w, h: 0.22 + f * 0.1, x: x + w / 2 });
    x += w + 0.004;
  }
  return (
    <group position={position} rotation={rotation}>
      {books.map((b, i) => (
        <Box key={i} size={[b.w, b.h, 0.18]} position={[b.x, b.h / 2, 0]} rotation={[0, 0, i === count - 1 ? -0.25 : 0]} color={colors[(i + seed) % colors.length]} surface="leather" radius={0.004} />
      ))}
    </group>
  );
}

export function Plant({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.18, 0]}><cylinderGeometry args={[0.16, 0.12, 0.36, 24]} /><Mat surface="concrete" color="#b9643a" /></mesh>
      <mesh position={[0, 0.355, 0]}><cylinderGeometry args={[0.15, 0.15, 0.02, 24]} /><Mat surface="carpet" color="#3a2a1a" /></mesh>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.06, 0.6 + (i % 3) * 0.08, Math.sin(a) * 0.06]} rotation={[Math.sin(a) * 0.6, a, Math.cos(a) * 0.6]}>
            <sphereGeometry args={[0.09, 8, 6]} />
            <Mat surface="fabric" color={i % 2 ? '#2f7a3a' : '#3f9a4a'} />
          </mesh>
        );
      })}
    </group>
  );
}

export function Crate({ position, size = 0.6, rotation, color = '#9a6a3a' }: { position: Vec3; size?: number; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[size, size, size]} position={[0, size / 2, 0]} color={color} surface="wood" />
      {[-1, 1].map((s) => <Box key={s} size={[size + 0.01, 0.06, 0.04]} position={[0, size / 2 + s * size * 0.35, size / 2]} color="#6b4a2a" surface="wood" />)}
    </group>
  );
}

export function Bleachers({ position, width = 5.4, rows = 4, color = '#2d63c8', alt = '#c8433b' }: { position: Vec3; width?: number; rows?: number; color?: string; alt?: string }) {
  const STEP = 0.42;
  const RISE = 0.36;
  const seats = Math.max(1, Math.floor(width / 0.5));
  return (
    <group position={position}>
      {Array.from({ length: rows }, (_, i) => {
        const z = 0.25 + (rows - 1 - i) * STEP;
        const y = RISE * (i + 1);
        return (
          <group key={i}>
            {/* Concrete step */}
            <Box size={[width, y, STEP]} position={[0, y / 2, z]} color="#5d636b" surface="concrete" />
            {/* Seats */}
            {Array.from({ length: seats }, (_, k) => (
              <group key={k} position={[-width / 2 + 0.25 + k * (width - 0.5) / Math.max(seats - 1, 1), y, z + 0.05]}>
                <Box size={[0.38, 0.05, 0.3]} position={[0, 0.09, 0.02]} color={(i + k) % 5 === 0 ? alt : color} surface="plastic" radius={0.02} />
                <Box size={[0.38, 0.3, 0.04]} position={[0, 0.24, -0.13]} rotation={[-0.12, 0, 0]} color={(i + k) % 5 === 0 ? alt : color} surface="plastic" radius={0.02} />
                <Box size={[0.05, 0.08, 0.05]} position={[0, 0.03, 0]} color="#2a2d33" metal={0.6} />
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}

export function TV({ position, draw, rotation, width = 1.2 }: { position: Vec3; draw: Draw; rotation?: Vec3; width?: number }) {
  const h = width * 0.6;
  return (
    <group position={position} rotation={rotation}>
      <Box size={[width + 0.08, h + 0.08, 0.06]} position={[0, 0, 0]} color="#111" metal={0.4} rough={0.3} radius={0.02} />
      <Picture draw={draw} position={[0, 0, 0.031]} width={width} height={h} basic />
    </group>
  );
}

export function Dartboard({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    const cx = w / 2; const cy = h / 2;
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx, cy, w / 2, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 20; i += 1) {
      const a0 = (i / 20) * Math.PI * 2 - Math.PI / 20; const a1 = a0 + Math.PI / 10;
      [[0.42, i % 2 ? '#e8e0c8' : '#1a1a1a'], [0.3, i % 2 ? '#2f8f57' : '#c8433b'], [0.27, i % 2 ? '#e8e0c8' : '#1a1a1a'], [0.17, i % 2 ? '#2f8f57' : '#c8433b'], [0.14, i % 2 ? '#e8e0c8' : '#1a1a1a']].forEach(([r, c]) => {
        ctx.fillStyle = c as string; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, (r as number) * w, a0, a1); ctx.closePath(); ctx.fill();
      });
    }
    ctx.fillStyle = '#2f8f57'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c8433b'; ctx.beginPath(); ctx.arc(cx, cy, w * 0.022, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ddd'; ctx.font = `bold ${w * 0.045}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5].forEach((n, i) => { const a = (i / 20) * Math.PI * 2 - Math.PI / 2; ctx.fillText(String(n), cx + Math.cos(a) * w * 0.465, cy + Math.sin(a) * w * 0.465); });
  }, []);
  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.05, 48]} /><Mat surface="cork" color="#3a2a1a" /></mesh>
      <Picture draw={draw} position={[0, 0, 0.026]} width={0.66} height={0.66} transparent resolution={500} />
    </group>
  );
}

export function Racket({ position, rotation, color = '#c8433b' }: { position: Vec3; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.42, 0]} scale={[1, 1.3, 1]}><torusGeometry args={[0.13, 0.012, 8, 40]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
      <mesh position={[0, 0.42, 0]} scale={[1, 1.3, 1]}><circleGeometry args={[0.125, 32]} /><meshStandardMaterial color="#ddd" wireframe /></mesh>
      <Box size={[0.03, 0.3, 0.025]} position={[0, 0.12, 0]} color="#222" surface="leather" radius={0.01} />
    </group>
  );
}

export function BoxingGlove({ position, rotation, color = '#c8102e' }: { position: Vec3; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh scale={[1, 1.15, 0.9]}><sphereGeometry args={[0.11, 24, 18]} /><Mat surface="leather" color={color} /></mesh>
      <mesh position={[0.08, 0.02, 0.03]} scale={[0.6, 0.8, 0.7]}><sphereGeometry args={[0.07, 16, 12]} /><Mat surface="leather" color={color} /></mesh>
      <mesh position={[0, -0.13, 0]}><cylinderGeometry args={[0.07, 0.08, 0.1, 20]} /><Mat surface="fabric" color="#f2f2f2" /></mesh>
    </group>
  );
}

export function Dumbbell({ position, rotation, kg = 10 }: { position: Vec3; rotation?: Vec3; kg?: number }) {
  const r = 0.06 + kg * 0.003;
  return (
    <group position={position} rotation={rotation}>
      <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.32, 12]} /><Mat surface="brushed" color="#b8bec6" /></mesh>
      {[-0.13, 0.13].map((x) => <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, 0.07, 6]} /><Mat surface="rubber" color="#222" /></mesh>)}
    </group>
  );
}

export function Kettlebell({ position, color = '#222' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]}><sphereGeometry args={[0.12, 24, 16]} /><Mat surface="rubber" color={color} /></mesh>
      <mesh position={[0, 0.24, 0]}><torusGeometry args={[0.07, 0.018, 10, 24, Math.PI]} /><Mat surface="metal" color="#444" /></mesh>
    </group>
  );
}

export function TrashCan({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      {/* Closed profile gives the open bin an outer wall, inner wall and solid base. */}
      <mesh>
        <latheGeometry args={[lathe([[0, 0], [0.17, 0], [0.2, 0.6], [0.18, 0.6], [0.15, 0.04], [0, 0.04]]), 32]} />
        <Mat surface="brushed" color="#8a9099" />
      </mesh>
      <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.19, 0.012, 8, 32]} /><Mat surface="brushed" color="#aeb4bc" /></mesh>
      <mesh position={[0.05, 0.62, 0.02]} rotation={[0.3, 0.4, 0.2]}><sphereGeometry args={[0.06, 8, 6]} /><Mat surface="paper" color="#f2f2f2" /></mesh>
    </group>
  );
}

export function Rug({ position, size = [2.4, 1.6], color = '#7a1f1f', border = '#d4af37' }: { position: Vec3; size?: [number, number]; color?: string; border?: string }) {
  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}><planeGeometry args={[size[0] + 0.12, size[1] + 0.12]} /><Mat surface="carpet" color={border} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}><planeGeometry args={size} /><Mat surface="carpet" color={color} repeat={[2, 2]} /></mesh>
    </group>
  );
}

export function DeskLamp({ position, on = true, rotation }: { position: Vec3; on?: boolean; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.09, 0.1, 0.03, 24]} /><Mat surface="metal" color="#2b2f36" /></mesh>
      <mesh position={[0, 0.2, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.01, 0.01, 0.38, 8]} /><Mat surface="metal" color="#2b2f36" /></mesh>
      <group position={[-0.08, 0.38, 0]} rotation={[0, 0, -0.9]}>
        <mesh><coneGeometry args={[0.08, 0.14, 24, 1, true]} /><meshStandardMaterial color="#1f6b45" side={DoubleSide} metalness={0.5} roughness={0.4} /></mesh>
        <mesh position={[0, -0.04, 0]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#fff3c4" emissive="#fff3c4" emissiveIntensity={on ? 3 : 0} toneMapped={false} /></mesh>
        {on && <spotLight position={[0, -0.05, 0]} angle={0.7} penumbra={0.6} intensity={1.6} distance={2.5} color="#fff1cf" />}
      </group>
    </group>
  );
}

/** A vending machine with numbered slots. */
export function VendingMachine({ position, items, glass = true, children }: { position: Vec3; items: string[]; glass?: boolean; children?: ReactNode }) {
  const colors = ['#c8433b', '#2d63c8', '#2f8f57', '#d39a1f', '#7a4a9a', '#e04fd0'];
  return (
    <group position={position}>
      <Box size={[1.1, 2.1, 0.8]} position={[0, 1.05, 0]} color="#b8202e" surface="metal" metal={0.4} radius={0.03} />
      <Box size={[0.75, 1.5, 0.02]} position={[-0.12, 1.25, 0.4]} color="#111" />
      {items.map((label, i) => {
        const r = Math.floor(i / 3); const c = i % 3;
        return (
          <group key={label} position={[-0.36 + c * 0.24, 1.8 - r * 0.32, 0.36]}>
            <Box size={[0.12, 0.2, 0.12]} position={[0, 0.06, 0]} color={colors[i % colors.length]} surface="plastic" radius={0.02} />
            <Box size={[0.2, 0.012, 0.2]} position={[0, -0.05, 0]} color="#888" metal={0.8} />
          </group>
        );
      })}
      {glass && <mesh position={[-0.12, 1.25, 0.43]} userData={{ noShadow: true }}><planeGeometry args={[0.75, 1.5]} /><meshPhysicalMaterial transparent opacity={0.15} roughness={0.02} clearcoat={1} /></mesh>}
      <Box size={[0.2, 0.6, 0.02]} position={[0.4, 1.4, 0.41]} color="#222" />
      <Box size={[0.7, 0.2, 0.02]} position={[-0.12, 0.3, 0.41]} color="#111" />
      {children}
    </group>
  );
}

/**
 * A simple stylised athlete built from capsules: head, hair, torso, shorts, arms, legs, boots.
 * `arms`: 'down' (relaxed), 'out' (keeper ready), 'up' (celebrating). `gloves` adds big keeper gloves.
 */
export function Person({ position, rotation, shirt = '#2d63c8', shorts = '#111', skin = '#c68a5a', hair = '#2a1a10', socks = '#f2f2f2', number, arms = 'down', gloves, scale = 1 }: {
  position?: Vec3; rotation?: Vec3; shirt?: string; shorts?: string; skin?: string; hair?: string; socks?: string; number?: string; arms?: 'down' | 'out' | 'up'; gloves?: string; scale?: number;
}) {
  const armZ = arms === 'out' ? 1.15 : arms === 'up' ? 2.6 : 0.12;
  const numberDraw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fitFont(ctx, number ?? '', w * 0.9, h * 0.8); ctx.fillText(number ?? '', w / 2, h / 2, w * 0.92);
  }, [number]);
  const mat = (c: string, r = 0.7) => <meshStandardMaterial color={c} roughness={r} />;
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Legs + socks + boots */}
      {[-0.1, 0.1].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.62, 0]}><capsuleGeometry args={[0.07, 0.28, 6, 14]} />{mat(skin, 0.6)}</mesh>
          <mesh position={[0, 0.3, 0]}><capsuleGeometry args={[0.065, 0.3, 6, 14]} />{mat(socks, 0.9)}</mesh>
          <Box size={[0.12, 0.07, 0.24]} position={[0, 0.035, 0.04]} color="#111" radius={0.03} />
        </group>
      ))}
      {/* Shorts */}
      <mesh position={[0, 0.82, 0]}><cylinderGeometry args={[0.2, 0.22, 0.24, 20]} />{mat(shorts, 0.85)}</mesh>
      {/* Torso */}
      <mesh position={[0, 1.15, 0]}><capsuleGeometry args={[0.2, 0.36, 8, 20]} />{mat(shirt, 0.85)}</mesh>
      {number && <Picture draw={numberDraw} position={[0, 1.18, 0.205]} width={0.22} height={0.2} transparent />}
      {/* Arms (pivot at the shoulder) */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.25, 1.42, 0]} rotation={[0, 0, s * armZ]}>
          <mesh position={[0, -0.2, 0]}><capsuleGeometry args={[0.06, 0.3, 6, 12]} />{mat(shirt, 0.85)}</mesh>
          <mesh position={[0, -0.44, 0]}><capsuleGeometry args={[0.05, 0.14, 6, 12]} />{mat(skin, 0.6)}</mesh>
          {gloves
            ? <Box size={[0.15, 0.16, 0.08]} position={[0, -0.57, 0]} color={gloves} radius={0.035} />
            : <mesh position={[0, -0.55, 0]}><sphereGeometry args={[0.055, 12, 10]} />{mat(skin, 0.6)}</mesh>}
        </group>
      ))}
      {/* Neck, head, hair, ears */}
      <mesh position={[0, 1.5, 0]}><cylinderGeometry args={[0.06, 0.07, 0.1, 12]} />{mat(skin, 0.6)}</mesh>
      <mesh position={[0, 1.66, 0]} scale={[1, 1.12, 1]}><sphereGeometry args={[0.13, 24, 18]} />{mat(skin, 0.55)}</mesh>
      <mesh position={[0, 1.71, -0.015]} scale={[1.04, 0.9, 1.04]}><sphereGeometry args={[0.13, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.55]} />{mat(hair, 0.9)}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, 1.65, 0]}><sphereGeometry args={[0.03, 10, 8]} />{mat(skin, 0.6)}</mesh>)}
      {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * 0.045, 1.68, 0.12]}><sphereGeometry args={[0.014, 8, 6]} />{mat('#1a1a1a', 0.3)}</mesh>)}
    </group>
  );
}

/* ---------- More sports props ---------- */

const plain = (c: string, r = 0.55, m = 0) => <meshStandardMaterial color={c} roughness={r} metalness={m} />;

/** Wire cart full of balls. */
export function BallCart({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  const balls: [number, number, number, string, 'basket' | 'soccer' | 'plain'][] = [
    [-0.18, 0.55, -0.08, '#d9692b', 'basket'], [0.12, 0.55, -0.1, '#f4f4f4', 'soccer'], [-0.05, 0.56, 0.12, '#d9692b', 'basket'],
    [0.2, 0.57, 0.12, '#f2d23a', 'plain'], [-0.2, 0.58, 0.14, '#2d63c8', 'plain'], [0.02, 0.74, 0.0, '#d9692b', 'basket'], [0.18, 0.72, -0.02, '#f4f4f4', 'soccer'],
  ];
  return (
    <group position={position} rotation={rotation}>
      {[[-0.3, -0.22], [0.3, -0.22], [-0.3, 0.22], [0.3, 0.22]].map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x, 0.4, z]}><cylinderGeometry args={[0.012, 0.012, 0.7, 8]} />{plain('#9aa0a8', 0.3, 0.8)}</mesh>
          <mesh position={[x, 0.04, z]}><sphereGeometry args={[0.04, 12, 10]} />{plain('#222')}</mesh>
        </group>
      ))}
      <Box size={[0.64, 0.02, 0.48]} position={[0, 0.42, 0]} color="#9aa0a8" metal={0.8} rough={0.3} />
      {[0.55, 0.75].map((y) => (
        <group key={y}>
          <Box size={[0.64, 0.015, 0.015]} position={[0, y, 0.24]} color="#9aa0a8" metal={0.8} rough={0.3} />
          <Box size={[0.64, 0.015, 0.015]} position={[0, y, -0.24]} color="#9aa0a8" metal={0.8} rough={0.3} />
          <Box size={[0.015, 0.015, 0.48]} position={[0.32, y, 0]} color="#9aa0a8" metal={0.8} rough={0.3} />
          <Box size={[0.015, 0.015, 0.48]} position={[-0.32, y, 0]} color="#9aa0a8" metal={0.8} rough={0.3} />
        </group>
      ))}
      {balls.map(([x, y, z, c, kind], i) => <BallProp key={i} position={[x, y, z]} color={c} kind={kind} radius={0.12} />)}
    </group>
  );
}

/** A ball with seams; basketball lines or soccer patches. */
export function BallProp({ position, color, kind = 'plain', radius = 0.12 }: { position: Vec3; color: string; kind?: 'basket' | 'soccer' | 'plain'; radius?: number }) {
  if (kind === 'soccer') return <SoccerBall position={position} color={color} radius={radius} />;
  return (
    <group position={position}>
      <mesh><sphereGeometry args={[radius, 28, 20]} />{plain(color, 0.6)}</mesh>
      {kind === 'basket' && [0, Math.PI / 2].map((r) => <mesh key={r} rotation={[0, r, 0]}><torusGeometry args={[radius * 1.002, radius * 0.04, 6, 40]} />{plain('#1a1a1a')}</mesh>)}
      {kind === 'basket' && <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[radius * 1.002, radius * 0.04, 6, 40]} />{plain('#1a1a1a')}</mesh>}
    </group>
  );
}

/** Baseball bat standing on its barrel (origin on the floor). Tilt it with a small negative x rotation to lean it on the wall. */
export function Bat({ position, rotation, color = '#b07a42' }: { position: Vec3; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.86, 0]} rotation={[Math.PI, 0, 0]}><latheGeometry args={[lathe([[0, 0], [0.022, 0], [0.018, 0.02], [0.014, 0.05], [0.016, 0.3], [0.03, 0.55], [0.035, 0.8], [0.03, 0.85], [0, 0.86]]), 20]} />{plain(color, 0.45)}</mesh>
      <mesh position={[0, 0.74, 0]}><cylinderGeometry args={[0.017, 0.016, 0.16, 12]} />{plain('#222', 0.8)}</mesh>
    </group>
  );
}

/** Ice hockey stick standing on its blade. */
export function HockeyStick({ position, rotation, color = '#1f1f1f', tape = '#f2f2f2' }: { position: Vec3; rotation?: Vec3; color?: string; tape?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.03, 1.4, 0.02]} position={[0, 0.75, 0]} color={color} radius={0.008} />
      <Box size={[0.3, 0.07, 0.02]} position={[0.13, 0.04, 0]} color={color} radius={0.008} />
      <Box size={[0.2, 0.072, 0.022]} position={[0.16, 0.04, 0]} color={tape} radius={0.006} />
      <Box size={[0.034, 0.14, 0.024]} position={[0, 1.38, 0]} color={tape} radius={0.006} />
    </group>
  );
}

/** American football helmet with face mask. */
export function Helmet({ position, rotation, color = '#c8433b', stripe = '#f2f2f2' }: { position: Vec3; rotation?: Vec3; color?: string; stripe?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.06, 0]} scale={[1, 0.95, 1.12]}><sphereGeometry args={[0.15, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62]} />{plain(color, 0.25, 0.1)}</mesh>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1.12, 1]}><torusGeometry args={[0.151, 0.012, 6, 30, Math.PI]} />{plain(stripe)}</mesh>
      {[0.0, 0.04].map((y) => <mesh key={y} position={[0, y + 0.01, 0.13]}><torusGeometry args={[0.09, 0.008, 6, 20, Math.PI]} />{plain('#c0c6cf', 0.3, 0.8)}</mesh>)}
    </group>
  );
}

/** Skateboard leaning on the wall (rotate it) or lying on the floor. */
export function Skateboard({ position, rotation, color = '#2d63c8' }: { position: Vec3; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.8, 0.02, 0.21]} position={[0, 0.07, 0]} color={color} radius={0.01} />
      <Box size={[0.78, 0.004, 0.2]} position={[0, 0.082, 0]} color="#1a1a1a" />
      {[-0.27, 0.27].map((x) => (
        <group key={x} position={[x, 0.035, 0]}>
          <Box size={[0.04, 0.03, 0.16]} position={[0, 0.015, 0]} color="#b8bec6" metal={0.8} rough={0.3} />
          {[-0.08, 0.08].map((z) => <mesh key={z} position={[0, -0.005, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.028, 0.028, 0.03, 16]} />{plain('#f2d23a', 0.5)}</mesh>)}
        </group>
      ))}
    </group>
  );
}

/** Track hurdle. */
export function Hurdle({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      {[-0.45, 0.45].map((x) => (
        <group key={x}>
          <Box size={[0.03, 0.75, 0.03]} position={[x, 0.37, 0]} color="#c0c6cf" metal={0.6} />
          <Box size={[0.03, 0.03, 0.45]} position={[x, 0.015, -0.1]} color="#c0c6cf" metal={0.6} />
        </group>
      ))}
      <Box size={[0.96, 0.08, 0.02]} position={[0, 0.72, 0]} color="#f2f2f2" radius={0.005} />
      {[-0.3, 0, 0.3].map((x) => <Box key={x} size={[0.15, 0.08, 0.022]} position={[x, 0.72, 0]} color="#1a1a1a" />)}
    </group>
  );
}

/** Laundry bin with sweaty kit hanging out. */
export function LaundryBin({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.28, 0.24, 0.6, 24, 1, true]} /><Mat surface="fabric" color="#4b5a6b" /></mesh>
      <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.28, 0.02, 8, 28]} />{plain('#2b3440')}</mesh>
      <mesh position={[0.05, 0.6, 0.02]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.24, 16, 12]} /><Mat surface="fabric" color="#c8433b" /></mesh>
      <mesh position={[-0.1, 0.66, -0.05]} scale={[1, 0.4, 0.8]}><sphereGeometry args={[0.16, 16, 12]} /><Mat surface="fabric" color="#f2f2f2" /></mesh>
      <Box size={[0.16, 0.36, 0.02]} position={[0.2, 0.48, 0.24]} rotation={[0.15, 0.3, -0.2]} color="#2d63c8" surface="fabric" radius={0.01} />
    </group>
  );
}

/** Mesh bag of balls hung on a hook. */
export function BallBag({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]}><torusGeometry args={[0.03, 0.008, 6, 16]} />{plain('#c0c6cf', 0.3, 0.8)}</mesh>
      <mesh position={[0, -0.12, 0.02]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.005, 0.005, 0.22, 6]} />{plain('#222')}</mesh>
      {[[-0.08, -0.32], [0.08, -0.33], [0, -0.45], [-0.09, -0.5], [0.09, -0.51]].map(([x, y], i) => <BallProp key={i} position={[x, y, 0.1]} color={['#f2d23a', '#d9692b', '#f4f4f4', '#2d63c8', '#d9692b'][i]} kind={i === 1 || i === 4 ? 'basket' : i === 2 ? 'soccer' : 'plain'} radius={0.085} />)}
      <mesh position={[0, -0.42, 0.1]} scale={[1, 1.5, 0.8]}><sphereGeometry args={[0.17, 12, 10]} /><meshStandardMaterial color="#1a1a1a" wireframe transparent opacity={0.6} /></mesh>
    </group>
  );
}

/** Wall-mounted scoreboard. */
export function Scoreboard({ position, home = 3, away = 2, width = 1.4 }: { position: Vec3; home?: number; away?: number; width?: number }) {
  const draw = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.fillStyle = '#121418'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c9d4ff'; fitFont(ctx, 'HOME', w * 0.3, h * 0.16); ctx.fillText('HOME', w * 0.25, h * 0.2);
    fitFont(ctx, 'GUEST', w * 0.3, h * 0.16); ctx.fillText('GUEST', w * 0.75, h * 0.2);
    ctx.fillStyle = '#ff5a3c'; fitFont(ctx, '00', w * 0.3, h * 0.5, 'Courier New');
    ctx.fillText(String(home).padStart(2, '0'), w * 0.25, h * 0.6); ctx.fillText(String(away).padStart(2, '0'), w * 0.75, h * 0.6);
    ctx.fillStyle = '#f2d23a'; fitFont(ctx, '12:00', w * 0.22, h * 0.14, 'Courier New'); ctx.fillText('12:00', w / 2, h * 0.88);
  }, [home, away]);
  return (
    <group position={position}>
      <Box size={[width + 0.08, width * 0.5 + 0.08, 0.08]} position={[0, 0, -0.04]} color="#2b2f36" metal={0.4} radius={0.02} />
      <Picture draw={draw} position={[0, 0, 0.002]} width={width} height={width * 0.5} basic resolution={300} />
    </group>
  );
}

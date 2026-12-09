'use client';

import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { DoubleSide, type Group } from 'three';
import { Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Box, type Vec3 } from '@/game/rooms/daniel-theme/kit';

/* Props for Door 21. Everything sits on the floor at y = 0 (or hangs from its origin) and faces +z. */

const m = (color: string, rough = 0.6, metal = 0) => <meshStandardMaterial color={color} roughness={rough} metalness={metal} />;

/* ---------------- The house ---------------- */

/** A booth door: a deep painted frame with two panelled doors swung open toward you,
 *  a fan window on top, and a glimpse of the next booth through the gap. */
export function Archway({ beyond, floor, trim = '#e8dcc0', door = '#7a2f3a', icon }: { beyond: string; floor: string; trim?: string; door?: string; icon: string }) {
  const W = 1.38; const H = 2.4; const leaf = W / 2;
  return (
    <group>
      {/* Frame with real depth: jambs, lintel and a step */}
      {[-1, 1].map((sx) => (
        <group key={sx}>
          <Box size={[0.2, H + 0.1, 0.36]} position={[sx * (W / 2 + 0.1), (H + 0.1) / 2, 0.18]} color={trim} radius={0.02} />
          {/* Inner reveal, darker, so the opening reads as a passage */}
          <mesh position={[sx * (W / 2 - 0.002), H / 2, 0.17]} rotation={[0, -sx * Math.PI / 2, 0]}><planeGeometry args={[0.34, H]} />{m('#1b1424', 0.9)}</mesh>
        </group>
      ))}
      <Box size={[W + 0.4, 0.16, 0.38]} position={[0, H + 0.08, 0.19]} color={trim} radius={0.02} />
      <Box size={[W + 0.3, 0.06, 0.5]} position={[0, 0.03, 0.25]} color="#6b5a4a" radius={0.01} />
      {/* What you see through the gap */}
      {/* Sits in front of the wall's chair rail and lower band, so the gap shows one even colour */}
      <mesh position={[0, H / 2, 0.09]}><planeGeometry args={[W, H]} /><meshBasicMaterial color={beyond} /></mesh>
      <mesh position={[0, 0.065, 0.22]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W, 0.26]} />{m(floor, 0.9)}</mesh>
      <mesh position={[0, H / 2, 0.095]}><planeGeometry args={[W, H]} /><meshBasicMaterial color="#000" transparent opacity={0.22} /></mesh>
      {/* Fan window above the doors */}
      <mesh position={[0, H + 0.16, 0.16]}><torusGeometry args={[0.8, 0.09, 12, 32, Math.PI]} />{m(trim)}</mesh>
      <mesh position={[0, H + 0.16, 0.12]}><circleGeometry args={[0.72, 32, 0, Math.PI]} /><meshStandardMaterial color="#2a3550" roughness={0.15} metalness={0.3} /></mesh>
      {[0.2, 0.4, 0.6, 0.8].map((k) => (
        <mesh key={k} position={[Math.cos(k * Math.PI) * 0.36, H + 0.16 + Math.sin(k * Math.PI) * 0.36, 0.13]} rotation={[0, 0, k * Math.PI - Math.PI / 2]}>
          <boxGeometry args={[0.025, 0.72, 0.02]} />{m(trim)}
        </mesh>
      ))}
      {/* Two doors, hinged at the jambs and swung open toward the room */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (W / 2), 0.06, 0.34]} rotation={[0, sx * 0.95, 0]}>
          <group position={[-sx * leaf / 2, (H - 0.06) / 2, 0]}>
            <Box size={[leaf - 0.02, H - 0.08, 0.06]} position={[0, 0, 0]} color={door} radius={0.015} />
            {/* Raised panels */}
            {[0.55, -0.45].map((y) => (
              <Box key={y} size={[leaf - 0.2, y > 0 ? 0.8 : 1.0, 0.025]} position={[0, y, 0.035]} color={door} radius={0.02} />
            ))}
            {[0.55, -0.45].map((y) => (
              <mesh key={`t${y}`} position={[0, y, 0.049]}><planeGeometry args={[leaf - 0.26, y > 0 ? 0.72 : 0.92]} /><meshStandardMaterial color="#000" transparent opacity={0.12} /></mesh>
            ))}
            {/* Brass handle near the free edge */}
            <mesh position={[-sx * (leaf / 2 - 0.1), 0.02, 0.06]}><sphereGeometry args={[0.035, 12, 10]} />{m('#d9b45a', 0.3, 0.7)}</mesh>
          </group>
        </group>
      ))}
      {/* Sign medallion */}
      <mesh position={[0, 3.32, 0.2]}><circleGeometry args={[0.2, 28]} />{m(trim)}</mesh>
      <Label text={icon} position={[0, 3.32, 0.21]} size={0.24} />
    </group>
  );
}

export function Chandelier({ position, color = '#e8c26a' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.01, 0.01, 0.6, 6]} />{m('#555')}</mesh>
      <mesh><torusGeometry args={[0.4, 0.025, 8, 32]} />{m(color, 0.3, 0.6)}</mesh>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.4, 0.06, Math.sin(a) * 0.4]}>
            <mesh><cylinderGeometry args={[0.025, 0.025, 0.1, 10]} />{m('#fff6e0')}</mesh>
            <mesh position={[0, 0.08, 0]}><sphereGeometry args={[0.025, 8, 6]} /><meshStandardMaterial color="#ffd27a" emissive="#ffb84d" emissiveIntensity={1.2} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

export function Vase({ position, color = '#2d63c8', flowers = true }: { position: Vec3; color?: string; flowers?: boolean }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.11, 16, 12]} />{m(color, 0.3)}</mesh>
      {flowers && ['#e5484d', '#f2d23a', '#f08acb', '#ffffff'].map((c, i) => (
        <group key={c} position={[Math.cos(i * 1.6) * 0.06, 0.45, Math.sin(i * 1.6) * 0.06]}>
          <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.006, 0.006, 0.24, 6]} />{m('#3f7a3a')}</mesh>
          <mesh><sphereGeometry args={[0.045, 10, 8]} />{m(c)}</mesh>
        </group>
      ))}
    </group>
  );
}

export function ConsoleTable({ position, width = 1.2, color = '#6b3f22' }: { position: Vec3; width?: number; color?: string }) {
  return (
    <group position={position}>
      <Box size={[width, 0.05, 0.35]} position={[0, 0.85, 0]} color={color} radius={0.01} />
      {[-1, 1].map((s) => <Box key={s} size={[0.05, 0.85, 0.05]} position={[s * (width / 2 - 0.05), 0.425, 0.12]} color={color} />)}
      {[-1, 1].map((s) => <Box key={`b${s}`} size={[0.05, 0.85, 0.05]} position={[s * (width / 2 - 0.05), 0.425, -0.12]} color={color} />)}
      <Box size={[width - 0.1, 0.03, 0.3]} position={[0, 0.25, 0]} color={color} />
    </group>
  );
}

export function UmbrellaStand({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.13, 0.11, 0.5, 20, 1, true]} /><meshStandardMaterial color="#4a5a6b" side={DoubleSide} /></mesh>
      {[['#c8433b', 0.2], ['#2d63c8', -0.2], ['#f2d23a', 0.05]].map(([c, a]) => (
        <group key={c as string} rotation={[0, 0, a as number]}>
          <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.035, 0.02, 0.7, 10]} />{m(c as string)}</mesh>
          <mesh position={[0, 0.95, 0]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.04, 0.01, 6, 12, Math.PI]} />{m('#3a2414')}</mesh>
        </group>
      ))}
    </group>
  );
}

export function RotaryPhone({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box size={[0.22, 0.09, 0.2]} position={[0, 0.045, 0]} color="#c8433b" radius={0.03} />
      <mesh position={[0, 0.095, 0.03]} rotation={[-Math.PI / 2 + 0.3, 0, 0]}><circleGeometry args={[0.06, 20]} />{m('#f4efe0')}</mesh>
      <mesh position={[0, 0.13, -0.04]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.025, 0.18, 6, 10]} />{m('#c8433b')}</mesh>
    </group>
  );
}

export function DogBed({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} scale={[1, 0.35, 0.8]}><torusGeometry args={[0.32, 0.14, 12, 28]} />{m('#7a5a8a', 0.9)}</mesh>
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><circleGeometry args={[0.32, 24]} />{m('#d9c7b0', 0.9)}</mesh>
      {/* Bone */}
      <group position={[0.1, 0.08, 0.05]} rotation={[0, 0.6, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />{m('#f4efe0')}</mesh>
        {[-0.08, 0.08].map((x) => [-0.02, 0.02].map((z) => <mesh key={`${x}${z}`} position={[x, 0, z]}><sphereGeometry args={[0.025, 8, 6]} />{m('#f4efe0')}</mesh>))}
      </group>
    </group>
  );
}

export function WallHooks({ position, items }: { position: Vec3; items: { color: string; kind: 'scarf' | 'bag' | 'cap' }[] }) {
  return (
    <group position={position}>
      <Box size={[0.3 * items.length + 0.2, 0.08, 0.04]} position={[0, 0, 0.02]} color="#6b3f22" radius={0.01} />
      {items.map((it, i) => {
        const x = -0.15 * (items.length - 1) + i * 0.3;
        return (
          <group key={i} position={[x, 0, 0.06]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.08, 8]} />{m('#c9a227', 0.3, 0.6)}</mesh>
            {it.kind === 'scarf' && <Box size={[0.12, 0.6, 0.03]} position={[0, -0.3, 0.02]} color={it.color} radius={0.02} />}
            {it.kind === 'bag' && <Box size={[0.25, 0.32, 0.12]} position={[0, -0.22, 0.05]} color={it.color} radius={0.05} />}
            {it.kind === 'cap' && <mesh position={[0, -0.08, 0.04]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{m(it.color)}</mesh>}
          </group>
        );
      })}
    </group>
  );
}

export function Sconce({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <Box size={[0.1, 0.16, 0.04]} position={[0, 0, 0.02]} color="#c9a227" metal={0.6} radius={0.01} />
      <mesh position={[0, 0.12, 0.1]}><coneGeometry args={[0.09, 0.14, 16, 1, true]} /><meshStandardMaterial color="#fff2d0" emissive="#ffd27a" emissiveIntensity={0.6} side={DoubleSide} /></mesh>
    </group>
  );
}

/* ---------------- Nursery ---------------- */

export function Bunting({ position, width = 6, colors = ['#e5484d', '#f2d23a', '#3fae5a', '#2d8fd8', '#9a4ac8'] }: { position: Vec3; width?: number; colors?: string[] }) {
  const n = Math.floor(width / 0.4);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => {
        const x = -width / 2 + (i + 0.5) * (width / n);
        const y = -Math.sin((i / (n - 1)) * Math.PI) * 0.25;
        return (
          <mesh key={i} position={[x, y - 0.12, 0]} rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.13, 0.24, 3]} />{m(colors[i % colors.length])}
          </mesh>
        );
      })}
    </group>
  );
}

export function ToyBlocks({ position }: { position: Vec3 }) {
  const blocks: [number, number, number, string, string][] = [[0, 0, 0, '#e5484d', 'A'], [0.17, 0, 0.02, '#2d8fd8', 'B'], [0.08, 0.15, 0.01, '#f2d23a', 'C'], [-0.16, 0, 0.1, '#3fae5a', 'D']];
  return (
    <group position={position}>
      {blocks.map(([x, y, z, c, l]) => (
        <group key={l} position={[x, y + 0.075, z]} rotation={[0, x * 2, 0]}>
          <Box size={[0.15, 0.15, 0.15]} position={[0, 0, 0]} color={c} radius={0.015} />
          <Label text={l} position={[0, 0, 0.077]} size={0.1} color="#fff" />
        </group>
      ))}
    </group>
  );
}

export function RockingHorse({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.45, 0.025, 8, 32, Math.PI / 2.5]} />{m('#8a5a33')}</mesh>
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]}><capsuleGeometry args={[0.13, 0.35, 6, 12]} />{m('#f4efe0')}</mesh>
      <mesh position={[0, 0.72, 0.28]} rotation={[0.5, 0, 0]}><capsuleGeometry args={[0.08, 0.2, 6, 12]} />{m('#f4efe0')}</mesh>
      <Box size={[0.03, 0.2, 0.18]} position={[0, 0.82, 0.18]} color="#c8433b" />
      {[[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.28, z]}><cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />{m('#f4efe0')}</mesh>)}
      <Box size={[0.22, 0.04, 0.22]} position={[0, 0.65, -0.02]} color="#c8433b" radius={0.02} />
    </group>
  );
}

export function TeaSet({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0]} scale={[1, 0.85, 1]}><sphereGeometry args={[0.09, 16, 12]} />{m('#ffffff', 0.3)}</mesh>
      <mesh position={[0.1, 0.09, 0]} rotation={[0, 0, -0.8]}><cylinderGeometry args={[0.012, 0.02, 0.1, 8]} />{m('#ffffff')}</mesh>
      <mesh position={[0, 0.17, 0]}><sphereGeometry args={[0.02, 8, 6]} />{m('#f08acb')}</mesh>
      {[[-0.22, 0.05], [0.24, -0.05], [0.0, 0.2]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.006, 0]}><cylinderGeometry args={[0.07, 0.07, 0.012, 20]} />{m('#ffffff')}</mesh>
          <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.04, 0.03, 0.06, 16]} />{m('#f08acb')}</mesh>
        </group>
      ))}
    </group>
  );
}

export function Kite({ position, color = '#2d8fd8' }: { position: Vec3; color?: string }) {
  return (
    <group position={position} rotation={[0, 0, 0.3]}>
      <mesh rotation={[0, 0, Math.PI / 4]} scale={[1, 1.4, 1]}><planeGeometry args={[0.5, 0.5]} /><meshStandardMaterial color={color} side={DoubleSide} /></mesh>
      <Box size={[0.015, 0.95, 0.01]} position={[0, 0, 0.01]} color="#5a3420" />
      <Box size={[0.68, 0.015, 0.01]} position={[0, 0.1, 0.01]} color="#5a3420" />
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.sin(i) * 0.08, -0.55 - i * 0.14, 0.01]} rotation={[0, 0, i]}><planeGeometry args={[0.08, 0.05]} /><meshStandardMaterial color={['#e5484d', '#f2d23a'][i % 2]} side={DoubleSide} /></mesh>)}
    </group>
  );
}

export function Cushion({ position, color, rotation }: { position: Vec3; color: string; rotation?: Vec3 }) {
  return <mesh position={position} rotation={rotation} scale={[1, 0.4, 1]}><sphereGeometry args={[0.22, 16, 12]} />{m(color, 0.9)}</mesh>;
}

export function Teddy({ position, color = '#a8743f', scale = 1 }: { position: Vec3; color?: string; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.22, 0]}><sphereGeometry args={[0.2, 16, 12]} />{m(color, 0.9)}</mesh>
      <mesh position={[0, 0.52, 0]}><sphereGeometry args={[0.15, 16, 12]} />{m(color, 0.9)}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.11, 0.65, 0]}><sphereGeometry args={[0.055, 10, 8]} />{m(color, 0.9)}</mesh>)}
      <mesh position={[0, 0.49, 0.13]}><sphereGeometry args={[0.05, 10, 8]} />{m('#e8d3b0')}</mesh>
      {[-1, 1].map((s) => <mesh key={`a${s}`} position={[s * 0.2, 0.28, 0.05]}><sphereGeometry args={[0.07, 10, 8]} />{m(color, 0.9)}</mesh>)}
    </group>
  );
}

/* ---------------- Music room ---------------- */

export function Gramophone({ position }: { position: Vec3 }) {
  const horn = useRef<Group>(null);
  return (
    <group position={position}>
      <Box size={[0.4, 0.2, 0.4]} position={[0, 0.1, 0]} color="#6b3f22" radius={0.02} />
      <mesh position={[0, 0.21, 0]}><cylinderGeometry args={[0.16, 0.16, 0.01, 28]} />{m('#141414', 0.3)}</mesh>
      <group ref={horn} position={[0.1, 0.25, -0.05]}>
        <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.012, 0.012, 0.3, 8]} />{m('#c9a227', 0.3, 0.7)}</mesh>
        <mesh position={[-0.05, 0.42, 0.1]} rotation={[-0.8, 0, 0.3]}><coneGeometry args={[0.22, 0.4, 24, 1, true]} /><meshStandardMaterial color="#c9a227" metalness={0.6} roughness={0.3} side={DoubleSide} /></mesh>
      </group>
    </group>
  );
}

export function Speaker({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Box size={[0.45, 0.8, 0.35]} position={[0, 0.4, 0]} color="#1f1f24" radius={0.02} />
      {[0.55, 0.25].map((y, i) => (
        <group key={y} position={[0, y, 0.176]}>
          <mesh><circleGeometry args={[i ? 0.15 : 0.08, 24]} />{m('#3a3a44')}</mesh>
          <mesh position={[0, 0, 0.002]}><circleGeometry args={[i ? 0.05 : 0.03, 16]} />{m('#111')}</mesh>
        </group>
      ))}
    </group>
  );
}

export function Cymbal({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.6, 0]}><cylinderGeometry args={[0.012, 0.012, 1.2, 8]} />{m('#888', 0.3, 0.8)}</mesh>
      <mesh position={[0, 1.2, 0]} rotation={[0.2, 0, 0]}><cylinderGeometry args={[0.28, 0.02, 0.03, 32]} />{m('#d9b24a', 0.25, 0.7)}</mesh>
      {[0, 2.1, 4.2].map((a) => <mesh key={a} position={[Math.cos(a) * 0.2, 0.15, Math.sin(a) * 0.2]} rotation={[Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4]}><cylinderGeometry args={[0.01, 0.01, 0.35, 6]} />{m('#888', 0.3, 0.8)}</mesh>)}
    </group>
  );
}

export function Violin({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, -0.12, 0]} scale={[1, 1.2, 0.3]}><sphereGeometry args={[0.13, 16, 12]} />{m('#a8582a', 0.4)}</mesh>
      <mesh position={[0, 0.08, 0]} scale={[0.85, 1, 0.3]}><sphereGeometry args={[0.1, 16, 12]} />{m('#a8582a', 0.4)}</mesh>
      <Box size={[0.035, 0.32, 0.03]} position={[0, 0.32, 0]} color="#2a1a10" />
      <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.03, 8, 6]} />{m('#2a1a10')}</mesh>
    </group>
  );
}

export function MusicNote({ position, color = '#e8c26a', size = 0.5 }: { position: Vec3; color?: string; size?: number }) {
  return <Label text="♪" position={position} size={size} color={color} />;
}

/* ---------------- Conservatory ---------------- */

export function Rock({ position, scale = 1, color = '#8a8678' }: { position: Vec3; scale?: number; color?: string }) {
  return <mesh position={[position[0], position[1] + 0.12 * scale, position[2]]} scale={[scale, scale * 0.7, scale * 0.9]}><dodecahedronGeometry args={[0.2, 0]} />{m(color, 0.95)}</mesh>;
}

export function Log({ position, rotation, length = 1 }: { position: Vec3; rotation?: Vec3; length?: number }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.15, 0.15, length, 16]} />{m('#6b4a2a', 0.95)}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * length / 2 + s * 0.001, 0.15, 0]} rotation={[0, s * Math.PI / 2, 0]}><circleGeometry args={[0.14, 16]} />{m('#c9a066')}</mesh>)}
    </group>
  );
}

export function Mushroom({ position, scale = 1, color = '#c8433b' }: { position: Vec3; scale?: number; color?: string }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.03, 0.04, 0.16, 10]} />{m('#f4efe0')}</mesh>
      <mesh position={[0, 0.16, 0]}><sphereGeometry args={[0.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />{m(color)}</mesh>
      {[0, 2, 4].map((a) => <mesh key={a} position={[Math.cos(a) * 0.06, 0.23, Math.sin(a) * 0.06]}><sphereGeometry args={[0.014, 6, 4]} />{m('#ffffff')}</mesh>)}
    </group>
  );
}

export function Butterfly({ position, color = '#f08a3c' }: { position: Vec3; color?: string }) {
  const ref = useRef<Group>(null);
  const seed = position[0] * 3 + position[1];
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + seed;
    ref.current.position.set(position[0] + Math.sin(t * 0.5) * 0.4, position[1] + Math.sin(t * 1.3) * 0.15, position[2] + Math.cos(t * 0.4) * 0.2);
    ref.current.children.forEach((c, i) => { if (i < 2) c.rotation.y = (i ? -1 : 1) * (0.3 + Math.abs(Math.sin(t * 12)) * 0.9); });
  });
  return (
    <group ref={ref} position={position}>
      {[1, -1].map((s) => <mesh key={s} position={[s * 0.04, 0, 0]}><circleGeometry args={[0.05, 12]} /><meshStandardMaterial color={color} side={DoubleSide} /></mesh>)}
      <mesh><capsuleGeometry args={[0.008, 0.05, 4, 6]} />{m('#222')}</mesh>
    </group>
  );
}

export function Parrot({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.16, 0]} scale={[0.8, 1.3, 0.8]}><sphereGeometry args={[0.1, 14, 10]} />{m('#e5484d')}</mesh>
      <mesh position={[0, 0.33, 0.02]}><sphereGeometry args={[0.07, 14, 10]} />{m('#e5484d')}</mesh>
      <mesh position={[0, 0.32, 0.09]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.03, 0.07, 8]} />{m('#f2d23a')}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.08, 0.16, -0.01]} scale={[0.3, 1, 0.8]}><sphereGeometry args={[0.1, 10, 8]} />{m('#2d8fd8')}</mesh>)}
      <Box size={[0.06, 0.25, 0.02]} position={[0, -0.05, -0.06]} rotation={[0.3, 0, 0]} color="#3fae5a" />
      {[-0.03, 0.03].map((x) => <mesh key={x} position={[x, 0.36, 0.06]}><sphereGeometry args={[0.012, 6, 4]} />{m('#111')}</mesh>)}
    </group>
  );
}

export function Perch({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]}><cylinderGeometry args={[0.02, 0.03, 1.4, 8]} />{m('#7a5a30')}</mesh>
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />{m('#7a5a30')}</mesh>
      <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.2, 0.22, 0.04, 16]} />{m('#5a4020')}</mesh>
      <Parrot position={[0.1, 1.42, 0]} />
    </group>
  );
}

export function Backpack({ position, color = '#a86a2a', rotation }: { position: Vec3; color?: string; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.4, 0.5, 0.22]} position={[0, 0.25, 0]} color={color} radius={0.06} />
      <Box size={[0.3, 0.18, 0.06]} position={[0, 0.17, 0.13]} color="#7a4a1a" radius={0.03} />
      <mesh position={[0, 0.55, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]}><torusGeometry args={[0.1, 0.02, 6, 16, Math.PI]} />{m('#5a3a1a')}</mesh>
      <mesh position={[0, 0.48, 0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.07, 0.07, 0.42, 14]} />{m('#3f7a3a')}</mesh>
    </group>
  );
}

export function RopeCoil({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0, 0.03 + i * 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.18 - i * 0.015, 0.02, 6, 24]} />{m('#c9a066', 0.95)}</mesh>)}
    </group>
  );
}

export function Lantern({ position, lit = true }: { position: Vec3; lit?: boolean }) {
  return (
    <group position={position}>
      <Box size={[0.18, 0.03, 0.18]} position={[0, 0.015, 0]} color="#2a2a2a" />
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.07, 0.07, 0.22, 12]} /><meshStandardMaterial color="#ffe9a8" emissive="#ffb84d" emissiveIntensity={lit ? 1.4 : 0} transparent opacity={0.85} /></mesh>
      <mesh position={[0, 0.3, 0]}><coneGeometry args={[0.1, 0.1, 12]} />{m('#2a2a2a')}</mesh>
      <mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.04, 0.008, 6, 16]} />{m('#2a2a2a')}</mesh>
    </group>
  );
}

export function Tent({ position, rotation, color = '#d98a3a' }: { position: Vec3; rotation?: Vec3; color?: string }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.85, 1.0, 4]} />{m(color, 0.9)}</mesh>
      <mesh position={[0, 0.3, 0.6]} rotation={[0, 0, 0]}><planeGeometry args={[0.4, 0.55]} />{m('#5a3a1a', 0.9)}</mesh>
    </group>
  );
}

export function Bamboo({ position, height = 2.6 }: { position: Vec3; height?: number }) {
  const n = Math.floor(height / 0.4);
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[0, 0.2 + i * 0.4, 0]}>
          <mesh><cylinderGeometry args={[0.04, 0.045, 0.38, 10]} />{m('#7fb84a')}</mesh>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.05, 0.05, 0.03, 10]} />{m('#5a8a32')}</mesh>
        </group>
      ))}
      <mesh position={[0.15, height - 0.2, 0]} rotation={[0, 0, -0.8]} scale={[1, 0.3, 1]}><sphereGeometry args={[0.18, 8, 6]} />{m('#3f7a3a')}</mesh>
    </group>
  );
}

export function Flower({ position, color = '#f08acb' }: { position: Vec3; color?: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.008, 0.008, 0.3, 6]} />{m('#3f7a3a')}</mesh>
      {Array.from({ length: 5 }, (_, i) => <mesh key={i} position={[Math.cos(i * 1.256) * 0.05, 0.31, Math.sin(i * 1.256) * 0.05]}><sphereGeometry args={[0.035, 8, 6]} />{m(color)}</mesh>)}
      <mesh position={[0, 0.32, 0]}><sphereGeometry args={[0.03, 8, 6]} />{m('#f2d23a')}</mesh>
    </group>
  );
}

export function Pond({ position, size = [1.2, 0.8] }: { position: Vec3; size?: [number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[size[0], size[1], 1]}><circleGeometry args={[0.5, 32]} />{m('#4fa8c8', 0.2)}</mesh>
      {Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * size[0] * 0.52, 0.06, Math.sin(a) * size[1] * 0.52]} scale={[1, 0.6, 1]}><dodecahedronGeometry args={[0.1, 0]} />{m('#8a8678', 0.95)}</mesh>; })}
      <mesh position={[0.15, 0.02, 0.05]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.12, 16, 0.3, Math.PI * 1.7]} />{m('#3fae5a')}</mesh>
    </group>
  );
}

/* ---------------- Attic ---------------- */

/** Furniture hidden under a dust sheet. */
export function CoveredFurniture({ position, size = [1, 1, 0.6], rotation }: { position: Vec3; size?: [number, number, number]; rotation?: Vec3 }) {
  const [w, h, d] = size;
  return (
    <group position={position} rotation={rotation}>
      <Box size={[w, h, d]} position={[0, h / 2, 0]} color="#d8d2c8" radius={0.12} />
      <mesh position={[0, 0.06, 0]} scale={[w * 0.62, 0.12, d * 0.7]}><sphereGeometry args={[1, 16, 8]} />{m('#cfc8bc', 0.95)}</mesh>
    </group>
  );
}

export function Candle({ position, height = 0.25 }: { position: Vec3; height?: number }) {
  const flame = useRef<Group>(null);
  useFrame(({ clock }) => { if (flame.current) flame.current.scale.y = 1 + Math.sin(clock.elapsedTime * 12 + position[0]) * 0.15; });
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]}><cylinderGeometry args={[0.035, 0.04, height, 12]} />{m('#efe6d0')}</mesh>
      <group ref={flame} position={[0, height + 0.04, 0]}>
        <mesh scale={[1, 1.8, 1]}><sphereGeometry args={[0.022, 8, 6]} /><meshBasicMaterial color="#ffcf5a" /></mesh>
      </group>
    </group>
  );
}

export function Suitcase({ position, color = '#7a3a2a', rotation }: { position: Vec3; color?: string; rotation?: Vec3 }) {
  return (
    <group position={position} rotation={rotation}>
      <Box size={[0.7, 0.45, 0.22]} position={[0, 0.225, 0]} color={color} radius={0.04} />
      {[-0.25, 0.25].map((x) => <Box key={x} size={[0.05, 0.46, 0.23]} position={[x, 0.225, 0]} color="#3a2414" />)}
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.015, 6, 14, Math.PI]} />{m('#3a2414')}</mesh>
    </group>
  );
}

export function RockingChair({ position, rotation }: { position: Vec3; rotation?: Vec3 }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.x = Math.sin(clock.elapsedTime * 1.2) * 0.12; });
  return (
    <group position={position} rotation={rotation}>
      <group ref={ref}>
        {[-0.25, 0.25].map((x) => <mesh key={x} position={[x, 0.08, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.5, 0.02, 6, 24, Math.PI / 3]} />{m('#5a3420')}</mesh>)}
        <Box size={[0.55, 0.05, 0.5]} position={[0, 0.45, 0]} color="#6b3f22" />
        <Box size={[0.55, 0.7, 0.05]} position={[0, 0.85, -0.25]} rotation={[-0.15, 0, 0]} color="#6b3f22" />
        {[[-0.25, 0.2], [0.25, 0.2], [-0.25, -0.2], [0.25, -0.2]].map(([x, z]) => <Box key={`${x}${z}`} size={[0.04, 0.4, 0.04]} position={[x, 0.25, z]} color="#5a3420" />)}
      </group>
    </group>
  );
}

export function HangingBat({ position }: { position: Vec3 }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => { if (ref.current) ref.current.rotation.z = Math.sin(clock.elapsedTime * 1.5 + position[0]) * 0.15; });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.004, 0.004, 0.1, 4]} />{m('#222')}</mesh>
      <mesh position={[0, -0.16, 0]} scale={[0.8, 1.2, 0.8]}><sphereGeometry args={[0.06, 10, 8]} />{m('#2a2233')}</mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.06, -0.15, 0]} rotation={[0, 0, s * 0.3]} scale={[0.6, 1.4, 0.2]}><sphereGeometry args={[0.06, 8, 6]} />{m('#2a2233')}</mesh>)}
      {[-0.02, 0.02].map((x) => <mesh key={x} position={[x, -0.2, 0.05]}><sphereGeometry args={[0.008, 6, 4]} /><meshBasicMaterial color="#ff5a5a" /></mesh>)}
    </group>
  );
}

export function MoonWindow({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh><circleGeometry args={[0.5, 32]} /><meshBasicMaterial color="#1a1840" /></mesh>
      <mesh position={[0.12, 0.1, 0.005]}><circleGeometry args={[0.16, 24]} /><meshBasicMaterial color="#f4ecd0" /></mesh>
      <mesh position={[0.2, 0.14, 0.006]}><circleGeometry args={[0.14, 24]} /><meshBasicMaterial color="#1a1840" /></mesh>
      {[[-0.25, 0.2], [-0.1, -0.25], [0.3, -0.15], [-0.3, -0.05]].map(([x, y]) => <mesh key={`${x}${y}`} position={[x, y, 0.005]}><circleGeometry args={[0.015, 6]} /><meshBasicMaterial color="#fff" /></mesh>)}
      <mesh position={[0, 0, 0.01]}><torusGeometry args={[0.5, 0.05, 8, 32]} />{m('#3a2a1a')}</mesh>
      <Box size={[1.0, 0.04, 0.02]} position={[0, 0, 0.012]} color="#3a2a1a" />
      <Box size={[0.04, 1.0, 0.02]} position={[0, 0, 0.012]} color="#3a2a1a" />
    </group>
  );
}

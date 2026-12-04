'use client';

import { useMemo } from 'react';
import { CanvasTexture, Color, RepeatWrapping, SRGBColorSpace, type Texture } from 'three';
import { artStyle, useStore } from './store';

/**
 * Procedural PBR materials: every surface gets a color map, a normal map (bumps, grain, seams)
 * and a roughness map, generated once in a canvas and cached. No downloads needed.
 */
export type Surface =
  | 'wood' | 'floorboards' | 'concrete' | 'brick' | 'tile' | 'metal' | 'brushed' | 'fabric'
  | 'felt' | 'grass' | 'leather' | 'carpet' | 'court' | 'paper' | 'plastic' | 'rubber' | 'plaster' | 'cork';

const SIZE = 256;

function hash(x: number, y: number, seed: number) {
  const s = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise(x: number, y: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number, seed: number, octaves = 4) {
  let value = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    value += amp * valueNoise(x * freq, y * freq, seed + i * 13);
    freq *= 2;
    amp *= 0.5;
  }
  return value;
}

/** Height field 0..1 for each surface kind (tileable enough at this scale). */
function height(kind: Surface, x: number, y: number): number {
  const u = x / SIZE;
  const v = y / SIZE;
  switch (kind) {
    case 'wood': {
      // Long grain running left-right, gently warped; fine streaks on top.
      // Tileable: every term repeats across u and v.
      const warp = Math.sin(u * Math.PI * 2) * 0.12 + Math.sin(u * Math.PI * 6 + 1) * 0.05;
      const grain = Math.sin((v * 5 + warp) * Math.PI * 2);
      const streak = fbm(3.3, (v + warp * 0.3) * 64, 2, 3);
      return 0.5 + grain * 0.06 + streak * 0.14;
    }
    case 'floorboards': {
      const board = Math.floor(u * 6);
      const seam = (u * 6) % 1 < 0.03 || ((v + board * 0.37) * 2) % 1 < 0.012 ? 0 : 1;
      const grain = fbm(u * 60, v * 3 + board * 7, board, 3);
      return seam * (0.55 + grain * 0.25 + ((board * 7) % 3) * 0.06);
    }
    case 'brick': {
      const row = Math.floor(v * 8);
      const shift = row % 2 ? 0.125 : 0;
      const mortar = (v * 8) % 1 < 0.08 || ((u + shift) * 4) % 1 < 0.04;
      return mortar ? 0.1 : 0.65 + fbm(u * 20, v * 20, 4) * 0.3;
    }
    case 'tile': {
      const grout = (u * 4) % 1 < 0.03 || (v * 4) % 1 < 0.03;
      return grout ? 0.15 : 0.85 + fbm(u * 8, v * 8, 5) * 0.05;
    }
    case 'concrete': return 0.45 + fbm(u * 8, v * 8, 6, 5) * 0.4 + (hash(x, y, 7) > 0.995 ? -0.3 : 0);
    case 'plaster': return 0.5 + fbm(u * 6, v * 6, 8, 5) * 0.25;
    case 'metal': return 0.5 + fbm(u * 4, v * 4, 9) * 0.1;
    case 'brushed': return 0.5 + (hash(0, y, 10) - 0.5) * 0.3 + fbm(u * 200, v * 2, 11) * 0.1;
    case 'fabric': return 0.5 + Math.sin(x * 1.6) * 0.15 + Math.sin(y * 1.6) * 0.15 + fbm(u * 30, v * 30, 12) * 0.1;
    case 'felt': return 0.5 + fbm(u * 60, v * 60, 13, 3) * 0.2;
    case 'carpet': return 0.4 + hash(x, y, 14) * 0.4 + fbm(u * 10, v * 10, 15) * 0.2;
    case 'grass': return 0.3 + fbm(u * 80, v * 16, 16, 3) * 0.6 + (Math.floor(v * 8) % 2) * 0.05;
    case 'leather': return 0.5 + fbm(u * 25, v * 25, 17, 5) * 0.35;
    case 'court': return 0.5 + Math.sin((v * 3 + fbm(u * 3, v * 25, 18)) * Math.PI * 12) * 0.1 + ((u * 5) % 1 < 0.015 ? -0.3 : 0);
    case 'paper': return 0.5 + fbm(u * 30, v * 30, 19, 4) * 0.15;
    case 'cork': return 0.4 + hash(x, y, 20) * 0.5;
    case 'plastic': return 0.5 + fbm(u * 3, v * 3, 21) * 0.05;
    case 'rubber': return 0.5 + fbm(u * 40, v * 40, 22, 3) * 0.25 + (hash(x, y, 23) > 0.97 ? 0.15 : 0);
    default: return 0.5;
  }
}

const ROUGHNESS: Record<Surface, [number, number]> = {
  wood: [0.55, 0.75], floorboards: [0.45, 0.7], concrete: [0.8, 0.95], brick: [0.8, 0.95], tile: [0.15, 0.5],
  metal: [0.25, 0.4], brushed: [0.3, 0.5], fabric: [0.85, 1], felt: [0.9, 1], grass: [0.85, 1], leather: [0.45, 0.7],
  carpet: [0.95, 1], court: [0.3, 0.5], paper: [0.85, 1], plastic: [0.3, 0.45], rubber: [0.8, 0.95], plaster: [0.85, 0.95], cork: [0.9, 1],
};

const NORMAL_STRENGTH: Partial<Record<Surface, number>> = { brick: 6, tile: 4, floorboards: 4, concrete: 2.5, wood: 2, carpet: 3, grass: 3, leather: 3, fabric: 2.5, cork: 3, rubber: 3 };

interface MaterialMaps { map: Texture; normalMap: Texture; roughnessMap: Texture }

const cache = new Map<string, MaterialMaps>();
/** Height, normal and roughness only depend on the surface kind, so they are built once per kind. */
const kindCache = new Map<Surface, { height: Float32Array; normalMap: Texture; roughnessMap: Texture }>();

const makeCanvas = () => {
  const c = document.createElement('canvas');
  c.width = SIZE;
  c.height = SIZE;
  return c;
};
const toTexture = (canvas: HTMLCanvasElement, srgb: boolean) => {
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.anisotropy = 8;
  if (srgb) texture.colorSpace = SRGBColorSpace;
  return texture;
};

function buildKind(kind: Surface) {
  const found = kindCache.get(kind);
  if (found) return found;
  const h = new Float32Array(SIZE * SIZE);
  for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) h[y * SIZE + x] = height(kind, x, y);
  const normalCanvas = makeCanvas();
  const roughCanvas = makeCanvas();
  const nc = normalCanvas.getContext('2d')!;
  const rc = roughCanvas.getContext('2d')!;
  const ni = nc.createImageData(SIZE, SIZE);
  const ri = rc.createImageData(SIZE, SIZE);
  const strength = NORMAL_STRENGTH[kind] ?? 1.5;
  const [r0, r1] = ROUGHNESS[kind];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const i = y * SIZE + x;
      const v = h[i];
      const l = h[y * SIZE + ((x - 1 + SIZE) % SIZE)];
      const r = h[y * SIZE + ((x + 1) % SIZE)];
      const t = h[((y - 1 + SIZE) % SIZE) * SIZE + x];
      const b = h[((y + 1) % SIZE) * SIZE + x];
      let nx = (l - r) * strength;
      let ny = (t - b) * strength;
      let nz = 1;
      const len = Math.hypot(nx, ny, nz);
      nx /= len; ny /= len; nz /= len;
      ni.data[i * 4] = (nx * 0.5 + 0.5) * 255;
      ni.data[i * 4 + 1] = (ny * 0.5 + 0.5) * 255;
      ni.data[i * 4 + 2] = (nz * 0.5 + 0.5) * 255;
      ni.data[i * 4 + 3] = 255;
      const rough = (r0 + (r1 - r0) * (1 - v)) * 255;
      ri.data[i * 4] = rough; ri.data[i * 4 + 1] = rough; ri.data[i * 4 + 2] = rough; ri.data[i * 4 + 3] = 255;
    }
  }
  nc.putImageData(ni, 0, 0);
  rc.putImageData(ri, 0, 0);
  const built = { height: h, normalMap: toTexture(normalCanvas, false), roughnessMap: toTexture(roughCanvas, false) };
  kindCache.set(kind, built);
  return built;
}

function build(kind: Surface, color: string, soft = false): MaterialMaps {
  const k = buildKind(kind);
  const colorCanvas = makeCanvas();
  const cc = colorCanvas.getContext('2d')!;
  const ci = cc.createImageData(SIZE, SIZE);
  const base = new Color(color);
  const R = base.r * 255; const G = base.g * 255; const B = base.b * 255;
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    // Storybook: almost flat paint with a faint brushed texture.
    const shade = soft ? 0.93 + k.height[i] * 0.12 : 0.72 + k.height[i] * 0.5;
    ci.data[i * 4] = Math.min(255, R * shade);
    ci.data[i * 4 + 1] = Math.min(255, G * shade);
    ci.data[i * 4 + 2] = Math.min(255, B * shade);
    ci.data[i * 4 + 3] = 255;
  }
  cc.putImageData(ci, 0, 0);
  return { map: toTexture(colorCanvas, true), normalMap: k.normalMap, roughnessMap: k.roughnessMap };
}

function maps(kind: Surface, color: string, repeat: [number, number], soft = false) {
  const key = `${kind}|${color}|${repeat.join('x')}|${soft ? 's' : 'r'}`;
  let found = cache.get(key);
  if (!found) {
    const baseKey = `${kind}|${color}|${soft ? 's' : 'r'}`;
    let base = cache.get(baseKey);
    if (!base) {
      base = build(kind, color, soft);
      cache.set(baseKey, base);
    }
    if (repeat[0] === 1 && repeat[1] === 1) {
      found = base;
    } else {
      const clone = (t: Texture) => { const c = t.clone(); c.repeat.set(repeat[0], repeat[1]); c.needsUpdate = true; return c; };
      found = { map: clone(base.map), normalMap: clone(base.normalMap), roughnessMap: clone(base.roughnessMap) };
    }
    cache.set(key, found);
  }
  return found;
}

const METALLIC: Partial<Record<Surface, number>> = { metal: 0.9, brushed: 0.85 };

export interface MatProps {
  surface: Surface;
  color: string;
  repeat?: [number, number];
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  attach?: string;
  normalScale?: number;
}

/** A physically based material with procedural textures. */
export function Mat({ surface, color, repeat = [1, 1], metalness, emissive, emissiveIntensity, transparent, opacity, attach, normalScale = 1 }: MatProps) {
  const soft = useStore(artStyle) === 'storybook';
  const m = useMemo(() => (typeof document === 'undefined' ? null : maps(surface, color, repeat, soft)), [surface, color, repeat, soft]);
  const metal = metalness ?? METALLIC[surface] ?? 0;
  return (
    <meshStandardMaterial
      key={soft ? 'soft' : 'pbr'}
      attach={attach}
      map={m?.map}
      normalMap={soft ? null : m?.normalMap}
      normalScale={[normalScale, normalScale]}
      roughnessMap={soft ? null : m?.roughnessMap}
      roughness={soft ? 0.85 : 1}
      metalness={soft ? metal * 0.5 : metal}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity ?? 1}
      transparent={transparent}
      opacity={opacity}
      envMapIntensity={1}
    />
  );
}

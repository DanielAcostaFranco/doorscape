'use client';

import { useCursor } from '@react-three/drei';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Select } from '@react-three/postprocessing';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CanvasTexture, Group, Object3D, Plane, Quaternion, SRGBColorSpace, Vector3, type Mesh, type MeshStandardMaterial, type Ray } from 'three';
import { sfx, type Sfx } from './audio';
import { useGameContext } from './game';
import { createStore, focusStore, holdMeter, useStore } from './store';

type V3 = [number, number, number];

/* ------------------------------------------------------------------ */
/* Clickable objects                                                   */
/* ------------------------------------------------------------------ */

export interface InteractiveProps {
  id: string;
  position?: V3;
  rotation?: V3;
  scale?: number | V3;
  children: ReactNode;
  /** Defaults to opening the object's card. */
  onSelect?: (id: string) => void;
  /** Called when the player clicks with an inventory item in hand. Return true if it worked. */
  onUse?: (itemId: string) => boolean;
  onDouble?: () => void;
  sound?: Sfx | null;
  disabled?: boolean;
  /** Camera close-up: width and height (meters) to frame. Clicking flies the camera to the object so small things fill the screen. */
  focus?: [number, number];
  /** Direction (object-local) the camera looks from during a close-up. Defaults to straight out of the wall (+z). */
  focusFrom?: V3;
}

/** Fly the camera to an object. `normal` is the object's local +z (out of the wall, into the room). */
export function focusOn(id: string, object: Object3D, size: [number, number], from: V3 = [0, 0, 1]) {
  const point = object.getWorldPosition(new Vector3());
  const normal = new Vector3(...from).normalize().applyQuaternion(object.getWorldQuaternion(new Quaternion()));
  focusStore.set({ id, point: point.toArray() as V3, normal: normal.toArray() as V3, size });
}

/** Hover outline + pointer cursor + click, double click, right click (examine), and "use item on". */
export function Interactive({ id, position, rotation, scale, children, onSelect, onUse, onDouble, sound = 'click', disabled, focus, focusFrom }: InteractiveProps) {
  const game = useGameContext();
  const ref = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !disabled);

  function click(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    if (disabled) return;
    if (game?.inHand) {
      const ok = onUse?.(game.inHand);
      if (!ok) { sfx('buzz'); game.coachSay(`The ${game.items[game.inHand]?.label ?? 'item'} doesn't do anything there.`, 3500); }
      return;
    }
    // A click inside a close-up area that isn't zoomed in yet just zooms in first.
    let node: Object3D | null = ref.current?.parent ?? null;
    while (node) {
      const f = node.userData.focus as { id: string; size: [number, number]; from?: V3; anchor?: () => Object3D | null } | undefined;
      if (f) {
        if (focusStore.get()?.id !== f.id) { focusOn(f.id, f.anchor?.() ?? node, f.size, f.from); sfx('click'); return; }
        break;
      }
      node = node.parent;
    }
    if (sound) sfx(sound);
    if (focus && ref.current && focusStore.get()?.id !== id) focusOn(id, ref.current, focus, focusFrom);
    if (onSelect) onSelect(id);
    else game?.select(id);
  }

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      scale={scale}
      userData={focus ? { focus: { id, size: focus, from: focusFrom } } : undefined}
      onClick={click}
      onDoubleClick={(e) => { e.stopPropagation(); if (!disabled) onDouble?.(); }}
      onContextMenu={(e) => { e.stopPropagation(); e.nativeEvent.preventDefault(); if (!disabled) game?.setExamineId(id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
    >
      <Select enabled={hovered && !disabled}>{children}</Select>
    </group>
  );
}

/**
 * A close-up area around several objects. The first click anywhere inside flies the camera to `center`
 * (framing `size`); after that, clicks reach the objects inside as usual.
 */
export function FocusArea({ id, center, size, from, children }: { id: string; center: V3; size: [number, number]; from?: V3; children: ReactNode }) {
  const anchor = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const focused = useStore(focusStore)?.id === id;
  useCursor(hovered && !focused, 'zoom-in');
  return (
    <group
      userData={{ focus: { id, size, from, anchor: () => anchor.current } }}
      onClick={(e) => { if (focused || !anchor.current) return; e.stopPropagation(); focusOn(id, anchor.current, size, from); sfx('click'); }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <group ref={anchor} position={center} />
      {children}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Drag and drop                                                       */
/* ------------------------------------------------------------------ */

interface Zone { id: string; world: () => Vector3; radius: number; accepts: (itemId: string) => boolean }

const zones = new Map<string, Zone>();
/** Which item is being dragged and which zone it is over. */
export const dragState = createStore<{ item: string | null; over: string | null }>({ item: null, over: null });

/** A target where draggable items can be dropped. Glows while a matching item hovers over it. */
export function DropZone({ id, position, radius = 0.35, accepts = () => true, size = [0.5, 0.5], visible = true, rotation }: { id: string; position: V3; radius?: number; accepts?: (itemId: string) => boolean; size?: [number, number]; visible?: boolean; rotation?: V3 }) {
  const ref = useRef<Group>(null);
  const drag = useStore(dragState);
  const acceptsRef = useRef(accepts);
  useEffect(() => { acceptsRef.current = accepts; });

  useEffect(() => {
    zones.set(id, { id, radius, world: () => (ref.current ? ref.current.getWorldPosition(new Vector3()) : new Vector3()), accepts: (item) => acceptsRef.current(item) });
    return () => { zones.delete(id); };
  }, [id, radius]);

  const active = drag.item !== null && accepts(drag.item);
  const over = drag.over === id;
  return (
    <group ref={ref} position={position} rotation={rotation}>
      {visible && active && (
        <mesh>
          <planeGeometry args={size} />
          <meshBasicMaterial color={over ? '#3ad27a' : '#ffd34d'} transparent opacity={over ? 0.45 : 0.18} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** Zone closest to the pointer ray (so depth doesn't matter: drop where it looks right on screen). */
function nearestZone(item: string, ray: Ray) {
  let best: Zone | null = null;
  let bestDist = Infinity;
  zones.forEach((zone) => {
    if (!zone.accepts(item)) return;
    const d = ray.distanceToPoint(zone.world());
    if (d < zone.radius && d < bestDist) { best = zone; bestDist = d; }
  });
  return best as Zone | null;
}

/**
 * Pick up with the mouse, move it across the room, drop it on a DropZone.
 * `onDrop` decides whether the drop counts; if not, the object flies back home.
 */
export function Draggable({ id, position, rotation, children, onDrop, disabled, sound = 'wood', scale }: { id: string; position: V3; rotation?: V3; children: ReactNode; onDrop: (zoneId: string) => boolean; disabled?: boolean; sound?: Sfx; scale?: number }) {
  const game = useGameContext();
  const ref = useRef<Group>(null);
  const pressAt = useRef<[number, number]>([0, 0]);
  const home = useMemo(() => new Vector3(...position), [position]);
  const state = useRef<{ active: boolean; plane: Plane; offset: Vector3 }>({ active: false, plane: new Plane(), offset: new Vector3() });
  const camera = useThree((s) => s.camera);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !disabled, 'grab');

  useFrame((_, delta) => {
    if (!ref.current || state.current.active) return;
    ref.current.position.lerp(home, Math.min(delta * 10, 1));
  });

  function down(e: ThreeEvent<PointerEvent>) {
    if (disabled || !ref.current) return;
    e.stopPropagation();
    (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId);
    const world = ref.current.getWorldPosition(new Vector3());
    const normal = camera.getWorldDirection(new Vector3()).negate();
    state.current.plane.setFromNormalAndCoplanarPoint(normal, world);
    const hit = e.ray.intersectPlane(state.current.plane, new Vector3());
    state.current.offset.copy(hit ? hit.sub(world) : new Vector3());
    state.current.active = true;
    pressAt.current = [e.nativeEvent.clientX, e.nativeEvent.clientY];
    dragState.set({ item: id, over: null });
    sfx('pickup');
  }

  function move(e: ThreeEvent<PointerEvent>) {
    if (!state.current.active || !ref.current?.parent) return;
    e.stopPropagation();
    const hit = e.ray.intersectPlane(state.current.plane, new Vector3());
    if (!hit) return;
    const world = hit.sub(state.current.offset);
    ref.current.position.copy(ref.current.parent.worldToLocal(world.clone()));
    const zone = nearestZone(id, e.ray);
    if (dragState.get().over !== (zone?.id ?? null)) dragState.set({ item: id, over: zone?.id ?? null });
  }

  function up(e: ThreeEvent<PointerEvent>) {
    if (!state.current.active || !ref.current) return;
    e.stopPropagation();
    (e.target as unknown as { releasePointerCapture: (id: number) => void }).releasePointerCapture(e.pointerId);
    state.current.active = false;
    const moved = Math.hypot(e.nativeEvent.clientX - pressAt.current[0], e.nativeEvent.clientY - pressAt.current[1]);
    dragState.set({ item: null, over: null });
    if (moved < 5) { game?.select(id); return; }
    const zone = nearestZone(id, e.ray);
    if (zone && onDrop(zone.id)) sfx(sound);
    else sfx('whoosh');
  }

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onContextMenu={(e) => { e.stopPropagation(); e.nativeEvent.preventDefault(); game?.setExamineId(id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)}
      scale={scale}
    >
      <Select enabled={hovered && !disabled}>{children}</Select>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Press and hold                                                      */
/* ------------------------------------------------------------------ */

/**
 * Hold the mouse down to charge (0..1). With `pingPong`, the meter bounces so the player must release at the right moment.
 * Returns pointer handlers for a mesh/group or an HTML button.
 */
export function useHold({ ms = 1400, label = 'Power', pingPong = false, onRelease, onFull }: { ms?: number; label?: string; pingPong?: boolean; onRelease: (charge: number) => void; onFull?: () => void }) {
  const start = useRef<number | null>(null);
  const raf = useRef<number | null>(null);
  const fired = useRef(false);

  const value = () => {
    if (start.current === null) return 0;
    const t = (performance.now() - start.current) / ms;
    if (!pingPong) return Math.min(t, 1);
    const k = t % 2;
    return k < 1 ? k : 2 - k;
  };

  const loop = () => {
    const v = value();
    holdMeter.set({ value: v, label });
    if (!pingPong && v >= 1 && !fired.current && onFull) { fired.current = true; onFull(); }
    raf.current = requestAnimationFrame(loop);
  };

  const end = (e?: { stopPropagation: () => void }) => {
    e?.stopPropagation();
    if (start.current === null) return;
    const v = value();
    start.current = null;
    if (raf.current) cancelAnimationFrame(raf.current);
    holdMeter.set(null);
    onRelease(v);
  };

  const begin = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (start.current !== null) return;
    start.current = performance.now();
    fired.current = false;
    sfx('tick');
    raf.current = requestAnimationFrame(loop);
    // Letting go anywhere ends the hold, even if the thing being held disappeared meanwhile.
    window.addEventListener('pointerup', () => end(), { once: true });
  };

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); holdMeter.set(null); }, []);

  return { onPointerDown: begin, onPointerUp: end, onPointerLeave: () => end() };
}

/* ------------------------------------------------------------------ */
/* Knobs, levers, sliders                                              */
/* ------------------------------------------------------------------ */

/** A dial the player turns by dragging in a circle. Faces +z. */
export function Knob({ value, steps, onChange, position, radius = 0.12, color = '#2b2f36', labels }: { value: number; steps: number; onChange: (v: number) => void; position: V3; radius?: number; color?: string; labels?: string[] }) {
  const ref = useRef<Group>(null);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const drag = useRef<{ center: [number, number]; last: number; acc: number; value: number; stepped: boolean } | null>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'grab');
  const target = (-value / steps) * Math.PI * 2;

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.z += (target - ref.current.rotation.z) * Math.min(delta * 14, 1);
  });

  function angleOf(e: ThreeEvent<PointerEvent>) {
    const [cx, cy] = drag.current!.center;
    return Math.atan2(-(e.nativeEvent.offsetY - cy), e.nativeEvent.offsetX - cx);
  }

  return (
    <group position={position}>
      <group
        ref={ref}
        onPointerDown={(e) => {
          e.stopPropagation();
          (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId);
          const p = ref.current!.getWorldPosition(new Vector3()).project(camera);
          drag.current = { center: [(p.x * 0.5 + 0.5) * size.width, (-p.y * 0.5 + 0.5) * size.height], last: 0, acc: 0, value, stepped: false };
          drag.current.last = angleOf(e);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          e.stopPropagation();
          const a = angleOf(e);
          let d = a - drag.current.last;
          if (d > Math.PI) d -= Math.PI * 2;
          if (d < -Math.PI) d += Math.PI * 2;
          drag.current.last = a;
          drag.current.acc -= d;
          const stepAngle = (Math.PI * 2) / steps;
          while (Math.abs(drag.current.acc) >= stepAngle) {
            const dir = Math.sign(drag.current.acc);
            drag.current.acc -= dir * stepAngle;
            drag.current.value = (drag.current.value + dir + steps) % steps;
            drag.current.stepped = true;
            onChange(drag.current.value);
            sfx('tick');
          }
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          // A plain click turns the knob one step.
          if (drag.current && !drag.current.stepped && Math.abs(drag.current.acc) < 0.2) { onChange((value + 1) % steps); sfx('tick'); }
          drag.current = null;
        }}
        onWheel={(e) => { e.stopPropagation(); onChange((value + (e.deltaY > 0 ? -1 : 1) + steps) % steps); sfx('tick'); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <Select enabled={hovered}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[radius, radius * 1.05, radius * 0.6, 40]} />
            <meshStandardMaterial color={color} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, radius * 0.75, radius * 0.32]}>
            <boxGeometry args={[radius * 0.12, radius * 0.4, 0.01]} />
            <meshStandardMaterial color="#ffd34d" emissive="#5a4100" />
          </mesh>
        </Select>
      </group>
      {labels && labels.map((l, i) => {
        const a = Math.PI / 2 + (i / steps) * Math.PI * 2;
        return <Label key={l + i} text={l} position={[Math.cos(a) * radius * 1.45, Math.sin(a) * radius * 1.45, 0.01]} size={radius * 0.5} />;
      })}
    </group>
  );
}

/** Pull down to activate. */
export function Lever({ pulled, onPull, position, length = 0.5, color = '#c8433b' }: { pulled: boolean; onPull: () => void; position: V3; length?: number; color?: string }) {
  const ref = useRef<Group>(null);
  const drag = useRef<{ y: number; angle: number } | null>(null);
  const angle = useRef(pulled ? -1.1 : 0.6);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered && !pulled, 'grab');

  useFrame((_, delta) => {
    if (!ref.current) return;
    if (!drag.current) angle.current += ((pulled ? -1.1 : 0.6) - angle.current) * Math.min(delta * 8, 1);
    ref.current.rotation.x = angle.current;
  });

  return (
    <group position={position}>
      <mesh><boxGeometry args={[0.18, 0.12, 0.08]} /><meshStandardMaterial color="#333" metalness={0.6} roughness={0.4} /></mesh>
      <group
        ref={ref}
        onPointerDown={(e) => { if (pulled) return; e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); drag.current = { y: e.nativeEvent.clientY, angle: angle.current }; sfx('click'); }}
        onPointerMove={(e) => { if (!drag.current) return; e.stopPropagation(); angle.current = Math.max(-1.1, Math.min(0.6, drag.current.angle - (e.nativeEvent.clientY - drag.current.y) / 80)); }}
        onPointerUp={(e) => { if (!drag.current) return; e.stopPropagation(); drag.current = null; if (angle.current < -0.8) { sfx('thud'); onPull(); } else sfx('whoosh'); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <Select enabled={hovered && !pulled}>
          <mesh position={[0, length / 2, 0]}><cylinderGeometry args={[0.02, 0.02, length, 12]} /><meshStandardMaterial color="#aaa" metalness={0.9} roughness={0.2} /></mesh>
          <mesh position={[0, length, 0]}><sphereGeometry args={[0.055, 20, 14]} /><meshStandardMaterial color={color} roughness={0.3} /></mesh>
        </Select>
      </group>
    </group>
  );
}

/** A fader the player drags left/right. value 0..1. */
export function Fader({ value, onChange, position, length = 0.6, steps }: { value: number; onChange: (v: number) => void; position: V3; length?: number; steps?: number }) {
  const drag = useRef<{ x: number; v: number } | null>(null);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'ew-resize');
  return (
    <group position={position}>
      <mesh><boxGeometry args={[length + 0.08, 0.04, 0.02]} /><meshStandardMaterial color="#111" /></mesh>
      <group
        position={[(value - 0.5) * length, 0, 0.03]}
        onPointerDown={(e) => { e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); drag.current = { x: e.nativeEvent.clientX, v: value }; }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          e.stopPropagation();
          let v = Math.max(0, Math.min(1, drag.current.v + (e.nativeEvent.clientX - drag.current.x) / 200));
          if (steps) v = Math.round(v * (steps - 1)) / (steps - 1);
          if (v !== value) { onChange(v); sfx('tick'); }
        }}
        onPointerUp={(e) => { e.stopPropagation(); drag.current = null; }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <Select enabled={hovered}>
          <mesh><boxGeometry args={[0.08, 0.14, 0.05]} /><meshStandardMaterial color="#d7dde5" metalness={0.6} roughness={0.3} /></mesh>
        </Select>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Doors, drawers, lids                                                */
/* ------------------------------------------------------------------ */

/** Animates a hinge (rotation around local y at the group origin) or a drawer (slide along z). */
export function Openable({ open, kind = 'hinge', amount, children, position, rotation }: { open: boolean; kind?: 'hinge' | 'drawer' | 'lid'; amount?: number; children: ReactNode; position?: V3; rotation?: V3 }) {
  const ref = useRef<Group>(null);
  const target = open ? (amount ?? (kind === 'drawer' ? 0.45 : kind === 'lid' ? -1.6 : -1.9)) : 0;
  useFrame((_, delta) => {
    if (!ref.current) return;
    const k = Math.min(delta * 6, 1);
    if (kind === 'drawer') ref.current.position.z += (target - ref.current.position.z) * k;
    else if (kind === 'lid') ref.current.rotation.x += (target - ref.current.rotation.x) * k;
    else ref.current.rotation.y += (target - ref.current.rotation.y) * k;
  });
  return <group position={position} rotation={rotation}><group ref={ref}>{children}</group></group>;
}

/* ------------------------------------------------------------------ */
/* Text planes, hidden ink, glow-in-the-dark, scratch cards            */
/* ------------------------------------------------------------------ */

function textTexture(lines: string[], { color, bg, font, w, h, align }: { color: string; bg?: string; font: string; w: number; h: number; align: CanvasTextAlign }) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); }
  ctx.fillStyle = color;
  let size = (h / (lines.length + 0.4)) * 0.78;
  ctx.font = `bold ${size}px ${font}`;
  while (size > 6 && Math.max(...lines.map((l) => ctx.measureText(l).width)) > w * 0.96) { size *= 0.94; ctx.font = `bold ${size}px ${font}`; }
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, align === 'left' ? w * 0.05 : w / 2, (h / lines.length) * (i + 0.5)));
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Text on a transparent plane. */
export function Label({ text, position, size = 0.1, color = '#f3ede3', font = 'Arial', rotation, width }: { text: string; position: V3; size?: number; color?: string; font?: string; rotation?: V3; width?: number }) {
  const lines = text.split('\n');
  const w = width ?? Math.max(...lines.map((l) => l.length)) * size * 0.62;
  const h = size * lines.length * 1.25;
  const texture = useMemo(() => (typeof document === 'undefined' ? null : textTexture(lines, { color, font, w: Math.max(32, Math.round(w * 400)), h: Math.max(32, Math.round(h * 400)), align: 'center' })), [text, color, font, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => texture?.dispose(), [texture]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Invisible writing that only shows inside the UV flashlight beam. */
export function HiddenInk({ text, position, size = 0.12, rotation, color = '#c77dff' }: { text: string; position: V3; size?: number; rotation?: V3; color?: string }) {
  const game = useGameContext();
  const ref = useRef<Mesh>(null);
  const lines = text.split('\n');
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.65;
  const h = size * lines.length * 1.3;
  const texture = useMemo(() => (typeof document === 'undefined' ? null : textTexture(lines, { color, font: "'Marker Felt', 'Comic Sans MS', Arial", w: Math.round(w * 400), h: Math.round(h * 400), align: 'center' })), [text, color, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame(({ raycaster, camera, pointer }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const mat = mesh.material as MeshStandardMaterial;
    if (game?.tool !== 'uv') { mat.opacity = 0; return; }
    raycaster.setFromCamera(pointer, camera);
    const d = raycaster.ray.distanceToPoint(mesh.getWorldPosition(new Vector3()));
    mat.opacity = Math.max(0, Math.min(1, 1.4 - d * 2.2));
  });
  return (
    <mesh ref={ref} position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Paint that glows only when the room lights are off. */
export function GlowPaint({ text, position, size = 0.2, rotation, color = '#9dff7a' }: { text: string; position: V3; size?: number; rotation?: V3; color?: string }) {
  const game = useGameContext();
  const ref = useRef<Mesh>(null);
  const lines = text.split('\n');
  const w = Math.max(...lines.map((l) => l.length)) * size * 0.65;
  const h = size * lines.length * 1.3;
  const texture = useMemo(() => (typeof document === 'undefined' ? null : textTexture(lines, { color, font: 'Arial', w: Math.round(w * 400), h: Math.round(h * 400), align: 'center' })), [text, color, w, h]); // eslint-disable-line react-hooks/exhaustive-deps
  useFrame((_, delta) => {
    const mat = ref.current?.material as MeshStandardMaterial | undefined;
    if (!mat) return;
    const target = game?.lightsOn === false ? 1 : 0.02;
    mat.opacity += (target - mat.opacity) * Math.min(delta * 3, 1);
  });
  return (
    <mesh ref={ref} position={position} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} transparent opacity={0.02} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* eslint-disable react-hooks/immutability -- the scratch canvas is drawn into on purpose */
/** A silver coating the player scratches off by dragging. Calls onReveal once ~60% is cleared. */
export function ScratchCard({ position, width, height, rotation, onReveal, children }: { position: V3; width: number; height: number; rotation?: V3; onReveal: () => void; children: ReactNode }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'crosshair');
  const scratching = useRef(false);
  const revealed = useRef(false);
  const { canvas, texture } = useMemo(() => {
    if (typeof document === 'undefined') return { canvas: null, texture: null };
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = Math.round((256 * height) / width);
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
    grad.addColorStop(0, '#b9bec6'); grad.addColorStop(0.5, '#e8ebef'); grad.addColorStop(1, '#a3a9b2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#8a9099';
    ctx.font = `bold ${c.height * 0.18}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH HERE', c.width / 2, c.height / 2, c.width * 0.92);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return { canvas: c, texture: t };
  }, [width, height]);

  function scratch(e: ThreeEvent<PointerEvent>) {
    if (!scratching.current || !canvas || !texture || !e.uv) return;
    e.stopPropagation();
    const ctx = canvas.getContext('2d')!;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(e.uv.x * canvas.width, (1 - e.uv.y) * canvas.height, canvas.width * 0.07, 0, Math.PI * 2);
    ctx.fill();
    texture.needsUpdate = true;
    if (Math.random() < 0.3) sfx('scratch');
    if (!revealed.current) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0;
      for (let i = 3; i < data.length; i += 64) if (data[i] < 20) clear += 1;
      if (clear / (data.length / 64) > 0.6) { revealed.current = true; onReveal(); }
    }
  }

  return (
    <group position={position} rotation={rotation}>
      {children}
      <mesh
        position={[0, 0, 0.004]}
        onPointerDown={(e) => { e.stopPropagation(); scratching.current = true; (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); scratch(e); }}
        onPointerMove={scratch}
        onPointerUp={() => { scratching.current = false; }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)}
      >
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial map={texture} transparent metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}
/* eslint-enable react-hooks/immutability */

'use client';

import { useCursor } from '@react-three/drei';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { useFrame } from '@react-three/fiber';
import { useRef, useState } from 'react';
import type { Group } from 'three';
import { FACES, hints, objective, objects as baseObjects, START, TARGET, turn, walls } from '@/doors/brynlee/door-18/room';
import { drawShape, useCanvasTexture, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Draggable, DropZone, FocusArea, Interactive, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, Picture, RoomLights, RoomShell, Sign, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Books, Crate, Plant, Shelf } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#ece4d4', line: '#ddd2bc', band: '#2a2a3a', stripe: '#e0b020', floor: '#5a4a3a', ceiling: '#f4eee2', pattern: 'blocks', bandSurface: 'wood' };

const faceDrawings: Draw[] = FACES.map((face) => (ctx, w, h) => {
  ctx.fillStyle = face.color; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#00000055'; ctx.lineWidth = 10; ctx.strokeRect(5, 5, w - 10, h - 10);
  ctx.fillStyle = '#ffffff'; drawShape(ctx, face.shape, w / 2, h / 2, w * 0.3); ctx.fill();
});

const drawMosaic: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#2a2a3a'; ctx.fillRect(0, 0, w, h);
  TARGET.forEach((f, i) => {
    const face = FACES[f]; const x = (w / 4) * (i + 0.5);
    ctx.fillStyle = face.color; ctx.fillRect(x - h * 0.38, h * 0.12, h * 0.76, h * 0.76);
    ctx.fillStyle = '#fff'; drawShape(ctx, face.shape, x, h / 2, h * 0.24); ctx.fill();
  });
};

const drawPainting: Draw = (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#87b5d9'); g.addColorStop(0.6, '#f0d9a8'); g.addColorStop(1, '#6b8f4a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4a6a3a'; ctx.beginPath(); ctx.moveTo(0, h * 0.7); ctx.quadraticCurveTo(w * 0.3, h * 0.45, w * 0.6, h * 0.65); ctx.lineTo(w, h * 0.55); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill();
  ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(w * 0.8, h * 0.25, h * 0.1, 0, Math.PI * 2); ctx.fill();
};

const FACE_SLOT = [4, 1, 5, 0];

function Block({ value, index, onTurn }: { value: number; index: number; onTurn: (i: number, dir: 1 | -1) => void }) {
  const textures = [useCanvasTexture(faceDrawings[0], 128, 128), useCanvasTexture(faceDrawings[1], 128, 128), useCanvasTexture(faceDrawings[2], 128, 128), useCanvasTexture(faceDrawings[3], 128, 128)];
  const ref = useRef<Group>(null);
  const spins = useRef({ value, angle: (value * Math.PI) / 2 });
  const drag = useRef<number | null>(null);
  const didDrag = useRef(false);
  const [hovered, setHovered] = useState(false);
  useCursor(hovered, 'pointer');
  useFrame((_, delta) => {
    if (!ref.current) return;
    if (value !== spins.current.value) {
      const forward = (value - spins.current.value + 4) % 4 === 1;
      spins.current.angle += forward ? Math.PI / 2 : -Math.PI / 2;
      spins.current.value = value;
    }
    ref.current.rotation.y += (spins.current.angle - ref.current.rotation.y) * Math.min(delta * 8, 1);
  });
  return (
    <group
      ref={ref}
      position={[-1.2 + index * 0.8, 0, 0]}
      onPointerDown={(e) => { e.stopPropagation(); (e.target as unknown as { setPointerCapture: (id: number) => void }).setPointerCapture(e.pointerId); drag.current = e.nativeEvent.clientX; didDrag.current = false; }}
      onPointerMove={(e) => {
        if (drag.current === null) return;
        const dx = e.nativeEvent.clientX - drag.current;
        if (Math.abs(dx) > 45) { onTurn(index, dx > 0 ? 1 : -1); drag.current = e.nativeEvent.clientX; didDrag.current = true; }
      }}
      onPointerUp={() => { drag.current = null; }}
      onClick={() => { if (!didDrag.current) onTurn(index, 1); }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <boxGeometry args={[0.7, 0.7, 0.7]} />
        {Array.from({ length: 6 }, (_, slot) => {
          const k = FACE_SLOT.indexOf(slot);
          return k >= 0 ? <meshStandardMaterial key={slot} attach={`material-${slot}`} map={textures[k]} roughness={0.35} /> : <meshStandardMaterial key={slot} attach={`material-${slot}`} color="#d9d2c4" roughness={0.6} />;
        })}
      </mesh>
    </group>
  );
}

function Gear({ x, angle }: { x: number; angle: number }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => { if (ref.current) ref.current.rotation.z += (angle - ref.current.rotation.z) * Math.min(delta * 8, 1); });
  return (
    <group ref={ref} position={[x, 0.62, 1.53]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh><cylinderGeometry args={[0.26, 0.26, 0.05, 32]} /><Mat surface="brushed" color="#b08d57" metalness={0.9} /></mesh>
        <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.05, 0.05, 0.05, 16]} /><meshStandardMaterial color="#5a4a2a" metalness={0.9} /></mesh>
        {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[Math.cos((i / 12) * Math.PI * 2) * 0.29, 0, Math.sin((i / 12) * Math.PI * 2) * 0.29]} rotation={[0, -(i / 12) * Math.PI * 2, 0]}><boxGeometry args={[0.06, 0.05, 0.06]} /><meshStandardMaterial color="#9a7a4a" metalness={0.9} roughness={0.3} /></mesh>)}
      </group>
    </group>
  );
}

function Scene({ solved, state, onTurn, paintingMoved, movePainting }: { solved: boolean; state: number[]; onTurn: (i: number, dir: 1 | -1) => void; paintingMoved: boolean; movePainting: () => boolean }) {
  return (
    <>
      <RoomLights />
      <RoomShell palette={palette} />
      <Dressing theme="library" skip={['North.highL', 'North.highR', 'South.sideR', 'East.sideL', 'East.sideR', 'North.sideL', 'North.floorR']} />
      <ExitDoor solved={solved} color="#2a2a3a" frame="#e0b020" />
      <OnWall dir="North">
        <Interactive id="mosaic" position={[-2.0, 2.35, 0.03]}><Picture draw={drawMosaic} position={[0, 0, 0]} width={1.8} height={0.45} /></Interactive>
        {paintingMoved
          ? <group position={[2.0, 2.35, 0.06]}><Framed position={[0, 0, 0]} width={1.9} height={0.7} color="#8a6440"><Picture draw={drawPainting} position={[0, 0, 0]} width={1.9} height={0.7} /></Framed></group>
          : (
            <>
              <Draggable id="painting" position={[-2.0, 2.35, 0.06]} onDrop={() => movePainting()} sound="wood">
                <Framed position={[0, 0, 0]} width={1.9} height={0.7} color="#8a6440"><Picture draw={drawPainting} position={[0, 0, 0]} width={1.9} height={0.7} /></Framed>
              </Draggable>
              <DropZone id="aside" position={[2.0, 2.35, 0.08]} radius={0.9} size={[1.9, 0.7]} accepts={(id) => id === 'painting'} />
            </>
          )}
        <Plant position={[-2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="East">
        <FocusArea id="cube-area" center={[0, 1.15, 1.5]} size={[3.9, 2.1]}>
        <Box size={[4, 1.1, 1]} position={[0, 0.55, 1]} color="#3b3f46" surface="brushed" metal={0.6} radius={0.03} />
        <Interactive id="blocks" position={[0, 1.5, 1]} onSelect={() => undefined}>
          <group>{state.map((v, i) => <Block key={i} value={v} index={i} onTurn={onTurn} />)}</group>
        </Interactive>
        {state.map((v, i) => <Gear key={i} x={-1.2 + i * 0.8} angle={(v * Math.PI) / 2 * (i % 2 ? -1 : 1)} />)}
        {[-1.2, -0.4, 0.4, 1.2].map((x, i) => <Label key={x} text={String(i + 1)} position={[x, 0.97, 1.53]} size={0.1} color="#e0b020" />)}
        </FocusArea>
      </OnWall>
      <OnWall dir="South">
        <Interactive id="plaque" position={[0, 2.0, 0.03]}>
          <Framed position={[0, 0, 0]} width={2.8} height={1.4} color="#7a5a2a"><Sign lines={['THE GEARS ARE LINKED', 'Turn one forward,', 'its neighbours go back', '● → ▲ → ■ → ★ → ●']} position={[0, 0, 0]} width={2.8} height={1.4} bg="#b08d57" fg="#2a1a0a" font="Georgia" /></Framed>
        </Interactive>
        <Crate position={[2.4, 0, 0.5]} size={0.6} />
      </OnWall>
      <OnWall dir="West">
        <Box size={[1.6, 0.8, 0.8]} position={[0, 0.4, 0.5]} color="#7a4a2a" surface="wood" radius={0.02} />
        <Box size={[1.7, 0.1, 0.85]} position={[0, 0.85, 0.5]} color="#5a3a22" surface="wood" radius={0.02} />
        {[0, 1, 2].map((i) => <Box key={i} size={[0.4, 0.4, 0.4]} position={[-2.1 + i * 0.55, 2.3, 0.25]} rotation={[0, i * 0.4, 0]} color={FACES[i].color} surface="plastic" radius={0.03} />)}
        <Shelf position={[-1.3, 2.08, 0]} width={2}><Books position={[0.8, 0, -0.05]} count={5} seed={8} /></Shelf>
      </OnWall>
    </>
  );
}

export default function ColorCube() {
  const puzzle = usePuzzle(18, { par: [180, 420], coachIntro: 'Four linked blocks. Click a block to turn it one step, or drag it left or right. The target picture is hidden somewhere above the door.' });
  const [state, setState] = useState(START);
  const [turns, setTurns] = useState(0);
  const [paintingMoved, setPaintingMoved] = useState(false);

  function spin(i: number, dir: 1 | -1 = 1) {
    let next = turn(state, i);
    if (dir === -1) next = turn(turn(next, i), i);
    setState(next);
    setTurns((n) => n + 1);
    sfx('tick', 0.8 + i * 0.1);
    if (next.every((v, k) => v === TARGET[k])) puzzle.solve();
  }

  const objects = [...baseObjects.map((o) => (o.id === 'blocks' ? { ...o, text: 'Click a block to turn it one step, or drag it left or right. Turning one block forward turns its neighbours back.' } : o.id === 'mosaic' ? { ...o, text: paintingMoved ? o.text : 'A painting hangs over something next to the door. Drag the painting aside.' } : o))];

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={['Drag the painting beside the exit off to the side: the target is behind it.', hints[1], hints[2]]}
      par={[180, 420]}
      successText={`★ ● ■ ▲. The gears lock into place and the exit unlatches. (${turns} turns)`}
      scene={<Scene solved={puzzle.solved} state={state} onTurn={spin} paintingMoved={paintingMoved} movePainting={() => { setPaintingMoved(true); puzzle.coachSay('A mosaic! That must be the target.'); return true; }} />}
      intercept={(id) => { if (id === 'mosaic' && !paintingMoved) { setPaintingMoved(true); return false; } return false; }}
      widgets={{
        blocks: () => (
          <>
            <div className={ui.row}>
              {state.map((v, i) => (
                <div key={i} style={{ display: 'grid', gap: 6, justifyItems: 'center' }}>
                  <span aria-label={`Block ${i + 1}: ${FACES[v].name}`} style={{ display: 'grid', placeItems: 'center', width: 56, height: 56, borderRadius: 6, background: FACES[v].color, color: '#fff', fontSize: 26 }}>{FACES[v].symbol}</span>
                  <div className={ui.row}>
                    <button type="button" className={ui.tile} onClick={() => spin(i, -1)} aria-label={`Turn block ${i + 1} back`}>◀</button>
                    <button type="button" className={ui.tile} onClick={() => spin(i, 1)} aria-label={`Turn block ${i + 1} forward`}>▶</button>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className={ui.secondary} onClick={() => setState(START)}>Reset blocks</button>
          </>
        ),
      }}
    />
  );
}

'use client';

import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, N8AO, Outline, Selection, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import { Component, Suspense, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { Color, Euler, InstancedMesh, type MeshStandardMaterial, MathUtils, Matrix4, Mesh, Object3D, PerspectiveCamera, Quaternion, SpotLight, Vector3 } from 'three';
import { GameContext, type Game } from './game';
import { artStyle, confetti, createStore, focusStore, shake, useStore } from './store';
import { ToonEffect } from './toon';
import { checkLayout } from './debugLayout';
import { ROOM_SIZE } from '../types';

/* ---------- Quality setting ---------- */

const QUALITY_KEY = 'doorscape-daniel-quality';
export type Quality = 'high' | 'low';
const readQuality = (): Quality => { try { return window.localStorage.getItem(QUALITY_KEY) === 'low' ? 'low' : 'high'; } catch { return 'high'; } };
export const qualityStore = createStore<Quality>('high');
export function useQuality() {
  return useSyncExternalStore(qualityStore.subscribe, qualityStore.get, () => 'high' as Quality);
}
export function setQuality(q: Quality) {
  qualityStore.set(q);
  try { window.localStorage.setItem(QUALITY_KEY, q); } catch { /* ignore */ }
}

/* ---------- Camera ---------- */

export interface View { turn: number; pitch: number; zoom: number }

const EYE = 1.75;
const FOCUS_FOV = 45;
const PORTRAIT_STEP_BACK = 3.2;

function CameraRig({ view, reducedMotion, exiting, lens }: { view: View; reducedMotion: boolean; exiting: boolean; lens: boolean }) {
  const yaw = useRef(0);
  const pitch = useRef(0);
  const dolly = useRef(0);
  const t = useRef(0);
  const blend = useRef(0);
  const stepBack = useRef(0);
  const focusFov = useRef(FOCUS_FOV);
  const last =useRef<{ pos: Vector3; quat: Quaternion }>({ pos: new Vector3(), quat: new Quaternion() });

  useFrame((state, delta) => {
    const { pointer, size } = state;
    const camera = state.camera as PerspectiveCamera;
    t.current += delta;
    const k = reducedMotion ? 1 : Math.min(delta * 5, 1);
    const lensYaw = lens ? -pointer.x * 0.35 : 0;
    const lensPitch = lens ? pointer.y * 0.25 : 0;
    const sway = reducedMotion ? 0 : 1;
    const parallaxYaw = -pointer.x * 0.03 * sway + Math.sin(t.current * 0.4) * 0.004 * sway;
    const parallaxPitch = pointer.y * 0.02 * sway + Math.sin(t.current * 0.55) * 0.003 * sway;
    yaw.current = MathUtils.lerp(yaw.current, -view.turn * (Math.PI / 2) + lensYaw + parallaxYaw, k);
    pitch.current = MathUtils.lerp(pitch.current, view.pitch * 0.42 + lensPitch + parallaxPitch, k);

    const s = shake.get();
    if (s > 0.001) shake.set(s * Math.pow(0.02, delta));
    const jitter = reducedMotion ? 0 : s * 0.05;
    const baseQuat = new Quaternion().setFromEuler(new Euler(pitch.current + (Math.random() - 0.5) * jitter, yaw.current + (Math.random() - 0.5) * jitter, 0, 'YXZ'));

    dolly.current = MathUtils.lerp(dolly.current, exiting ? 3.6 : 0, Math.min(delta * (exiting ? 1.4 : 6), 1));
    const forward = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(0, 1, 0), -view.turn * (Math.PI / 2));
    // Portrait screens: step back toward the opposite wall so the whole wall still fits across.
    const aspect = size.width / Math.max(size.height, 1);
    const target = MathUtils.clamp((1 - aspect) / 0.45, 0, 1) * PORTRAIT_STEP_BACK;
    stepBack.current = MathUtils.lerp(stepBack.current, target, k);
    const move = dolly.current - stepBack.current;
    const basePos = new Vector3(forward.x * move, EYE, forward.z * move);

    // Close-up: fly to the focused object and look straight at it.
    const f = focusStore.get();
    blend.current = MathUtils.lerp(blend.current, f && !exiting ? 1 : 0, Math.min(delta * 4, 1));
    if (f) {
      const point = new Vector3(...f.point);
      const normal = new Vector3(...f.normal).normalize();
      const half = Math.tan(MathUtils.degToRad(FOCUS_FOV / 2));
      // Half the view the object needs at 1 m; narrow screens need more because the width limits.
      const reach = Math.max(f.size[1] / 2, f.size[0] / 2 / aspect) * 1.12;
      // Stay inside the room: if the ideal spot is past a wall, stop short and widen the lens instead.
      const inside = ROOM_SIZE / 2 - 0.3;
      const limit = Math.min(
        Math.abs(normal.x) > 1e-3 ? (Math.sign(normal.x) * inside - point.x) / normal.x : Infinity,
        Math.abs(normal.z) > 1e-3 ? (Math.sign(normal.z) * inside - point.z) / normal.z : Infinity,
      );
      const dist = Math.min(reach / half, Math.max(limit, 0.5));
      focusFov.current = MathUtils.clamp(MathUtils.radToDeg(2 * Math.atan(reach / dist)), FOCUS_FOV, 100);
      last.current.pos.copy(point).addScaledVector(normal, dist);
      last.current.quat.setFromRotationMatrix(new Matrix4().lookAt(last.current.pos, point, new Vector3(0, 1, 0)));
    }
    const b = MathUtils.smoothstep(blend.current, 0, 1);
    camera.position.lerpVectors(basePos, last.current.pos, b);
    camera.quaternion.slerpQuaternions(baseQuat, last.current.quat, b);

    const wallDist = ROOM_SIZE / 2;
    const fit = MathUtils.radToDeg(2 * Math.atan((0.95 * wallDist) / ((wallDist + stepBack.current) * aspect)));
    const base = MathUtils.clamp(fit, 62, 95);
    const fov = MathUtils.lerp(lens ? 22 : base / view.zoom, focusFov.current, b);
    if (Math.abs(camera.fov - fov) > 0.05) {
      camera.fov = MathUtils.lerp(camera.fov, fov, Math.min(delta * 6, 1));
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/* ---------- Effects ---------- */

/** Marks every mesh as a shadow caster/receiver, since rooms are built from many small parts. */
/** Turns every shadow off (storybook art has none) or lets AutoShadows turn them back on. */
function ShadowSwitch({ off }: { off: boolean }) {
  useFrame(({ gl, scene }) => {
    if (!off) { gl.shadowMap.enabled = true; return; }
    if (gl.shadowMap.enabled) gl.shadowMap.enabled = false;
    scene.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      if (m.castShadow || m.receiveShadow) { m.castShadow = false; m.receiveShadow = false; }
      // Cartoon metal: painted, not mirror-like (mirrors look black without strong reflections).
      const mat = m.material as MeshStandardMaterial;
      if (mat && 'metalness' in mat && !mat.userData.toonMetal && mat.metalness > 0.4) {
        mat.userData.toonMetal = true;
        mat.metalness = 0.25;
        mat.roughness = Math.max(mat.roughness, 0.45);
      }
    });
  });
  return null;
}

/** Development only: lets the browser console inspect the 3D scene (used to check prop overlaps). */
function DebugScene() {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    if (process.env.NODE_ENV !== 'development') return;
    const w = window as unknown as { __doorscapeCheck?: () => string };
    w.__doorscapeCheck = () => JSON.stringify(checkLayout(scene), null, 1);
  }, [scene]);
  return null;
}

function AutoShadows() {
  const scene = useThree((s) => s.scene);
  const frame = useRef(0);
  useFrame(() => {
    frame.current += 1;
    if (frame.current % 45 !== 1) return;
    scene.traverse((o) => {
      if ((o as Mesh).isMesh && !o.userData.noShadow) {
        const m = o as Mesh;
        const big = m.geometry?.boundingSphere ? m.geometry.boundingSphere.radius > 3 : false;
        m.castShadow = !big;
        m.receiveShadow = true;
      }
    });
  });
  return null;
}

function UVLight({ active }: { active: boolean }) {
  const ref = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  useFrame(({ camera, pointer, raycaster }) => {
    if (!ref.current) return;
    raycaster.setFromCamera(pointer, camera);
    ref.current.position.copy(camera.position);
    target.position.copy(raycaster.ray.at(4, new Vector3()));
    target.updateMatrixWorld();
    ref.current.intensity = active ? 60 : 0;
  });
  return (
    <>
      <primitive object={target} />
      <spotLight ref={ref} target={target} color="#8a4dff" angle={0.18} penumbra={0.6} distance={12} decay={1.2} intensity={0} />
    </>
  );
}

const CONFETTI = 160;
function Confetti({ turn }: { turn: number }) {
  const bursts = useStore(confetti);
  const ref = useRef<InstancedMesh>(null);
  const parts = useRef<{ p: Vector3; v: Vector3; r: Vector3 }[]>([]);
  const dummy = useMemo(() => new Object3D(), []);
  const colors = useMemo(() => ['#f08a3c', '#3ad27a', '#2d63c8', '#ffd34d', '#e04fd0', '#ffffff'].map((c) => new Color(c)), []);

  // The burst counter is global and outlives a room, so only fire on a burst that happens while
  // this room is open (never on entering a room, and not again when you turn around).
  const seen = useRef(bursts);
  const facing = useRef(turn);
  useEffect(() => { facing.current = turn; }, [turn]);
  useEffect(() => {
    if (bursts <= seen.current || !ref.current) return;
    seen.current = bursts;
    const forward = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(0, 1, 0), -facing.current * (Math.PI / 2));
    parts.current = Array.from({ length: CONFETTI }, () => ({
      p: new Vector3(forward.x * 2.2, 3.4, forward.z * 2.2).add(new Vector3((Math.random() - 0.5) * 2.5, Math.random() * 0.4, (Math.random() - 0.5) * 2.5)),
      v: new Vector3((Math.random() - 0.5) * 1.5, Math.random() * 1.5, (Math.random() - 0.5) * 1.5),
      r: new Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
    }));
    for (let i = 0; i < CONFETTI; i += 1) ref.current.setColorAt(i, colors[i % colors.length]);
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  }, [bursts, colors]);

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    parts.current.forEach((part, i) => {
      part.v.y -= delta * 1.6;
      part.v.multiplyScalar(0.985);
      part.p.addScaledVector(part.v, delta);
      dummy.position.copy(part.p);
      dummy.rotation.set(part.r.x += delta * 4, part.r.y += delta * 3, part.r.z);
      dummy.scale.setScalar(part.p.y > 0.02 ? 1 : 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.count = parts.current.length;
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, CONFETTI]} count={0} userData={{ noShadow: true }}>
      <planeGeometry args={[0.05, 0.08]} />
      <meshStandardMaterial side={2} roughness={0.5} />
    </instancedMesh>
  );
}

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <p style={{ padding: '2rem', textAlign: 'center', color: '#f3ede3' }}>The 3D view could not load on this device. Press Tab to reach the objects with the keyboard.</p>;
    return this.props.children;
  }
}

/** The 3D canvas for a room: camera rig, lighting environment, effects, shadows, dust and confetti. */
export default function Stage({ view, reducedMotion, game, dust = '#fff6e0', children }: { view: View; reducedMotion: boolean; game: Game; dust?: string; children: ReactNode }) {
  const quality = useQuality();
  useEffect(() => { qualityStore.set(readQuality()); }, []);
  const high = quality === 'high';
  const storybook = useStore(artStyle) === 'storybook';
  const toon = useMemo(() => new ToonEffect(), []);

  return (
    <SceneBoundary>
      <Canvas
        shadows={high ? 'soft' : false}
        dpr={high ? [1, 1.5] : [0.75, 1]}
        camera={{ position: [0, EYE, 0], fov: 62, near: 0.05, far: 40 }}
        gl={{ antialias: !high, preserveDrawingBuffer: true }}
      >
        <GameContext.Provider value={game}>
          <Suspense fallback={null}>
            <Selection>
              <DebugScene />
              {children}
              {high && (
                storybook ? (
                  // Storybook: no ambient occlusion, no glow, just ink lines and flat colour.
                  <EffectComposer key="storybook" multisampling={4} autoClear={false}>
                    <Outline blur edgeStrength={6} visibleEdgeColor={0xffd34d} hiddenEdgeColor={0x7a5a10} width={1200} />
                    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                    <primitive object={toon} />
                  </EffectComposer>
                ) : (
                  <EffectComposer key="realistic" multisampling={4} autoClear={false}>
                    <Outline blur edgeStrength={6} visibleEdgeColor={0xffd34d} hiddenEdgeColor={0x7a5a10} width={1200} />
                    <N8AO aoRadius={0.6} intensity={2.2} distanceFalloff={0.8} quality="medium" />
                    <Bloom mipmapBlur intensity={0.6} luminanceThreshold={1.2} luminanceSmoothing={0.3} />
                    <Vignette offset={0.3} darkness={0.55} />
                    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
                  </EffectComposer>
                )
              )}
            </Selection>
            <Environment resolution={256} frames={1} environmentIntensity={game.lightsOn ? (storybook ? 0.55 : 0.9) : 0.06}>
              <color attach="background" args={['#6a6f78']} />
              <Lightformer intensity={3.5} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 6, 1]} />
              <Lightformer intensity={3} color="#ffe2c0" position={[-5, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 3, 1]} />
              <Lightformer intensity={3} color="#c0d8ff" position={[5, 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 3, 1]} />
              <Lightformer intensity={2} position={[0, 2, 5]} rotation={[0, Math.PI, 0]} scale={[6, 3, 1]} />
              <Lightformer intensity={2} position={[0, 2, -5]} scale={[6, 3, 1]} />
            </Environment>
            {high && !storybook && <AutoShadows />}
            <ShadowSwitch off={storybook || !high} />
            {high && !storybook && !reducedMotion && <Sparkles count={60} scale={[7, 3.5, 7]} position={[0, 2, 0]} size={1.6} speed={0.15} opacity={0.35} color={dust} />}
            <UVLight active={game.tool === 'uv'} />
            <Confetti turn={view.turn} />
          </Suspense>
          <CameraRig view={view} reducedMotion={reducedMotion} exiting={game.exiting} lens={game.tool === 'lens'} />
        </GameContext.Provider>
      </Canvas>
    </SceneBoundary>
  );
}

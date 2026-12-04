'use client';

import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { GameContext, type Game } from './game';
import ui from '../ui.module.css';

export interface Examinable {
  /** The object to turn around in 3D. Centered at the origin, about 1 unit big. */
  model: ReactNode;
  text?: string;
  /** Revealed after the player has studied the object for a few seconds. */
  secret?: string;
}

/** Full-screen 3D close-up: drag to turn the object, scroll or pinch to zoom. */
export function ExamineOverlay({ game, title, item, onClose }: { game: Game; title: string; item: Examinable; onClose: () => void }) {
  const [spinning, setSpinning] = useState(true);
  const turning = useRef(false);
  const close = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    close.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);


  return (
    <div className={ui.backdrop} style={{ zIndex: 12 }} data-capture-keys>
      <div role="dialog" aria-modal="true" aria-label={`Examine ${title}`} className={ui.dialog} style={{ maxWidth: 'min(920px, 94vw)', width: '100%' }}>
        <div className={ui.cardHeader}>
          <h3 style={{ font: '400 22px Georgia, serif', margin: 0 }}>{title}</h3>
          <button ref={close} type="button" onClick={onClose} aria-label="Close" style={{ background: 'none', border: 'none', color: '#c3ccd8', fontSize: 26, cursor: 'pointer' }}>×</button>
        </div>
        <div style={{ height: 'min(68vh, 640px)', borderRadius: 8, overflow: 'hidden', background: 'radial-gradient(circle at 50% 40%, #2a3546, #0d1520)', margin: '10px 0', touchAction: 'none' }}>
          <Canvas camera={{ position: [0, 0.3, 2.2], fov: 40 }} shadows onPointerDown={() => { turning.current = true; }} onPointerUp={() => { turning.current = false; }}>
            <GameContext.Provider value={game}>
              <Suspense fallback={null}>
                <ambientLight intensity={0.6} />
                <directionalLight position={[2, 3, 2]} intensity={2} castShadow />
                <Environment resolution={64} frames={1}>
                  <Lightformer intensity={2} position={[0, 3, 2]} scale={[4, 4, 1]} />
                  <Lightformer intensity={1} color="#ffd9b0" position={[-3, 0, 1]} rotation={[0, Math.PI / 2, 0]} scale={[3, 3, 1]} />
                </Environment>
                {item.model}
              </Suspense>
              <OrbitControls enablePan={false} minDistance={0.8} maxDistance={4} makeDefault autoRotate={spinning} autoRotateSpeed={2.2} onStart={() => setSpinning(false)} />
            </GameContext.Provider>
          </Canvas>
        </div>
      </div>
    </div>
  );
}

'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { VolumeControl } from '@/components/VolumeControl';
import { HudStylePicker } from '@/components/HudStyle';
import { Tutorial, hasPlayedBefore } from '@/components/Tutorial';
import { isMuted, setMuted } from './engine/audio';
import type { Game } from './engine/game';
import { CoachBubble, HoldMeter, InventoryBar, Timer, TitleCard, ToolBar } from './engine/hud';
import { setQuality, useQuality } from './engine/stage';
import { focusStore, INITIAL_VIEW, useStore, viewStore } from './engine/store';
import type { RoomObject, RoomWall } from './types';
import { restartRoom } from '@/components/RestartableRoom';
import styles from './fourWallRoom.module.css';

const Stage = dynamic(() => import('./engine/stage'), { ssr: false });

interface FourWallRoomProps {
  game: Game;
  walls: RoomWall[];
  objects: RoomObject[];
  scene: ReactNode;
  onSelectObject: (id: string) => void;
  inspector?: ReactNode;
  onCloseInspector?: () => void;
  menuContent?: ReactNode;
  overlay?: ReactNode;
  exitHref: string;
  hud?: ReactNode;
  par: [number, number];
  dust?: string;
}

function wrap(index: number, length: number) {
  return ((index % length) + length) % length;
}

/** Full-screen game view: the room, turn and look arrows, a small menu button, and the in-game HUD. */
export function FourWallRoom({ game, walls, objects, scene, onSelectObject, inspector, onCloseInspector, menuContent, overlay, exitHref, par, dust }: FourWallRoomProps) {
  const view = useStore(viewStore);
  const { set: setView } = viewStore;
  useEffect(() => { viewStore.set(INITIAL_VIEW); return () => viewStore.set(INITIAL_VIEW); }, []);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [sound, setSound] = useState(() => typeof window === 'undefined' || !isMuted());
  const quality = useQuality();
  const focused = useStore(focusStore);
  const resumeButton = useRef<HTMLButtonElement>(null);
  const wallIndex = wrap(view.turn, walls.length);
  const wall = walls[wallIndex];
  const wallObjects = objects.filter((item) => item.wallId === wall.id);
  const door = String(game.door.number).padStart(2, '0');

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => () => focusStore.set(null), []);

  // First time anyone plays: walk them through the controls once the title card fades.
  useEffect(() => {
    if (hasPlayedBefore()) return;
    const id = window.setTimeout(() => setTutorialOpen(true), 2300);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (menuOpen) resumeButton.current?.focus();
  }, [menuOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') {
        if (menuOpen) setMenuOpen(false);
        else if (focusStore.get()) focusStore.set(null);
        else if (game.inHand) game.hold(null);
        else if (game.tool !== 'hand') game.setTool('hand');
        else onCloseInspector?.();
        return;
      }
      if (menuOpen || overlay || tutorialOpen) return;
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('input, textarea, select, [role="spinbutton"], [data-capture-keys]')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        onCloseInspector?.();
        focusStore.set(null);
        setView((v) => ({ ...v, turn: v.turn + (event.key === 'ArrowLeft' ? -1 : 1), pitch: 0 }));
      }
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        setView((v) => ({ ...v, pitch: Math.max(-1, Math.min(1, v.pitch + (event.key === 'ArrowUp' ? 1 : -1))) }));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, overlay, tutorialOpen, onCloseInspector, game, setView]);

  const turnBy = (step: number) => { onCloseInspector?.(); focusStore.set(null); setView((v) => ({ ...v, turn: v.turn + step, pitch: 0 })); };
  const lookBy = (step: number) => setView((v) => ({ ...v, pitch: Math.max(-1, Math.min(1, v.pitch + step)) }));

  return (
    <main className={`${styles.room} ${game.tool !== 'hand' ? styles[game.tool] : ''}`} aria-label={`Door ${door}: ${game.door.name}`}>
      <div
        className={styles.canvas}
        onWheel={(e) => !focused && setView((v) => ({ ...v, zoom: Math.max(1, Math.min(2.6, v.zoom - e.deltaY * 0.0015)) }))}
        onContextMenu={(e) => e.preventDefault()}
      >
        <Stage view={view} reducedMotion={reducedMotion} game={game} dust={dust}>{scene}</Stage>
      </div>

      <button type="button" data-hud-el="menu" className={styles.menuButton} onClick={() => setMenuOpen(true)} aria-label="Open menu">☰</button>
      <Timer par={par} stopped={game.opened || tutorialOpen} />
      {focused && <button type="button" className={styles.backButton} onClick={() => focusStore.set(null)}>← Back</button>}
      {view.zoom > 1.05 && <button type="button" className={styles.zoomReset} onClick={() => setView((v) => ({ ...v, zoom: 1 }))}>Zoom {view.zoom.toFixed(1)}× · reset</button>}

      <button type="button" data-hud-el="turn" className={`${styles.turn} ${styles.turnLeft}`} onClick={() => turnBy(-1)} aria-label="Turn left">‹</button>
      <button type="button" data-hud-el="turn" className={`${styles.turn} ${styles.turnRight}`} onClick={() => turnBy(1)} aria-label="Turn right">›</button>
      {/* Looking up and down does nothing in a close-up, and the buttons would cover it. */}
      {!focused && (
        <>
          <button type="button" data-hud-el="look" className={`${styles.look} ${styles.lookUp}`} onClick={() => lookBy(1)} aria-label="Look up" disabled={view.pitch >= 1}>⌃</button>
          <button type="button" data-hud-el="look" className={`${styles.look} ${styles.lookDown}`} onClick={() => lookBy(-1)} aria-label="Look down" disabled={view.pitch <= -1}>⌄</button>
        </>
      )}

      <ToolBar game={game} />
      <InventoryBar game={game} />
      <HoldMeter />
      <CoachBubble game={game} />

      <div className={styles.srObjects} aria-label={`${wall.direction} wall: ${wall.name}`} role="group">
        {wallObjects.map((item) => (
          <button key={item.id} type="button" onClick={() => onSelectObject(item.id)}>Inspect {item.label}</button>
        ))}
      </div>

      {inspector && <div className={styles.inspector}>{inspector}</div>}

      {menuOpen && (
        <div data-hud-menu="backdrop" className={styles.backdrop} onClick={() => setMenuOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="menu-title" data-hud-menu="panel" className={styles.menu} onClick={(event) => event.stopPropagation()}>
            <p data-hud-menu="eyebrow" className={styles.menuEyebrow}>
              Door {door} <span aria-label={`Difficulty ${game.door.difficulty} of 5`}>{'★'.repeat(game.door.difficulty)}<span className={styles.dim}>{'★'.repeat(5 - game.door.difficulty)}</span></span>
            </p>
            <h2 id="menu-title">{game.door.name}</h2>
            {menuContent}
            <details className={styles.journal}>
              <summary>Journal ({game.journal.length})</summary>
              {game.journal.length === 0 ? <p>Clues you inspect are written down here.</p> : (
                <ul>{game.journal.map((e) => <li key={e.title + e.text}><b>{e.title}</b> {e.text}</li>)}</ul>
              )}
            </details>
            <div className={styles.settings}>
              <label><input type="checkbox" checked={sound} onChange={(e) => { setSound(e.target.checked); setMuted(!e.target.checked); }} /> Sound</label>
              <label><input type="checkbox" checked={quality === 'high'} onChange={(e) => setQuality(e.target.checked ? 'high' : 'low')} /> High-quality graphics</label>
              <HudStylePicker className={styles.stylePicker} />
            </div>
            <div className={styles.volume}><VolumeControl /></div>
            <div className={styles.menuActions}>
              <button ref={resumeButton} type="button" data-hud-menu="primary" className={styles.primary} onClick={() => setMenuOpen(false)}>Resume</button>
              <button type="button" data-hud-menu="secondary" className={styles.secondary} onClick={() => { setMenuOpen(false); setTutorialOpen(true); }}>How to play</button>
              <button type="button" data-hud-menu="secondary" className={styles.secondary} onClick={() => { setMenuOpen(false); restartRoom(); }}>Restart door</button>
              <Link href={exitHref} data-hud-menu="secondary" className={styles.secondary}>Leave room</Link>
            </div>
          </div>
        </div>
      )}

      {overlay}
      <Tutorial open={tutorialOpen} onClose={() => setTutorialOpen(false)} />
      <TitleCard number={game.door.number} name={game.door.name} />
      {game.exiting && <div className={styles.whiteout} />}
    </main>
  );
}

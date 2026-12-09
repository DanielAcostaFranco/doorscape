'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import styles from './IntroSplash.module.css';

const TOUCH = '(pointer: coarse)';
const watchTouch = (onChange: () => void) => { const q = window.matchMedia(TOUCH); q.addEventListener('change', onChange); return () => q.removeEventListener('change', onChange); };
/** True on phones and tablets, where "click or press a key" makes no sense. */
const useTouchScreen = () => useSyncExternalStore(watchTouch, () => window.matchMedia(TOUCH).matches, () => false);

const SHOWN_KEY = 'doorscape-intro-shown';
const LINES = ['Locking the doors', 'Hiding the keys', 'Scrambling the codes', 'Polishing the trophies', 'Starting the clock'];

type Phase = 'loading' | 'ready' | 'opening' | 'done';

/** Game-style boot screen before the main menu: logo, loading bar, "click to enter", then the doors swing open. Once per browser session. */
export function IntroSplash() {
  const [phase, setPhase] = useState<Phase>('loading');
  const [progress, setProgress] = useState(0);
  const touch = useTouchScreen();

  useEffect(() => {
    let skip = false;
    try { skip = Boolean(window.sessionStorage.getItem(SHOWN_KEY)); } catch { /* storage blocked */ }
    let frame = 0;
    if (skip) {
      frame = requestAnimationFrame(() => setPhase('done'));
      return () => cancelAnimationFrame(frame);
    }
    const start = performance.now();
    const duration = 2600;
    const step = (now: number) => {
      // Ease with a couple of stalls so it feels like real loading.
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.35 ? t * 1.6 : t < 0.55 ? 0.56 + (t - 0.35) * 0.3 : 0.62 + (t - 0.55) * 0.845;
      setProgress(Math.min(1, eased));
      if (t < 1) frame = requestAnimationFrame(step);
      else setPhase('ready');
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (phase !== 'ready') return;
    const enter = (event: Event) => {
      if (event instanceof KeyboardEvent && (event.altKey || event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      try { window.sessionStorage.setItem(SHOWN_KEY, '1'); } catch { /* storage blocked */ }
      sfx('unlock');
      window.setTimeout(() => sfx('door'), 180);
      setPhase('opening');
      window.setTimeout(() => setPhase('done'), 1300);
    };
    window.addEventListener('keydown', enter);
    window.addEventListener('pointerdown', enter);
    return () => { window.removeEventListener('keydown', enter); window.removeEventListener('pointerdown', enter); };
  }, [phase]);

  useEffect(() => {
    if (phase === 'done') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [phase]);

  if (phase === 'done') return null;

  const line = LINES[Math.min(LINES.length - 1, Math.floor(progress * LINES.length))];

  return (
    <div className={`${styles.splash} ${phase === 'opening' ? styles.opening : ''}`} role="status" aria-live="polite">
      <div className={`${styles.leaf} ${styles.left}`} aria-hidden="true"><span className={styles.handle} /></div>
      <div className={`${styles.leaf} ${styles.right}`} aria-hidden="true"><span className={styles.handle} /></div>
      <div className={styles.light} aria-hidden="true" />

      <div className={styles.content}>
        <div className={styles.logo} aria-label="DoorScape">
          {'DOORSCAPE'.split('').map((letter, i) => (
            <span key={i} style={{ animationDelay: `${0.15 + i * 0.07}s` }}>{letter}</span>
          ))}
        </div>
        <p className={styles.tagline}>Can you escape?</p>

        {phase === 'loading' ? (
          <div className={styles.loader}>
            <div className={styles.bar}><div style={{ transform: `scaleX(${progress})` }} /></div>
            <p>{line}…<b>{Math.round(progress * 100)}%</b></p>
          </div>
        ) : (
          <p className={styles.enter}>{touch ? 'Tap to enter' : 'Click or press any key to enter'}</p>
        )}
      </div>
    </div>
  );
}

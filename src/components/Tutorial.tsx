'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Tutorial.module.css';

const SEEN_KEY = 'doorscape-tutorial-seen';

/** True once the player has finished or skipped the tutorial, or already has saved progress from before it existed. */
export function hasPlayedBefore() {
  try {
    if (window.localStorage.getItem(SEEN_KEY)) return true;
    if (window.localStorage.getItem('doorscape-daniel-stats')) return true;
    const progress = JSON.parse(window.localStorage.getItem('doorscape-progress') ?? 'null') as { completedDoorIds?: string[] } | null;
    return Boolean(progress?.completedDoorIds?.length);
  } catch {
    return false;
  }
}

export function markTutorialSeen() {
  try { window.localStorage.setItem(SEEN_KEY, '1'); } catch { /* storage blocked */ }
}

interface Step {
  art: React.ReactNode;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  {
    art: <span className={styles.doorArt} aria-hidden="true">🚪</span>,
    title: 'Every door is locked',
    text: 'Each room hides one way out. Look around, solve the puzzles and escape.',
  },
  {
    art: (
      <span className={styles.keys} aria-hidden="true">
        <kbd>‹</kbd><span className={styles.stack}><kbd>⌃</kbd><kbd>⌄</kbd></span><kbd>›</kbd>
      </span>
    ),
    title: 'Look around',
    text: 'Use the side arrows to turn to another wall, and the top and bottom arrows to look up or down. Your keyboard arrows work too, and the scroll wheel zooms in.',
  },
  {
    art: <span className={styles.bigIcon} aria-hidden="true">👆</span>,
    title: 'Click anything',
    text: 'Click objects in the room to inspect them up close. Some open, some move, and some hide a clue.',
  },
  {
    art: (
      <span className={styles.slots} aria-hidden="true">
        <span>🔑</span><span className={styles.slotHeld}>🧩</span><span />
      </span>
    ),
    title: 'Use your items',
    text: 'Things you pick up go to the bar at the bottom. Click one to hold it, then click something in the room to use it, or click another item to combine them.',
  },
  {
    art: (
      <span className={styles.keys} aria-hidden="true">
        <kbd>☰</kbd><kbd className={styles.wide}>🥇 0:42</kbd>
      </span>
    ),
    title: 'Menu, hints and time',
    text: 'The menu has hints, a journal of the clues you found, and this tutorial. The clock is running: escape faster for a better medal.',
  },
];

interface TutorialProps {
  open: boolean;
  onClose: () => void;
}

/** A short, skippable walkthrough of the controls. */
export function Tutorial({ open, onClose }: TutorialProps) {
  const [step, setStep] = useState(0);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => { if (open) nextButton.current?.focus(); }, [open, step]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') { event.stopImmediatePropagation(); finish(); }
      if (event.key === 'ArrowRight') { event.stopImmediatePropagation(); setStep((s) => Math.min(STEPS.length - 1, s + 1)); }
      if (event.key === 'ArrowLeft') { event.stopImmediatePropagation(); setStep((s) => Math.max(0, s - 1)); }
    }
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  if (!open) return null;

  function finish() {
    markTutorialSeen();
    setStep(0);
    onClose();
  }

  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div data-hud-menu="backdrop" className={styles.backdrop} onClick={finish}>
      <div className={styles.panel} role="dialog" aria-modal="true" aria-labelledby="tutorial-title" data-hud-menu="panel" onClick={(event) => event.stopPropagation()}>
        <div className={styles.top}>
          <span data-hud-menu="eyebrow" className={styles.eyebrow}>How to play · {step + 1}/{STEPS.length}</span>
          {!last && <button type="button" data-hud-menu="secondary" className={styles.skip} onClick={finish}>Skip</button>}
        </div>
        <div className={styles.art}>{current.art}</div>
        <h2 id="tutorial-title">{current.title}</h2>
        <p>{current.text}</p>
        <div className={styles.dots} aria-hidden="true">
          {STEPS.map((s, i) => <span key={s.title} className={i === step ? styles.dotOn : undefined} />)}
        </div>
        <div className={styles.actions}>
          <button type="button" data-hud-menu="secondary" className={styles.back} onClick={() => setStep((s) => s - 1)} disabled={step === 0}>Back</button>
          <button ref={nextButton} type="button" data-hud-menu="primary" className={styles.next} onClick={() => (last ? finish() : setStep((s) => s + 1))}>
            {last ? "Let's play" : 'Next'}
          </button>
        </div>
      </div>
    </div>
  );
}

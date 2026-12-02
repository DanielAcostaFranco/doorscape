'use client';

import { useEffect, useRef, useState } from 'react';
import { sfx } from './audio';
import styles from './note.module.css';

export interface NotePaper {
  /** Handwritten body. Use \n for line breaks. */
  text: string;
  /** Paper colour. Defaults to a yellow sticky note. */
  color?: string;
  signature?: string;
  /** Bold heading (newspaper headline or note title). */
  headline?: string;
  /** 'sticky' (handwritten) or 'newspaper' (printed clipping). */
  kind?: 'sticky' | 'newspaper';
}

/** A paper note that flies up from the scene, unfolds big in the middle of the screen, and tucks away on close. */
export function NoteOverlay({ note, onClose }: { note: NotePaper; onClose: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    sfx('paper');
    button.current?.focus();
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(onClose, 320);
    return () => window.clearTimeout(id);
  }, [leaving, onClose]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setLeaving(true); } };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  return (
    <div className={`${styles.backdrop} ${leaving ? styles.out : ''}`} data-capture-keys onClick={() => setLeaving(true)}>
      <div role="dialog" aria-modal="true" aria-label={note.headline ?? 'Note'} className={`${styles.paper} ${note.kind === 'newspaper' ? styles.newspaper : ''}`} style={{ background: note.color ?? (note.kind === 'newspaper' ? '#ece6d6' : '#ffe27a') }} onClick={(e) => e.stopPropagation()}>
        <span className={styles.tape} aria-hidden="true" />
        {note.kind === 'newspaper' && <p className={styles.masthead}>THE DAILY SCORE</p>}
        {note.headline && <h2 className={styles.headline}>{note.headline}</h2>}
        <p className={styles.text}>{note.text}</p>
        {note.signature && <p className={styles.signature}>{note.signature}</p>}
        <button ref={button} type="button" className={styles.close} onClick={() => setLeaving(true)} aria-label="Put the note back">×</button>
      </div>
      <p className={styles.hint}>Click anywhere to put it back</p>
    </div>
  );
}

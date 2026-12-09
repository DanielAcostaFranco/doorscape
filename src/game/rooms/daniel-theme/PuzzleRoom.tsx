'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { danielDoorId, danielDoors, doorHref, doorIdFromSlug } from '@/content/themes/daniel-theme/doors';
import { ACHIEVEMENTS, earnedAchievementIds } from '@/state/danielStats';
import { progressDoorId, rememberDoor } from '@/state/progressStore';
import { useProgress } from '@/state/useProgress';
import { finalDoor } from '@/doors/team/door-21/fair-data';
import { ExamineOverlay, type Examinable } from './engine/examine';
import { NoteOverlay, type NotePaper } from './engine/note';
import { artStyle, type ArtStyle } from './engine/store';
import { useGame, type Game, type GameOptions } from './engine/game';
import { FourWallRoom } from './FourWallRoom';
import type { RoomObject, RoomWall } from './types';
import ui from './ui.module.css';

/** The door list (home page). */
export const THEME_HREF = '/';

/** Locks are skipped while developing so every door can be opened directly. */
export const LOCKS_ENABLED = process.env.NODE_ENV !== 'development';

/** Compatibility wrapper: a room's runtime state with sensible defaults. */
export function usePuzzle(doorNumber: number, options: Partial<GameOptions> = {}) {
  return useGame({ doorNumber, ...options });
}

export type Puzzle = Game;

interface PuzzleRoomProps {
  puzzle: Game;
  walls: RoomWall[];
  objects: RoomObject[];
  objective: string;
  /** Optional hint for the current step, shown only on request in the room menu. */
  nextStep?: string;
  hints: string[];
  successText: string;
  scene: ReactNode;
  /** Extra controls under an inspected object's text, keyed by object ID. */
  widgets?: Record<string, () => ReactNode>;
  /** 3D close-ups (right-click or "Examine"), keyed by object ID. */
  examine?: Record<string, Examinable>;
  /** Paper notes that fly up big and animated when clicked, keyed by object ID. */
  notes?: Record<string, NotePaper>;
  /** Art direction for this room. */
  art?: ArtStyle;
  hud?: ReactNode;
  intercept?: (id: string) => boolean;
  par?: [number, number];
  dust?: string;
}

const noop = () => () => {};

function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function PuzzleRoom({ puzzle: game, walls, objects, objective, nextStep, hints, successText, scene, widgets = {}, examine = {}, notes = {}, art = 'storybook', intercept, par = [120, 300], dust }: PuzzleRoomProps) {
  const { door, selectedId, solved, hintsShown, hintSecondsRemaining, revealHint, showComplete, setShowComplete, select, close, result } = game;
  // After door 20 comes the final door, 21 (the house).
  const next = door.number === danielDoors.length ? finalDoor : danielDoors[door.number];
  const { completedDoorIds: completed, results: stats } = useProgress();
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const dialogAction = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const { doorId: routeId } = useParams<{ doorId: string }>();
  const [before] = useState(earnedAchievementIds);
  const [noteId, setNoteId] = useState<string | null>(null);
  const [revealedStepHints, setRevealedStepHints] = useState<string[]>([]);
  const progressId = progressDoorId(door.id);
  const savedResult = stats[progressId];
  const locked = LOCKS_ENABLED && !!door.prerequisiteDoorId && !completed.includes(progressDoorId(door.prerequisiteDoorId));

  useEffect(() => {
    if (hydrated && !locked) rememberDoor(routeId ? doorIdFromSlug(routeId) : door.id);
  }, [hydrated, locked, routeId, door.id]);

  useEffect(() => {
    artStyle.set(art);
    return () => artStyle.set('realistic');
  }, [art]);

  useEffect(() => {
    if (showComplete) dialogAction.current?.focus();
  }, [showComplete]);

  // Objects with a 3D close-up and nothing else to do open straight into the close-up.
  useEffect(() => {
    game.setSelectRoute((id) => {
      if (intercept?.(id)) return true;
      if (notes[id]) { game.note(notes[id].headline ?? objects.find((o) => o.id === id)?.label ?? 'Note', notes[id].text); setNoteId(id); return true; }
      if (examine[id] && !widgets[id]) { game.setExamineId(id); return true; }
      return false;
    });
  });

  if (!hydrated) return <main className={ui.blank} />;

  const number = String(door.number).padStart(2, '0');
  if (locked) {
    return (
      <main className={ui.lockedScreen}>
        <div className={ui.dialog}>
          <p className={ui.label}>Door {number} is locked</p>
          <h2>Finish the previous door first.</h2>
          <div className={ui.actions}>
            <Link className={ui.primary} href={doorHref(door.prerequisiteDoorId ?? door.id)}>Go to the previous door</Link>
            <Link className={ui.secondary} href={THEME_HREF}>Back to the menu</Link>
          </div>
        </div>
      </main>
    );
  }

  const selected = objects.find((item) => item.id === selectedId);
  const widget = selected && !solved ? widgets[selected.id] : undefined;

  const pick = select;

  // Only interactive controls get a panel. No titles, descriptions or messages: the room has to speak for itself.
  const widgetContent = widget && !game.locked ? widget() : null;
  const inspector = selected && widget && (widgetContent || game.locked) ? (
    <article className={ui.card} aria-label={selected.label}>
      <div className={ui.cardHeader} style={{ justifyContent: 'flex-end' }}>
        <button type="button" onClick={close} aria-label="Close">×</button>
      </div>
      <div className={ui.widget} aria-disabled={game.locked}>{game.locked ? <p className={ui.error}>🔒</p> : widgetContent}</div>
    </article>
  ) : null;

  const nextStepRevealed = nextStep !== undefined && revealedStepHints.includes(nextStep);
  const hasHint = nextStep ? !nextStepRevealed : hintsShown < hints.length;
  const hintLabel = nextStep ? 'Show next-step hint' : `${hintsShown === 0 ? 'Need a hint?' : 'Another hint'} (${hints.length - hintsShown} left)`;

  function requestHint() {
    if (!nextStep) {
      revealHint(hints.length);
    } else if (!nextStepRevealed && revealHint()) {
      setRevealedStepHints((previous) => [...previous, nextStep]);
    }
  }

  const menuContent = (
    <div className={ui.menuBody}>
      {nextStep && <p>{objective}</p>}
      {completed.includes(progressId) && <p className={ui.success}>You already cleared this door{savedResult ? ` (${'★'.repeat(savedResult.stars)} · best ${formatTime(savedResult.bestSeconds)})` : ''}.</p>}
      <div className={ui.hints}>
        {nextStep ? (
          !solved && (
            revealedStepHints.includes(nextStep) ? (
              <p role="status"><b>Hint.</b> {nextStep}</p>
            ) : (
              <button type="button" disabled={hintSecondsRemaining > 0} onClick={() => { if (revealHint()) setRevealedStepHints((previous) => [...previous, nextStep]); }}>
                {hintSecondsRemaining > 0 ? `Next hint in ${formatTime(hintSecondsRemaining)}` : 'Show next-step hint'}
              </button>
            )
          )
        ) : (
          <>
            {hints.slice(0, hintsShown).map((hint, i) => <p key={hint}><b>Hint {i + 1}.</b> {hint}</p>)}
            {hintsShown < hints.length && !solved && (
              <button type="button" disabled={hintSecondsRemaining > 0} onClick={() => revealHint(hints.length)}>
                {hintSecondsRemaining > 0
                  ? `${hintsShown === 0 ? 'First' : 'Next'} hint in ${formatTime(hintSecondsRemaining)}`
                  : `${hintsShown === 0 ? 'Need a hint?' : 'Another hint'} (${hints.length - hintsShown} left)`}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );

  const newAchievements = showComplete ? ACHIEVEMENTS.filter((a) => a.earned(stats) && !before.includes(a.id)) : [];

  function goNext() {
    if (!next) return;
    game.setExiting(true);
    window.setTimeout(() => router.push(doorHref(danielDoorId(next.number))), 1300);
  }

  function savePhoto() {
    const canvas = document.querySelector('main canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `doorscape-door-${number}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  const overlay = showComplete && result ? (
    <div data-hud-menu="backdrop" className={ui.backdrop}>
      <div role="dialog" aria-modal="true" aria-labelledby="complete-title" data-hud-menu="panel" className={ui.dialog}>
        <p data-hud-menu="eyebrow" className={ui.label}>Door {number} complete</p>
        <h2 id="complete-title">{door.name}: cleared!</h2>
        <p className={ui.stars} aria-label={`${result.stars} of 3 stars`}>{'★'.repeat(result.stars)}<span>{'★'.repeat(3 - result.stars)}</span></p>
        <p>{successText}</p>
        <p className={ui.quiet}>
          {result.medal === 'gold' ? '🥇 Gold' : result.medal === 'silver' ? '🥈 Silver' : '🥉 Bronze'} · {formatTime(result.bestSeconds)} · {result.attempts <= 1 ? 'first try' : `${result.attempts} tries`} · {result.hints ? `${result.hints} hint${result.hints > 1 ? 's' : ''}` : 'no hints'}
        </p>
        {newAchievements.length > 0 && <p className={ui.success}>🏆 Achievement unlocked: {newAchievements.map((a) => a.title).join(', ')}</p>}
        {next && <p className={ui.quiet}>Next up: Door {String(next.number).padStart(2, '0')} · {next.name}</p>}
        <div className={ui.actions}>
          {next
            ? <button ref={dialogAction} type="button" data-hud-menu="primary" className={ui.primary} onClick={goNext}>Next door →</button>
            : <Link data-hud-menu="primary" className={ui.primary} href="/ending">🏆 The finale</Link>}
          {next && <Link data-hud-menu="secondary" className={ui.secondary} href={THEME_HREF}>Menu</Link>}
          <button type="button" data-hud-menu="secondary" className={ui.secondary} onClick={savePhoto}>📷 Save photo</button>
          <button type="button" data-hud-menu="secondary" className={ui.secondary} onClick={() => setShowComplete(false)}>Stay in the room</button>
        </div>
      </div>
    </div>
  ) : null;

  function closeNote() { setNoteId(null); }

  const examining = game.examineId ? examine[game.examineId] : undefined;
  const examiningTitle = objects.find((o) => o.id === game.examineId)?.title ?? '';

  return (
    <>
      <FourWallRoom
        game={game}
        walls={walls}
        objects={objects}
        scene={scene}
        onSelectObject={pick}
        inspector={inspector}
        onCloseInspector={close}
        menuContent={menuContent}
        overlay={overlay}
        exitHref={THEME_HREF}
        par={par}
        dust={dust}
      />
      {noteId && notes[noteId] && <NoteOverlay note={notes[noteId]} onClose={closeNote} />}
      {examining && <ExamineOverlay game={game} title={examiningTitle} item={examining} onClose={() => game.setExamineId(null)} />}
    </>
  );
}

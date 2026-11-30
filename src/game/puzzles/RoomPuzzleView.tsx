'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import type { RoomPuzzle, RoomPuzzleStep, RoomWallId } from './RoomPuzzle';
import { createRoomPuzzleState, discoverRoomPuzzleStep, nextRoomPuzzleHint, validateRoomPuzzleAnswer } from './RoomPuzzle';
import { hasCompletedDoor, markDoorCompleted, subscribeProgress } from '@/state/progressStore';
import styles from './roomPuzzle.module.css';

const directions: readonly RoomWallId[] = ['north', 'east', 'south', 'west'];

export function RoomPuzzleView({ puzzle, activeWallId, hotspotHost }: { puzzle: RoomPuzzle; activeWallId: RoomWallId; hotspotHost: HTMLElement | null }) {
  const router = useRouter();
  const [state, setState] = useState(createRoomPuzzleState);
  const [openStep, setOpenStep] = useState<RoomPuzzleStep | null>(null);
  const [answer, setAnswer] = useState('');
  const [answerOpen, setAnswerOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [hint, setHint] = useState('');
  const savedCompletion = useSyncExternalStore(subscribeProgress, () => hasCompletedDoor(puzzle.roomId), () => false);
  const step = puzzle.steps.find((item) => item.wallId === activeWallId);
  const showAnswerHotspot = puzzle.finalInteraction.wallId === activeWallId;
  const allDiscovered = state.discoveredStepIds.length === puzzle.steps.length;
  const completed = state.completed || savedCompletion;

  function inspect(item: RoomPuzzleStep) {
    setState((previous) => discoverRoomPuzzleStep(previous, item.id, puzzle));
    setOpenStep(item);
  }

  function submitAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateRoomPuzzleAnswer({ ...state, completed }, answer, puzzle)) {
      setFeedback(allDiscovered ? 'That name doesn’t quite fit. Revisit the clues and try again.' : 'Find all four clues before entering the name.');
      return;
    }
    const nextState = { ...state, completed: true };
    setState(nextState);
    setFeedback('That’s it! The mirror recognizes its name, and the cottage door is unlocked.');
    markDoorCompleted(puzzle.roomId);
    window.setTimeout(() => router.push(puzzle.completionHref), 1400);
  }

  function showNextHint() {
    const result = nextRoomPuzzleHint(state, puzzle);
    setState(result.state);
    setHint(result.hint ?? 'You have uncovered every hint.');
  }

  return <section className={styles.puzzle} aria-labelledby="puzzle-title">
    <div className={styles.puzzleHeader}><div><p className={styles.eyebrow}>A FOUR WALL MYSTERY</p><h2 id="puzzle-title">{puzzle.title}</h2><p>{puzzle.instructions}</p></div><span className={styles.progress}>{state.discoveredStepIds.length} / {puzzle.steps.length} clues</span></div>
    {step && hotspotHost && createPortal(<button type="button" className={`${styles.hotspot} ${state.discoveredStepIds.includes(step.id) ? styles.found : ''}`} style={{ left: `${step.hotspot.x}%`, top: `${step.hotspot.y}%` }} onClick={() => inspect(step)} aria-label={`${step.label}${state.discoveredStepIds.includes(step.id) ? ', clue found; inspect again' : ''}`} aria-haspopup="dialog" title={step.objectName}><span aria-hidden="true">{state.discoveredStepIds.includes(step.id) ? '✓' : '✦'}</span></button>, hotspotHost)}
    {showAnswerHotspot && hotspotHost && createPortal(<button type="button" className={styles.doorHotspot} style={{ left: `${puzzle.finalInteraction.hotspot.x}%`, top: `${puzzle.finalInteraction.hotspot.y}%` }} onClick={() => setAnswerOpen(true)} aria-label={puzzle.finalInteraction.label} aria-haspopup="dialog" aria-expanded={answerOpen} title={puzzle.finalInteraction.objectName}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3" /><path d="M6 21v-2a6 6 0 0 1 12 0v2M12 11v4" /></svg></button>, hotspotHost)}
    <ol className={styles.clueList} aria-label="Discovered clues">{directions.map((wallId, index) => {
      const item = puzzle.steps.find((entry) => entry.wallId === wallId)!;
      const found = state.discoveredStepIds.includes(item.id);
      return <li key={item.id} data-found={found}><span>{index + 1}</span><strong>{item.objectName}</strong><em>{found ? item.clue : 'Not found'}</em></li>;
    })}</ol>
    <div className={styles.doorPrompt} aria-live="polite"><strong>{completed ? 'The cottage door is unlocked.' : allDiscovered ? 'All clues found.' : `${state.discoveredStepIds.length} of ${puzzle.steps.length} clues found.`}</strong><p>{completed ? 'The mirror recognized its hidden name.' : 'Turn to the north wall and inspect the door lock to try the hidden name.'}</p></div>
    <div className={styles.hintRow}><button type="button" onClick={showNextHint}>Reveal a hint</button>{hint && <p aria-live="polite">{hint}</p>}</div>
    {openStep && <div className={styles.dialogBackdrop} role="presentation" onClick={() => setOpenStep(null)}><section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="step-title" onClick={(event) => event.stopPropagation()}><button type="button" className={styles.close} onClick={() => setOpenStep(null)} aria-label="Close clue details">×</button><p className={styles.eyebrow}>STEP {puzzle.steps.findIndex((item) => item.id === openStep.id) + 1} OF {puzzle.steps.length} · {openStep.wallId.toUpperCase()} WALL</p><h3 id="step-title">{openStep.title}</h3><p>{openStep.discoveryText}</p><div className={styles.clue}><span>Puzzle clue</span><strong>{openStep.clue}</strong></div><button type="button" className={styles.continue} onClick={() => setOpenStep(null)}>Back to the room</button></section></div>}
    {answerOpen && <div className={styles.dialogBackdrop} role="presentation" onClick={() => setAnswerOpen(false)}><section className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby="answer-title" onClick={(event) => event.stopPropagation()}><button type="button" className={styles.close} onClick={() => setAnswerOpen(false)} aria-label="Close door lock">×</button><p className={styles.eyebrow}>THE COTTAGE DOOR</p><h3 id="answer-title">{completed ? 'The lock has opened' : 'Try the door lock'}</h3><p>{completed ? 'The mirror recognizes the hidden name. The cottage door is unlocked.' : allDiscovered ? 'Enter the name formed by the clues.' : `The lock is still waiting. Find all ${puzzle.steps.length} wall clues first.`}</p><form className={styles.answer} onSubmit={submitAnswer}><label htmlFor="puzzle-answer">{puzzle.finalPrompt}</label><div><input id="puzzle-answer" value={answer} onChange={(event) => setAnswer(event.target.value)} autoComplete="off" disabled={!allDiscovered || completed} aria-describedby="answer-status" placeholder={allDiscovered ? 'Enter the hidden name' : 'Find all four clues first'} /><button type="submit" disabled={!allDiscovered || completed}>Unlock</button></div><p id="answer-status" aria-live="polite">{feedback || (completed ? 'Door unlocked' : allDiscovered ? 'All clues found. Enter your answer.' : 'Answer unlocks after all clues are found.')}</p></form></section></div>}
  </section>;
}

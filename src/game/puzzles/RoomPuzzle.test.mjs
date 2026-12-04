import test from 'node:test';
import assert from 'node:assert/strict';
import { snowWhitePuzzle } from '../../content/themes/jenna-theme/rooms/snow-white/puzzle.ts';
import { createRoomPuzzleState, discoverRoomPuzzleStep, nextRoomPuzzleHint, validateRoomPuzzleAnswer } from './RoomPuzzle.ts';
import { markDoorCompleted } from '../../state/progressStore.ts';

test('starts with no discovered clues, hints, or completion', () => {
  assert.deepEqual(createRoomPuzzleState(), { discoveredStepIds: [], hintIndex: 0, completed: false });
});

test('discovers each of the four configured steps and ignores duplicate discoveries', () => {
  const state = snowWhitePuzzle.steps.reduce((current, step) => discoverRoomPuzzleStep(current, step.id, snowWhitePuzzle), createRoomPuzzleState());
  assert.deepEqual(state.discoveredStepIds, snowWhitePuzzle.steps.map((step) => step.id));
  assert.equal(discoverRoomPuzzleStep(state, snowWhitePuzzle.steps[0].id, snowWhitePuzzle).discoveredStepIds.length, 4);
});

test('blocks answer validation until every clue is found', () => {
  const state = discoverRoomPuzzleStep(createRoomPuzzleState(), snowWhitePuzzle.steps[0].id, snowWhitePuzzle);
  assert.equal(validateRoomPuzzleAnswer(state, 'SNOW', snowWhitePuzzle), false);
});

test('accepts the correct answer case-insensitively and rejects incorrect answers', () => {
  const state = snowWhitePuzzle.steps.reduce((current, step) => discoverRoomPuzzleStep(current, step.id, snowWhitePuzzle), createRoomPuzzleState());
  assert.equal(validateRoomPuzzleAnswer(state, '  snow ', snowWhitePuzzle), true);
  assert.equal(validateRoomPuzzleAnswer(state, 'mirror', snowWhitePuzzle), false);
});

test('the three object clues spell the answer and the mirror gives ordering only', () => {
  const letterClues = snowWhitePuzzle.steps.filter((step) => step.wallId !== 'west');
  const mirrorClue = snowWhitePuzzle.steps.find((step) => step.wallId === 'west');
  const letterByWall = Object.fromEntries(letterClues.map((step) => [step.wallId, step.clue]));
  assert.equal(`${letterByWall.east}${letterByWall.south}${letterByWall.north}`, 'SNOW');
  assert.match(mirrorClue.clue, /east.*south.*north/i);
  assert.equal(/^[A-Z]{1,2}$/i.test(mirrorClue.clue), false);
  const northStep = snowWhitePuzzle.steps.find((step) => step.wallId === 'north');
  assert.deepEqual({ x: northStep.hotspot.x, y: northStep.hotspot.y, width: northStep.hotspot.width, height: northStep.hotspot.height }, { x: 10.2, y: 55.8, width: 7.7, height: 11.8 });
  assert.match(northStep.objectName, /songbird/i);
  assert.equal('outlinePath' in northStep.hotspot, false);
  assert.equal('outlinePath' in snowWhitePuzzle.finalInteraction.hotspot, false);
  assert.deepEqual(snowWhitePuzzle.finalInteraction.wallId, 'north');
  assert.match(snowWhitePuzzle.finalInteraction.objectName, /door lock/i);
  assert.equal(snowWhitePuzzle.completionHref, '/themes/jenna-theme');
});

test('reveals hints progressively without returning the complete answer', () => {
  let state = createRoomPuzzleState();
  const hints = snowWhitePuzzle.hints.map(() => {
    const next = nextRoomPuzzleHint(state, snowWhitePuzzle);
    state = next.state;
    return next.hint;
  });
  assert.deepEqual(hints, snowWhitePuzzle.hints);
  assert.equal(nextRoomPuzzleHint(state, snowWhitePuzzle).hint, undefined);
});

test('persists room completion and does not duplicate it', () => {
  const memory = new Map();
  const originalWindow = globalThis.window;
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value),
  } } });
  try {
    const completed = markDoorCompleted(snowWhitePuzzle.roomId);
    assert.deepEqual(completed.completedDoorIds, ['snow-white']);
    assert.deepEqual(JSON.parse(memory.get('doorscape-progress')).completedDoorIds, ['snow-white']);
    assert.deepEqual(markDoorCompleted(snowWhitePuzzle.roomId).completedDoorIds, ['snow-white']);
  } finally {
    if (originalWindow === undefined) Reflect.deleteProperty(globalThis, 'window');
    else Object.defineProperty(globalThis, 'window', { configurable: true, value: originalWindow });
  }
});

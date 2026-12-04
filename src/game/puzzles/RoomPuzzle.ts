export type RoomWallId = 'north' | 'east' | 'south' | 'west';

export type RoomPuzzleStep = {
  id: string;
  wallId: RoomWallId;
  objectName: string;
  hotspot: { x: number; y: number; width: number; height: number };
  label: string;
  title: string;
  clue: string;
  discoveryText: string;
};

export type RoomPuzzle = {
  id: string;
  roomId: string;
  completionHref: string;
  title: string;
  instructions: string;
  steps: readonly RoomPuzzleStep[];
  finalPrompt: string;
  finalInteraction: {
    wallId: RoomWallId;
    objectName: string;
    hotspot: { x: number; y: number; width: number; height: number };
    label: string;
  };
  acceptedAnswers: readonly string[];
  hints: readonly string[];
};

export type RoomPuzzleState = {
  discoveredStepIds: string[];
  hintIndex: number;
  completed: boolean;
};

export function createRoomPuzzleState(): RoomPuzzleState {
  return { discoveredStepIds: [], hintIndex: 0, completed: false };
}

export function discoverRoomPuzzleStep(state: RoomPuzzleState, stepId: string, puzzle: RoomPuzzle): RoomPuzzleState {
  if (!puzzle.steps.some((step) => step.id === stepId) || state.discoveredStepIds.includes(stepId)) return state;
  return { ...state, discoveredStepIds: [...state.discoveredStepIds, stepId] };
}

export function validateRoomPuzzleAnswer(state: RoomPuzzleState, answer: string, puzzle: RoomPuzzle): boolean {
  return !state.completed && state.discoveredStepIds.length === puzzle.steps.length &&
    puzzle.acceptedAnswers.some((accepted) => accepted.trim().toLocaleLowerCase() === answer.trim().toLocaleLowerCase());
}

export function nextRoomPuzzleHint(state: RoomPuzzleState, puzzle: RoomPuzzle): { state: RoomPuzzleState; hint?: string } {
  const hint = puzzle.hints[state.hintIndex];
  if (!hint) return { state };
  return { state: { ...state, hintIndex: state.hintIndex + 1 }, hint };
}

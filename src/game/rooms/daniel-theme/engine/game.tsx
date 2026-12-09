'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { danielDoors, type DanielDoor } from '@/content/themes/daniel-theme/doors';
import { completeDoor, type DoorResult } from '@/state/progressStore';
import { medalFor, starsFor } from '@/state/danielStats';
import { sfx, type Sfx } from './audio';
import { confetti, shake } from './store';

export interface Item { id: string; label: string; icon: string; iconColor?: string; description?: string }
export interface Recipe { a: string; b: string; result: string; message: string }
export type Tool = 'hand' | 'uv' | 'lens';

export interface GameOptions {
  doorNumber: number;
  items?: Record<string, Item>;
  recipes?: Recipe[];
  /** Seconds for gold and silver medals. */
  par?: [number, number];
  /** Unused: rooms no longer show an intro. */
  coachIntro?: string;
  startTools?: Tool[];
  lightsOn?: boolean;
  /** Items the player starts with. */
  startItems?: string[];
  /** A door outside the numbered list (e.g. the final door 21). */
  door?: DanielDoor;
  /** The puzzle is solved at the exit itself (a keypad, seal or lock on the door), so the door opens straight away.
   *  Otherwise solving the puzzle hands over the exit key, and the player opens the padlock with it. */
  ownLock?: boolean;
}

/** Every room's last step: solving the puzzle earns this key, and the key opens the padlock on the exit. */
export const EXIT_KEY = 'exit-key';
const EXIT_KEY_ITEM: Item = { id: EXIT_KEY, label: 'Exit key', icon: '🗝️' };

const LOCKOUT_AFTER = 3;
const LOCKOUT_SECONDS = 8;
const FIRST_HINT_WAIT_SECONDS = 120;
const NEXT_HINT_WAIT_SECONDS = 60;

/** Everything a room needs at runtime. Shared with the 3D scene through context. */
export function useGame({ doorNumber, items: roomItems, recipes = [], par = [120, 300], startTools = ['hand'], lightsOn: lightsStart = true, startItems = [], door: doorOverride, ownLock = false }: GameOptions) {
  const door = doorOverride ?? danielDoors[doorNumber - 1];
  const items = useMemo<Record<string, Item>>(() => ({ [EXIT_KEY]: EXIT_KEY_ITEM, ...roomItems }), [roomItems]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [examineId, setExamineId] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const [opened, setOpened] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [locked, setLocked] = useState(false);
  const [hintsShown, setHintsShown] = useState(0);
  const [hintSecondsRemaining, setHintSecondsRemaining] = useState(FIRST_HINT_WAIT_SECONDS);
  const nextHintAt = useRef<number | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: 'error' | 'info' } | null>(null);
  const [showComplete, setShowComplete] = useState(false);
  const [inventory, setInventory] = useState<string[]>(startItems);
  const [inHand, setInHand] = useState<string | null>(null);
  const [tools, setTools] = useState<Tool[]>(startTools);
  const [tool, setTool] = useState<Tool>('hand');
  const [lightsOn, setLightsOn] = useState(lightsStart);
  const [journal, setJournal] = useState<{ title: string; text: string }[]>([]);
  const coach = null as { text: string; key: number } | null;
  const [result, setResult] = useState<DoorResult | null>(null);
  const [exiting, setExiting] = useState(false);
  const startedAt = useRef(0);

  useEffect(() => {
    startedAt.current = performance.now();
  }, [door.id]);

  useEffect(() => {
    if (solved) return;
    // Start on room entry; opening or closing the menu must not reset the wait.
    if (nextHintAt.current === null) nextHintAt.current = performance.now() + FIRST_HINT_WAIT_SECONDS * 1000;
    const timer = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil(((nextHintAt.current ?? 0) - performance.now()) / 1000));
      setHintSecondsRemaining(seconds);
      if (seconds === 0) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hintsShown, solved]);

  // Contextual hints have no fixed list. Either kind of hint uses the same timer and score.
  const revealHint = useCallback((hintCount = Infinity) => {
    const now = performance.now();
    if (solved || hintsShown >= hintCount || nextHintAt.current === null || now < nextHintAt.current) return false;
    // Update the deadline immediately so rapid clicks cannot reveal multiple hints.
    nextHintAt.current = now + NEXT_HINT_WAIT_SECONDS * 1000;
    setHintSecondsRemaining(NEXT_HINT_WAIT_SECONDS);
    setHintsShown((n) => n + 1);
    return true;
  }, [hintsShown, solved]);

  /** The coach stays quiet: no instructions in an escape room. Kept so rooms can call it safely. */
  const coachSay = useCallback((text: string, ms = 6000) => { void text; void ms; }, []);


  const note = useCallback((title: string, text: string) => {
    if (!text) return;
    setJournal((list) => (list.some((e) => e.title === title && e.text === text) ? list : [...list, { title, text }]));
  }, []);

  /** Rooms can reroute a click (open a 3D close-up instead of the card, toggle a locker…). Return true if handled. */
  const selectRoute = useRef<((id: string) => boolean) | null>(null);
  const select = useCallback((id: string) => {
    if (selectRoute.current?.(id)) return;
    setSelectedId(id); setMessage(null);
  }, []);
  const setSelectRoute = useCallback((fn: ((id: string) => boolean) | null) => { selectRoute.current = fn; }, []);
  const close = useCallback(() => { setSelectedId(null); setMessage(null); }, []);

  /** The exit swings open and the door counts as cleared (time, stars and medal are saved here). */
  const openedOnce = useRef(false);
  const openDoor = useCallback(() => {
    if (openedOnce.current) return;
    openedOnce.current = true;
    const seconds = Math.round((performance.now() - startedAt.current) / 1000);
    const total = attempts + 1;
    const r: DoorResult = { stars: starsFor(hintsShown, total), bestSeconds: seconds, hints: hintsShown, attempts: total, medal: medalFor(seconds, par) };
    setSolved(true);
    setOpened(true);
    setAttempts(total);
    setResult(r);
    setMessage(null);
    setInHand(null);
    setInventory((list) => list.filter((x) => x !== EXIT_KEY));
    completeDoor(door.id, r);
    sfx('unlock');
    window.setTimeout(() => { sfx('success'); sfx('door'); confetti.set((n) => n + 1); }, 300);
    window.setTimeout(() => { setSelectedId(null); setExamineId(null); setShowComplete(true); sfx('cheer'); }, 1700);
  }, [attempts, hintsShown, par, door.id]);

  /** The puzzle is done. Rooms with their own lock on the door open now; the rest hand over the exit key. */
  const solvedOnce = useRef(false);
  const solve = useCallback(() => {
    if (solved || solvedOnce.current) return;
    solvedOnce.current = true;
    if (ownLock) { openDoor(); return; }
    setSolved(true);
    setMessage(null);
    setInHand(null);
    setSelectedId(null);
    setExamineId(null);
    sfx('unlock');
    window.setTimeout(() => { setInventory((list) => (list.includes(EXIT_KEY) ? list : [...list, EXIT_KEY])); sfx('pickup'); }, 500);
  }, [solved, ownLock, openDoor]);

  const fail = useCallback((text: string) => {
    sfx('fail');
    shake.set(0.5);
    setAttempts((n) => n + 1);
    const next = streak + 1;
    if (next >= LOCKOUT_AFTER) {
      setStreak(0);
      setLocked(true);
      window.setTimeout(() => setLocked(false), LOCKOUT_SECONDS * 1000);
    } else {
      setStreak(next);
    }
    // No text: an escape room only tells you through sound and shake.
    void text;
  }, [streak]);

  /** Positive feedback that also resets the miss streak. */
  const say = useCallback((text: string, sound: Sfx | null = 'ding') => {
    if (sound) sfx(sound);
    setStreak(0);
    void text;
  }, []);

  const addItem = useCallback((id: string) => {
    setInventory((list) => (list.includes(id) ? list : [...list, id]));
    sfx('pickup');
  }, []);

  const removeItem = useCallback((id: string) => {
    setInventory((list) => list.filter((x) => x !== id));
    setInHand((h) => (h === id ? null : h));
  }, []);

  const hold = useCallback((id: string | null) => { setInHand((h) => (h === id ? null : id)); if (id) sfx('click'); }, []);

  const combine = useCallback((a: string, b: string) => {
    const recipe = recipes.find((r) => (r.a === a && r.b === b) || (r.a === b && r.b === a));
    if (!recipe) { sfx('buzz'); coachSay("Those two don't go together."); return false; }
    setInventory((list) => [...list.filter((x) => x !== a && x !== b), recipe.result]);
    setInHand(recipe.result);
    sfx('success');
    coachSay(recipe.message);
    return true;
  }, [recipes, coachSay]);

  const unlockTool = useCallback((t: Tool) => { setTools((list) => (list.includes(t) ? list : [...list, t])); setTool(t); sfx('pickup'); }, []);

  const toggleLights = useCallback(() => { setLightsOn((on) => !on); sfx('switch'); }, []);

  return useMemo(() => ({
    door, doorNumber, items, selectedId, examineId, setExamineId, solved, opened, ownLock, openDoor, attempts, hintsShown, hintSecondsRemaining, revealHint, message,
    showComplete, setShowComplete, inventory, inHand, tools, tool, setTool, lightsOn, setLightsOn, toggleLights, journal, note,
    coach, coachSay, result, exiting, setExiting, locked,
    select, setSelectRoute, close, solve, fail, say, addItem, removeItem, hold, combine, unlockTool,
  }), [door, doorNumber, items, selectedId, examineId, solved, opened, ownLock, openDoor, attempts, hintsShown, hintSecondsRemaining, revealHint, message, showComplete, inventory, inHand, tools, tool, lightsOn, toggleLights, journal, note, coach, coachSay, result, exiting, locked, select, setSelectRoute, close, solve, fail, say, addItem, removeItem, hold, combine, unlockTool]);
}

export type Game = ReturnType<typeof useGame>;

export const GameContext = createContext<Game | null>(null);

export function useGameContext() {
  return useContext(GameContext);
}

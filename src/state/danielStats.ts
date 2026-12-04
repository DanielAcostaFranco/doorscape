'use client';

import { useMemo, useSyncExternalStore } from 'react';

/** Per-door results for the Sports & Games theme: stars, best time, hints, and achievements. */
export interface DoorResult { stars: number; bestSeconds: number; hints: number; attempts: number; medal: 'gold' | 'silver' | 'bronze' }

const KEY = 'doorscape-daniel-stats';
const EVENT = 'doorscape-daniel-stats-change';

type Stats = Record<string, DoorResult>;

function read(): string | null {
  try { return window.localStorage.getItem(KEY); } catch { return null; }
}

function parse(raw: string | null): Stats {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as Record<string, Partial<DoorResult>>;
    const clean: Stats = {};
    Object.entries(data).forEach(([id, r]) => {
      if (typeof r?.stars === 'number' && typeof r.bestSeconds === 'number') {
        clean[id] = {
          stars: Math.max(0, Math.min(3, Math.round(r.stars))),
          bestSeconds: r.bestSeconds,
          hints: typeof r.hints === 'number' ? r.hints : 0,
          attempts: typeof r.attempts === 'number' ? r.attempts : 1,
          medal: r.medal === 'gold' || r.medal === 'silver' ? r.medal : 'bronze',
        };
      }
    });
    return clean;
  } catch {
    return {};
  }
}

export function recordResult(doorId: string, result: DoorResult) {
  const stats = parse(read());
  const prev = stats[doorId];
  stats[doorId] = prev
    ? {
        stars: Math.max(prev.stars, result.stars),
        bestSeconds: Math.min(prev.bestSeconds, result.bestSeconds),
        hints: Math.min(prev.hints, result.hints),
        attempts: Math.min(prev.attempts, result.attempts),
        medal: rank(result.medal) > rank(prev.medal) ? result.medal : prev.medal,
      }
    : result;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(stats));
    window.dispatchEvent(new Event(EVENT));
  } catch { /* storage unavailable */ }
}

function rank(medal: DoorResult['medal']) {
  return medal === 'gold' ? 3 : medal === 'silver' ? 2 : 1;
}

export function starsFor(hints: number, attempts: number) {
  if (hints === 0 && attempts <= 1) return 3;
  if (hints <= 1 && attempts <= 3) return 2;
  return 1;
}

export function medalFor(seconds: number, par: [gold: number, silver: number]): DoorResult['medal'] {
  if (seconds <= par[0]) return 'gold';
  if (seconds <= par[1]) return 'silver';
  return 'bronze';
}

const subscribe = (fn: () => void) => {
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', fn); };
};

export function useDanielStats() {
  const raw = useSyncExternalStore(subscribe, read, () => null);
  return useMemo(() => parse(raw), [raw]);
}

export interface Achievement { id: string; title: string; description: string; earned: (stats: Stats) => boolean }

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Kick-off', description: 'Clear your first door.', earned: (s) => Object.keys(s).length >= 1 },
  { id: 'five', title: 'Warmed up', description: 'Clear 5 doors.', earned: (s) => Object.keys(s).length >= 5 },
  { id: 'ten', title: 'Halftime', description: 'Clear 10 doors.', earned: (s) => Object.keys(s).length >= 10 },
  { id: 'all', title: 'Champion', description: 'Clear all 20 doors.', earned: (s) => Object.keys(s).length >= 20 },
  { id: 'clean', title: 'Clean sheet', description: 'Clear a door with no hints and no mistakes.', earned: (s) => Object.values(s).some((r) => r.stars === 3) },
  { id: 'gold', title: 'Gold medal', description: 'Beat a door’s gold time.', earned: (s) => Object.values(s).some((r) => r.medal === 'gold') },
  { id: 'golden-five', title: 'Podium regular', description: 'Earn 5 gold medals.', earned: (s) => Object.values(s).filter((r) => r.medal === 'gold').length >= 5 },
  { id: 'perfect', title: 'Perfect season', description: '3 stars on all 20 doors.', earned: (s) => Object.keys(s).length >= 20 && Object.values(s).every((r) => r.stars === 3) },
  { id: 'arena', title: 'The Grand Arena', description: 'Beat the final door.', earned: (s) => Boolean(s['daniel-20']) },
];

/** IDs of achievements already earned, read straight from storage. */
export function earnedAchievementIds() {
  if (typeof window === 'undefined') return [];
  const stats = parse(read());
  return ACHIEVEMENTS.filter((a) => a.earned(stats)).map((a) => a.id);
}

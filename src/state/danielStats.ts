'use client';

import { loadProgress, type DoorResult, type DoorResults } from './progressStore';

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

export interface Achievement { id: string; title: string; description: string; earned: (stats: DoorResults) => boolean }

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
  const { results: stats } = loadProgress();
  return ACHIEVEMENTS.filter((a) => a.earned(stats)).map((a) => a.id);
}

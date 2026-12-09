'use client';

import Link from 'next/link';
import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import { ACHIEVEMENTS } from '@/state/danielStats';
import { progressDoorId } from '@/state/progressStore';
import { useProgress } from '@/state/useProgress';
import { LOCKS_ENABLED } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { finalDoor } from '@/doors/team/door-21/house-data';

type DoorState = 'completed' | 'unlocked' | 'locked' | 'soon';

const MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;

function time(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function DoorList({ doors }: { doors: DanielDoor[] }) {
  const { completedDoorIds: completed, results: stats } = useProgress();

  function stateOf(door: DanielDoor): DoorState {
    if (completed.includes(progressDoorId(door.id))) return 'completed';
    if (door.prerequisiteDoorId && !completed.includes(progressDoorId(door.prerequisiteDoorId))) return 'locked';
    return door.playable ? 'unlocked' : 'soon';
  }

  const labels: Record<DoorState, string> = { completed: 'Completed', unlocked: 'Open', locked: 'Locked', soon: 'Coming soon' };
  const totalStars = Object.values(stats).reduce((sum, r) => sum + r.stars, 0);

  function card(door: DanielDoor, kindLabel?: string) {
    const state = stateOf(door);
    const result = stats[progressDoorId(door.id)];
    const content = (
      <>
        <span className="door-number">{String(door.number).padStart(2, '0')}</span>
        <strong>{door.name}</strong>
        <span className="muted">{kindLabel ?? `${door.kind === 'sports' ? 'Sports' : door.kind === 'mystery' ? 'Mystery' : 'Games'} · `}{'★'.repeat(door.difficulty)}</span>
        {result && <span className="door-result">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)} {MEDAL[result.medal]} {time(result.bestSeconds)}</span>}
        <span className={`door-state door-${state}`}>{labels[state]}{state === 'locked' && !LOCKS_ENABLED ? ' (dev: open)' : ''}</span>
      </>
    );
    const canEnter = door.playable && (state !== 'locked' || !LOCKS_ENABLED);
    return canEnter ? <Link className="door-card" href={`/doors/${door.id}`}>{content}</Link> : <div className="door-card" aria-disabled="true">{content}</div>;
  }

  return (
    <>
      <p className="muted">⭐ {totalStars} / {(doors.length + 1) * 3} stars · 🥇 {Object.values(stats).filter((r) => r.medal === 'gold').length} gold medals</p>
      <ol className="door-grid">
        {doors.map((door) => <li key={door.id}>{card(door)}</li>)}
      </ol>
      <h2>The final door</h2>
      <ol className="door-grid">
        <li>{card(finalDoor, 'Every room · ')}</li>
      </ol>
      <h2>Achievements</h2>
      <ul className="achievements">
        {ACHIEVEMENTS.map((a) => {
          const earned = a.earned(stats);
          return <li key={a.id} className={earned ? 'earned' : undefined}><strong>{earned ? '🏆' : '🔒'} {a.title}</strong><span className="muted">{a.description}</span></li>;
        })}
      </ul>
    </>
  );
}

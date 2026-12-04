'use client';

import Link from 'next/link';
import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import { ACHIEVEMENTS, useDanielStats } from '@/state/danielStats';
import { useCompletedDoorIds } from '@/state/useProgress';
import { LOCKS_ENABLED } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { finalDoor } from '@/content/themes/daniel-theme/rooms/door-101/house';

type DoorState = 'completed' | 'unlocked' | 'locked' | 'soon';

const MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;

function time(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function DoorList({ doors }: { doors: DanielDoor[] }) {
  const completed = useCompletedDoorIds();
  const stats = useDanielStats();

  function stateOf(door: DanielDoor): DoorState {
    if (completed.includes(door.id)) return 'completed';
    if (door.prerequisiteDoorId && !completed.includes(door.prerequisiteDoorId)) return 'locked';
    return door.playable ? 'unlocked' : 'soon';
  }

  const labels: Record<DoorState, string> = { completed: 'Completed', unlocked: 'Open', locked: 'Locked', soon: 'Coming soon' };
  const totalStars = Object.values(stats).reduce((sum, r) => sum + r.stars, 0);

  return (
    <>
      <p className="muted">⭐ {totalStars} / {doors.length * 3} stars · 🥇 {Object.values(stats).filter((r) => r.medal === 'gold').length} gold medals</p>
      <ol className="door-grid">
        {doors.map((door) => {
          const state = stateOf(door);
          const result = stats[door.id];
          const content = (
            <>
              <span className="door-number">{String(door.number).padStart(2, '0')}</span>
              <strong>{door.name}</strong>
              <span className="muted">{door.kind === 'sports' ? 'Sports' : 'Games'} · {'★'.repeat(door.difficulty)}</span>
              {result && <span className="door-result">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)} {MEDAL[result.medal]} {time(result.bestSeconds)}</span>}
              <span className={`door-state door-${state}`}>{labels[state]}{state === 'locked' && !LOCKS_ENABLED ? ' (dev: open)' : ''}</span>
            </>
          );
          const canEnter = door.playable && (state !== 'locked' || !LOCKS_ENABLED);
          return (
            <li key={door.id}>
              {canEnter ? <Link className="door-card" href={`/doors/${door.id}`}>{content}</Link> : <div className="door-card" aria-disabled="true">{content}</div>}
            </li>
          );
        })}
      </ol>
      <h2>The final door</h2>
      <ol className="door-grid">
        <li>
          <Link className="door-card" href={`/doors/${finalDoor.id}`}>
            <span className="door-number">101</span>
            <strong>{finalDoor.name}</strong>
            <span className="muted">Every theme · {'★'.repeat(5)}</span>
            {stats[finalDoor.id] && <span className="door-result">{'⭐'.repeat(stats[finalDoor.id].stars)}{'☆'.repeat(3 - stats[finalDoor.id].stars)} {MEDAL[stats[finalDoor.id].medal]} {time(stats[finalDoor.id].bestSeconds)}</span>}
            <span className={`door-state door-${completed.includes(finalDoor.id) ? 'completed' : 'unlocked'}`}>{completed.includes(finalDoor.id) ? 'Completed' : 'Open'}</span>
          </Link>
        </li>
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

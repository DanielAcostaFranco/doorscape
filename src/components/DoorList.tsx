'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { doorHref, type DanielDoor } from '@/content/themes/daniel-theme/doors';
import { ACHIEVEMENTS } from '@/state/danielStats';
import { progressDoorId } from '@/state/progressStore';
import { useProgress } from '@/state/useProgress';
import { LOCKS_ENABLED } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { finalDoor } from '@/doors/team/door-21/fair-data';

type DoorState = 'completed' | 'current' | 'unlocked' | 'locked' | 'soon';

const MEDAL = { gold: '🥇', silver: '🥈', bronze: '🥉' } as const;
const labels: Record<DoorState, string> = { completed: 'Cleared', current: 'Next door', unlocked: 'Open', locked: 'Locked', soon: 'Coming soon' };
const ZONES = ['', 'Rookie', 'Amateur', 'Pro', 'All-Star', 'Legend'];
/** Horizontal positions (percent) the trail winds through. */
const WIND = [50, 76, 82, 64, 36, 18, 24];
const ROW = 132;
const BANNER = 128;
const TOP = 40;

function time(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface Stop { door: DanielDoor; x: number; y: number; final: boolean }

/** The levels as a winding trail: zones by difficulty, your next door glowing, the Midnight Fair at the end. */
export function DoorList({ doors }: { doors: DanielDoor[] }) {
  const { completedDoorIds: completed, results: stats } = useProgress();
  const currentRef = useRef<HTMLAnchorElement>(null);

  const all = [...doors, finalDoor];
  const currentId = all.find((door) => !completed.includes(door.id) && door.playable)?.id;

  function stateOf(door: DanielDoor): DoorState {
    if (completed.includes(progressDoorId(door.id))) return 'completed';
    if (door.id === currentId) return 'current';
    if (door.prerequisiteDoorId && !completed.includes(progressDoorId(door.prerequisiteDoorId))) return 'locked';
    return door.playable ? 'unlocked' : 'soon';
  }

  // Lay out the stops top to bottom, with a zone banner whenever the difficulty steps up.
  const stops: Stop[] = [];
  const banners: { y: number; zone: number }[] = [];
  let y = TOP;
  let zone = 0;
  all.forEach((door, i) => {
    const final = door.id === finalDoor.id;
    if (!final && door.difficulty !== zone) {
      zone = door.difficulty;
      banners.push({ y, zone });
      y += BANNER;
    }
    if (final) { banners.push({ y, zone: 6 }); y += BANNER + 30; }
    stops.push({ door, x: final ? 50 : WIND[i % WIND.length], y, final });
    y += final ? ROW + 60 : ROW;
  });
  const height = y;

  const trail = (list: Stop[]) => list.reduce((d, s, i) => {
    if (i === 0) return `M ${s.x} ${s.y}`;
    const p = list[i - 1];
    const mid = (s.y - p.y) / 2;
    return `${d} C ${p.x} ${p.y + mid}, ${s.x} ${s.y - mid}, ${s.x} ${s.y}`;
  }, '');
  const currentIndex = currentId ? stops.findIndex((s) => s.door.id === currentId) : stops.length - 1;
  const walked = stops.slice(0, Math.max(1, currentIndex + 1));

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [currentId]);

  const totalStars = Object.values(stats).reduce((sum, r) => sum + r.stars, 0);
  const golds = Object.values(stats).filter((result) => result.medal === 'gold').length;

  function card(door: DanielDoor, kindLabel?: string) {
    const state = stateOf(door);
    const result = stats[door.id];
    const content = (
      <>
        <span className="door-number">{String(door.number).padStart(2, '0')}</span>
        <strong>{door.name}</strong>
        <span className="muted">{kindLabel ?? `${door.kind === 'sports' ? 'Sports' : 'Games'} · `}{'★'.repeat(door.difficulty)}</span>
        {result && <span className="door-result">{'⭐'.repeat(result.stars)}{'☆'.repeat(3 - result.stars)} {MEDAL[result.medal]} {time(result.bestSeconds)}</span>}
        <span className={`door-state door-${state}`}>{labels[state]}{state === 'locked' && !LOCKS_ENABLED ? ' (dev: open)' : ''}</span>
      </>
    );
    const canEnter = door.playable && (state !== 'locked' || !LOCKS_ENABLED);
    return canEnter ? <Link className="door-card" href={doorHref(door.id)}>{content}</Link> : <div className="door-card" aria-disabled="true">{content}</div>;
  }

  return (
    <>
      <div className="trail-scoreboard" aria-label="Your progress">
        <span><b>{completed.length}</b>/{all.length} doors</span>
        <span><b>⭐ {totalStars}</b>/{all.length * 3}</span>
        <span><b>🥇 {golds}</b> gold</span>
      </div>

      <div className="trail" style={{ height }}>
        <svg className="trail-line" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <path d={trail(stops)} className="trail-ahead" vectorEffect="non-scaling-stroke" />
          <path d={trail(walked)} className="trail-walked" vectorEffect="non-scaling-stroke" />
        </svg>

        {banners.map((b) => (
          <div key={b.zone} className={`trail-banner trail-zone-${b.zone}`} style={{ top: b.y }}>
            {b.zone === 6 ? <><small>The final door</small><strong>Midnight Fair</strong></> : <><small>Zone {b.zone}</small><strong>{ZONES[b.zone]}</strong><span>{'★'.repeat(b.zone)}</span></>}
          </div>
        ))}

        <ol className="trail-stops">
          {stops.map(({ door, x, y: top, final }) => {
            const state = stateOf(door);
            const result = stats[door.id];
            const side = x > 55 ? 'left' : 'right';
            const canEnter = door.playable && (state !== 'locked' || !LOCKS_ENABLED);
            const number = String(door.number).padStart(2, '0');
            const node = (
              <>
                <span className="trail-node" aria-hidden="true">
                  {final ? '🎡' : state === 'locked' ? '🔒' : number}
                  {state === 'completed' && <i className="trail-check">✓</i>}
                </span>
                {state === 'current' && <span className="trail-flag" aria-hidden="true">{completed.length ? 'NEXT' : 'START'}</span>}
                <span className={`trail-label trail-label-${side}`}>
                  <small>Door {number} · {final ? 'Every room' : door.kind === 'sports' ? 'Sports' : 'Games'}</small>
                  <strong>{door.name}</strong>
                  {result
                    ? <span className="trail-result">{'★'.repeat(result.stars)}<span className="trail-dim">{'★'.repeat(3 - result.stars)}</span> {MEDAL[result.medal]} {time(result.bestSeconds)}</span>
                    : <span className="trail-result trail-dim">{state === 'locked' ? (LOCKS_ENABLED ? 'Locked' : 'Locked (dev: open)') : state === 'soon' ? 'Coming soon' : '★★★'}</span>}
                </span>
              </>
            );
            const className = `trail-stop trail-${state}${final ? ' trail-final' : ''}`;
            const style = { left: `${x}%`, top };
            return (
              <li key={door.id} className={className} style={style}>
                {canEnter
                  ? <Link ref={state === 'current' ? currentRef : undefined} href={doorHref(door.id)} aria-label={`Door ${number}: ${door.name}${state === 'completed' ? ', completed' : ''}`}>{node}</Link>
                  : <div aria-disabled="true" aria-label={`Door ${number}: ${door.name}, locked`}>{node}</div>}
              </li>
            );
          })}
        </ol>
      </div>

      <h2 className="trail-heading">Achievements</h2>
      <ul className="achievements">
        {ACHIEVEMENTS.map((a) => {
          const earned = a.earned(stats);
          return <li key={a.id} className={earned ? 'earned' : undefined}><strong>{earned ? '🏆' : '🔒'} {a.title}</strong><span className="muted">{a.description}</span></li>;
        })}
      </ul>
    </>
  );
}

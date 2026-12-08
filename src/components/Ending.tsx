'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { finalDoor } from '@/doors/team/door-21/fair-data';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { ACHIEVEMENTS, useDanielStats } from '@/state/danielStats';
import { useCompletedDoorIds } from '@/state/useProgress';
import styles from './Ending.module.css';

const ALL_DOORS = [...danielDoors, finalDoor];

/** Who built which door (see src/doors/registry.ts). */
const CREDITS: { name: string; doors: number[] }[] = [
  { name: 'Daniel', doors: [1, 10, 11, 20] },
  { name: 'Jenna', doors: [2, 9, 12, 19] },
  { name: 'Brynlee', doors: [3, 8, 13, 18] },
  { name: 'Andrew', doors: [4, 7, 14, 17] },
  { name: 'Boston', doors: [5, 6, 15, 16] },
];

/** The finale plays in acts: the last door opens, the celebration, the season recap, then the credits. */
type Act = 'door' | 'party' | 'recap' | 'credits';
const ORDER: Act[] = ['door', 'party', 'recap', 'credits'];
const ACT_AT: [Act, number][] = [['party', 3000], ['recap', 7200], ['credits', 15500]];

function rankFor(stars: number, max: number) {
  const r = max ? stars / max : 0;
  if (r >= 0.95) return { title: 'Hall of Famer', note: 'A perfect season. They will hang your jersey from the rafters.' };
  if (r >= 0.8) return { title: 'League MVP', note: 'The best player on the court, every single night.' };
  if (r >= 0.6) return { title: 'All-Star', note: 'Clutch when it counted. The crowd knows your name.' };
  return { title: 'Rookie of the Year', note: 'You fought for every door. Next season is yours.' };
}

function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(s).padStart(2, '0')}`;
}

const noSubscribe = () => () => {};
/** `/ending?preview` shows the finale even if the season is not finished (for testing). */
const readPreview = () => new URLSearchParams(window.location.search).has('preview');

/** A number that counts up from zero once it appears. */
function CountUp({ value, format = String, delay = 0 }: { value: number; format?: (n: number) => string; delay?: number }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay;
    const step = (now: number) => {
      const t = Math.min(Math.max((now - start) / 1300, 0), 1);
      setShown(Math.round(value * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, delay]);
  return <>{format(shown)}</>;
}

/** Fireworks and falling confetti on a full-screen canvas. */
function Fireworks({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx || !active) return;
    const colors = ['#ffd34d', '#f08a3c', '#3ad27a', '#4aa3ff', '#e04fd0', '#ffffff', '#ff5a5a'];
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string; size: number; confetti?: boolean; spin?: number };
    let sparks: Spark[] = [];
    let raf = 0;
    let last = performance.now();
    let nextBurst = 0;
    const resize = () => { el.width = el.clientWidth * devicePixelRatio; el.height = el.clientHeight * devicePixelRatio; };
    resize();
    window.addEventListener('resize', resize);

    const burst = (x: number, y: number) => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const n = 70 + Math.floor(Math.random() * 40);
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        const speed = (0.25 + Math.random() * 0.25) * el.height;
        sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1 + Math.random() * 0.6, color: Math.random() < 0.2 ? '#ffffff' : color, size: 2 * devicePixelRatio });
      }
      sfx('pop', 0.6 + Math.random() * 0.6);
    };
    // A first shower of confetti.
    for (let i = 0; i < 180; i += 1) {
      sparks.push({ x: Math.random() * el.width, y: -Math.random() * el.height * 0.6, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 120, life: 6, color: colors[i % colors.length], size: (4 + Math.random() * 4) * devicePixelRatio, confetti: true, spin: Math.random() * 6 });
    }

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (now > nextBurst) {
        burst(el.width * (0.15 + Math.random() * 0.7), el.height * (0.12 + Math.random() * 0.35));
        nextBurst = now + 500 + Math.random() * 900;
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.globalCompositeOperation = 'lighter';
      sparks = sparks.filter((p) => p.life > 0 && p.y < el.height + 40);
      for (const p of sparks) {
        p.life -= dt * (p.confetti ? 0.25 : 0.9);
        if (p.confetti) {
          p.vx += Math.sin(now / 300 + p.y) * 4;
          p.spin = (p.spin ?? 0) + dt * 6;
        } else {
          p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.35 * el.height * dt;
        }
        p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.fillStyle = p.color;
        if (p.confetti) {
          ctx.globalCompositeOperation = 'source-over';
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin ?? 0);
          ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 2 * Math.abs(Math.cos(p.spin ?? 0)) + 1);
          ctx.restore();
          ctx.globalCompositeOperation = 'lighter';
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [active]);
  return <canvas ref={canvas} className={styles.fireworks} aria-hidden="true" />;
}

export function Ending() {
  const stats = useDanielStats();
  const completed = useCompletedDoorIds();
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const preview = useSyncExternalStore(noSubscribe, readPreview, () => false);
  const [act, setAct] = useState<Act>('door');
  const started = useRef(false);

  const done = ALL_DOORS.filter((d) => completed.includes(d.id) || stats[d.id]);
  const finished = done.length === ALL_DOORS.length || preview;

  useEffect(() => {
    if (!hydrated || !finished || started.current) return;
    started.current = true;
    sfx('unlock');
    const timers = [
      window.setTimeout(() => sfx('door'), 1500),
      window.setTimeout(() => { sfx('success'); sfx('cheer'); }, 2900),
      window.setTimeout(() => sfx('whistle'), 7100),
      // Never step backwards: Skip may already have moved past this act.
      ...ACT_AT.map(([next, at]) => window.setTimeout(() => setAct((a) => (ORDER.indexOf(a) >= ORDER.indexOf(next) ? a : next)), at)),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [hydrated, finished]);

  if (!hydrated) return <main className={styles.stage} />;

  if (!finished) {
    const left = ALL_DOORS.length - done.length;
    const nextDoor = ALL_DOORS.find((d) => !done.includes(d));
    return (
      <main className={`${styles.stage} ${styles.locked}`}>
        <p className={styles.eyebrow}>The season isn&apos;t over</p>
        <h1 className={styles.lockedTitle}>{left} door{left === 1 ? '' : 's'} to go</h1>
        <p className={styles.note}>The finale opens when every door in the league is cleared.</p>
        <div className={styles.actions}>
          {nextDoor && <Link className={styles.primary} href={`/doors/${nextDoor.id}`}>Play Door {String(nextDoor.number).padStart(2, '0')}</Link>}
          <Link className={styles.secondary} href="/">Back to the menu</Link>
        </div>
      </main>
    );
  }

  const rows = ALL_DOORS.map((d) => stats[d.id]).filter(Boolean);
  const stars = rows.reduce((n, r) => n + r.stars, 0);
  const maxStars = ALL_DOORS.length * 3;
  const seconds = rows.reduce((n, r) => n + r.bestSeconds, 0);
  const golds = rows.filter((r) => r.medal === 'gold').length;
  const hints = rows.reduce((n, r) => n + r.hints, 0);
  const trophies = ACHIEVEMENTS.filter((a) => a.earned(stats)).length;
  const rank = rankFor(stars, maxStars);
  const reached = (a: Act) => ORDER.indexOf(act) >= ORDER.indexOf(a);

  return (
    <main className={`${styles.stage} ${styles[`act_${act}`]}`}>
      {/* Act 1: the last door swings open and the light pours out. */}
      <section className={styles.doorScene} aria-hidden={act !== 'door'}>
        <p className={styles.doorCaption}>Door 21 · {finalDoor.name}</p>
        <div className={styles.doorway}>
          <div className={styles.light} />
          <div className={`${styles.leaf} ${styles.leafLeft}`}><span /></div>
          <div className={`${styles.leaf} ${styles.leafRight}`}><span /></div>
        </div>
      </section>
      <div className={styles.flash} aria-hidden="true" />

      <Fireworks active={reached('party')} />

      {/* Act 2: the champion moment. */}
      {reached('party') && (
        <section className={styles.party}>
          <div className={styles.trophy} aria-hidden="true">🏆</div>
          <p className={styles.eyebrow}>All {ALL_DOORS.length} doors cleared</p>
          <h1 className={styles.title}><span>You escaped</span><strong>DoorScape</strong></h1>
          <p className={styles.rank}><span>Season rank</span>{rank.title}</p>
        </section>
      )}

      {/* Act 3: the season recap. */}
      {reached('recap') && (
        <section className={styles.recap} aria-label="Season recap">
          <p className={styles.note}>{rank.note}</p>
          <div className={styles.cards}>
            <div className={styles.card} style={{ animationDelay: '0ms' }}><b><CountUp value={done.length} /></b><span>Doors cleared</span></div>
            <div className={styles.card} style={{ animationDelay: '120ms' }}><b><CountUp value={stars} delay={120} />/{maxStars}</b><span>Stars ★</span></div>
            <div className={styles.card} style={{ animationDelay: '240ms' }}><b><CountUp value={seconds} format={clock} delay={240} /></b><span>Best times, added up</span></div>
            <div className={styles.card} style={{ animationDelay: '360ms' }}><b><CountUp value={golds} delay={360} /></b><span>Gold medals 🥇</span></div>
            <div className={styles.card} style={{ animationDelay: '480ms' }}><b><CountUp value={hints} delay={480} /></b><span>Hints used</span></div>
            <div className={styles.card} style={{ animationDelay: '600ms' }}><b><CountUp value={trophies} delay={600} />/{ACHIEVEMENTS.length}</b><span>Achievements 🏆</span></div>
          </div>
          <ol className={styles.road} aria-label="Every door">
            {ALL_DOORS.map((d, i) => {
              const r = stats[d.id];
              return (
                <li key={d.id} className={`${styles.stop} ${r?.medal ? styles[r.medal] : ''} ${d.number === 21 ? styles.finalStop : ''}`} style={{ animationDelay: `${900 + i * 90}ms` }} title={`Door ${d.number}: ${d.name}`}>
                  {d.number === 21 ? '🎡' : d.number}
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Act 4: credits and the way out. */}
      {reached('credits') && (
        <section className={styles.credits}>
          <div className={styles.roll}>
            <p className={styles.eyebrow}>A DoorScape League production</p>
            <h2>The team</h2>
            {CREDITS.map((c) => (
              <p key={c.name} className={styles.creditLine}><strong>{c.name}</strong><span>Doors {c.doors.map((n) => String(n).padStart(2, '0')).join(' · ')}</span></p>
            ))}
            <p className={styles.creditLine}><strong>Everyone</strong><span>Door 21 · {finalDoor.name}</span></p>
            <h2>Thanks for playing</h2>
          </div>
          <div className={styles.actions}>
            <Link className={styles.primary} href="/">Back to the menu</Link>
            <Link className={styles.secondary} href="/explore">Replay a door</Link>
            <button type="button" className={styles.secondary} data-no-fade onClick={() => window.location.reload()}>Watch again</button>
          </div>
        </section>
      )}

      {act !== 'credits' && (
        <button type="button" className={styles.skip} onClick={() => setAct(act === 'door' || act === 'party' ? 'recap' : 'credits')}>Skip ›</button>
      )}
    </main>
  );
}

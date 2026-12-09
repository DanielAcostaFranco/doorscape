'use client';

import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';

/** Menu balls you can grab and throw, or click to kick. They bounce off the floor and the edges of the scene. */

const BALLS = [
  { emoji: '🏀', start: 0.04, bounce: 0.72 },
  { emoji: '⚽', start: 0.95, bounce: 0.62 },
  { emoji: '🎾', start: 0.12, bounce: 0.8 },
];
const FLOOR = 0.86; // fraction of the scene height where balls rest
/** Phones stand the doors lower, so the balls rest nearer the bottom to stay clear of the labels. */
const floorFor = (width: number) => (width <= 720 ? 0.95 : FLOOR);
const GRAVITY = 0.0028; // px per ms²

/** A click without a drag pops the ball up and a little to one side. */
function kick(b: { vx: number; vy: number }) {
  b.vx = (Math.random() - 0.5) * 0.9;
  b.vy = -1.1 - Math.random() * 0.4;
}

interface Body { x: number; y: number; vx: number; vy: number; angle: number; r: number; held: boolean; trail: { x: number; y: number; t: number }[] }

export function ThrowableBalls() {
  const els = useRef<(HTMLSpanElement | null)[]>([]);
  const bodies = useRef<Body[]>([]);
  const frame = useRef(0);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const scene = els.current[0]?.parentElement;
    if (!scene) return;
    const size = () => ({ w: scene.clientWidth, h: scene.clientHeight });
    const { w, h } = size();
    bodies.current = BALLS.map((ball, i) => {
      const r = (els.current[i]?.offsetWidth ?? 40) / 2;
      return { x: Math.min(w - r, Math.max(r, ball.start * w)), y: floorFor(w) * h - r, vx: 0, vy: 0, angle: 0, r, held: false, trail: [] };
    });

    const draw = () => bodies.current.forEach((b, i) => {
      const el = els.current[i];
      if (el) el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${b.angle}rad)`;
    });

    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - last);
      last = now;
      const { w: width, h: height } = size();
      let moving = false;
      bodies.current.forEach((b, i) => {
        if (b.held) { moving = true; return; }
        const floor = floorFor(width) * height - b.r;
        b.vy += GRAVITY * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        const bounce = BALLS[i].bounce;
        if (b.y > floor) {
          if (b.vy > 0.25) sfx('bounce', 0.8 + Math.random() * 0.4);
          b.y = floor;
          b.vy = -b.vy * bounce;
          b.vx *= 0.9;
          if (Math.abs(b.vy) < 0.05) b.vy = 0;
        }
        if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * bounce; }
        if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * bounce; sfx('thud', 1.4); }
        if (b.x > width - b.r) { b.x = width - b.r; b.vx = -Math.abs(b.vx) * bounce; sfx('thud', 1.4); }
        if (b.y >= floor - 0.5) b.vx *= Math.pow(0.996, dt);
        b.angle += (b.vx * dt) / b.r;
        if (Math.abs(b.vx) > 0.005 || Math.abs(b.vy) > 0.005 || b.y < floor - 0.5) moving = true;
        else b.vx = 0;
      });
      draw();
      frame.current = moving ? requestAnimationFrame(step) : 0;
    };

    wake.current = () => {
      if (frame.current) return;
      last = performance.now();
      frame.current = requestAnimationFrame(step);
    };

    draw();
    const onResize = () => {
      const { w: width, h: height } = size();
      bodies.current.forEach((b) => { b.x = Math.min(width - b.r, b.x); b.y = Math.min(floorFor(width) * height - b.r, b.y); });
      wake.current();
    };
    window.addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(frame.current); frame.current = 0; window.removeEventListener('resize', onResize); };
  }, []);

  function local(event: ReactPointerEvent) {
    const box = (event.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function grab(i: number, event: ReactPointerEvent<HTMLSpanElement>) {
    const b = bodies.current[i];
    if (!b) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const p = local(event);
    b.held = true;
    b.vx = 0;
    b.vy = 0;
    b.trail = [{ ...p, t: event.timeStamp }];
    sfx('pickup');
    wake.current();
  }

  function drag(i: number, event: ReactPointerEvent<HTMLSpanElement>) {
    const b = bodies.current[i];
    if (!b?.held) return;
    const p = local(event);
    b.x = p.x;
    b.y = p.y;
    b.trail.push({ ...p, t: event.timeStamp });
    if (b.trail.length > 6) b.trail.shift();
  }

  function release(i: number, event: ReactPointerEvent<HTMLSpanElement>) {
    const b = bodies.current[i];
    if (!b?.held) return;
    b.held = false;
    const first = b.trail[0];
    const end = b.trail[b.trail.length - 1];
    const dt = Math.max(16, end.t - first.t);
    const dist = Math.hypot(end.x - first.x, end.y - first.y);
    if (b.trail.length < 3 || dist < 6) {
      // A click: kick it up.
      kick(b);
      sfx('whoosh');
    } else {
      const max = 3.2;
      b.vx = Math.max(-max, Math.min(max, (end.x - first.x) / dt));
      b.vy = Math.max(-max, Math.min(max, (end.y - first.y) / dt));
      sfx('swish');
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    wake.current();
  }

  return (
    <>
      {BALLS.map((ball, i) => (
        <span
          key={ball.emoji}
          ref={(el) => { els.current[i] = el; }}
          className="sports-ball throwable-ball"
          role="button"
          aria-label={`Throw the ${ball.emoji} ball`}
          tabIndex={-1}
          onPointerDown={(e) => grab(i, e)}
          onPointerMove={(e) => drag(i, e)}
          onPointerUp={(e) => release(i, e)}
          onPointerCancel={(e) => release(i, e)}
        >
          {ball.emoji}
        </span>
      ))}
    </>
  );
}

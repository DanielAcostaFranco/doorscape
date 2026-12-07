'use client';

import { useEffect, useRef, useState } from 'react';
import { sfx } from './engine/audio';
import ui from './ui.module.css';

/* Small 2D canvas games shown inside an object's card. They take pointer input directly. */

const W = 320;
const H = 420;

/** Air hockey against a simple AI. First to `target` wins. */
export function AirHockey({ target = 3, onWin }: { target?: number; onWin: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const done = useRef(false);
  const win = useRef(onWin);
  useEffect(() => { win.current = onWin; });

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const puck = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
    const me = { x: W / 2, y: H - 60, px: W / 2, py: H - 60 };
    const ai = { x: W / 2, y: 60 };
    const goal = 110;
    let s: [number, number] = [0, 0];
    let raf = 0;
    let last = performance.now();
    const reset = (towardsMe: boolean) => { puck.x = W / 2; puck.y = H / 2; puck.vx = (Math.random() - 0.5) * 120; puck.vy = towardsMe ? 160 : -160; };
    reset(true);

    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      me.x = Math.max(24, Math.min(W - 24, ((e.clientX - r.left) / r.width) * W));
      me.y = Math.max(H / 2 + 24, Math.min(H - 24, ((e.clientY - r.top) / r.height) * H));
    };
    el.addEventListener('pointermove', move);

    const hit = (p: { x: number; y: number }, vx: number, vy: number) => {
      const dx = puck.x - p.x; const dy = puck.y - p.y; const d = Math.hypot(dx, dy);
      if (d < 36 && d > 0) {
        const nx = dx / d; const ny = dy / d;
        const speed = Math.max(260, Math.hypot(puck.vx, puck.vy) * 0.9 + Math.hypot(vx, vy) * 0.6);
        puck.vx = nx * speed; puck.vy = ny * speed;
        puck.x = p.x + nx * 37; puck.y = p.y + ny * 37;
        sfx('plastic', 1.2);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.03);
      last = now;
      const mvx = (me.x - me.px) / dt; const mvy = (me.y - me.py) / dt;
      me.px = me.x; me.py = me.y;
      const aiTarget = puck.y < H / 2 ? puck.x : W / 2;
      ai.x += Math.max(-170 * dt, Math.min(170 * dt, aiTarget - ai.x));
      ai.y += Math.max(-120 * dt, Math.min(120 * dt, (puck.y < H / 2 ? Math.min(puck.y - 30, 140) : 60) - ai.y));
      ai.y = Math.max(24, ai.y);
      puck.x += puck.vx * dt; puck.y += puck.vy * dt;
      puck.vx *= 0.995; puck.vy *= 0.995;
      if (puck.x < 14 || puck.x > W - 14) { puck.vx *= -1; puck.x = Math.max(14, Math.min(W - 14, puck.x)); sfx('tick'); }
      const inGoal = Math.abs(puck.x - W / 2) < goal / 2;
      if (puck.y < 14) {
        if (inGoal) { s = [s[0] + 1, s[1]]; setScore(s); sfx('ding'); reset(false); }
        else { puck.vy *= -1; puck.y = 14; }
      }
      if (puck.y > H - 14) {
        if (inGoal) { s = [s[0], s[1] + 1]; setScore(s); sfx('buzz'); reset(true); }
        else { puck.vy *= -1; puck.y = H - 14; }
      }
      hit(me, mvx, mvy);
      hit(ai, 0, 120);
      if (!done.current && s[0] >= target) { done.current = true; win.current(); }
      if (s[1] >= target) { s = [0, 0]; setScore(s); }

      ctx.fillStyle = '#e8f4ff'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#c8433b55'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 40, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#1a2533'; ctx.fillRect(W / 2 - goal / 2, 0, goal, 6); ctx.fillRect(W / 2 - goal / 2, H - 6, goal, 6);
      const disc = (x: number, y: number, r: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
      disc(ai.x, ai.y, 22, '#c8433b'); disc(ai.x, ai.y, 10, '#8a1f1f');
      disc(me.x, me.y, 22, '#2d63c8'); disc(me.x, me.y, 10, '#14365c');
      disc(puck.x, puck.y, 13, '#111');
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); };
  }, [target]);

  return (
    <>
      <p className={ui.quiet}>{score[0]} – {score[1]}</p>
      <canvas ref={canvas} width={W} height={H} className={ui.miniCanvas} style={{ maxWidth: 260, cursor: 'none' }} data-capture-keys aria-label="Air hockey table" />
    </>
  );
}

/** Top-down pool: drag back from the cue ball to aim and set power, release to shoot. Sink `targetBall`. */
export function Billiards({ targetBall = 8, onWin, onScratch }: { targetBall?: number; onWin: () => void; onScratch: (msg: string) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const BW = 340;
  const BH = 200;
  const cb = useRef({ onWin, onScratch });
  useEffect(() => { cb.current = { onWin, onScratch }; });
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const R = 7;
    const pocketRadius = 11;
    // Capture overlapping balls before the cushion can bounce them away.
    const pocketCaptureRadius = pocketRadius + R;
    const pockets = [[10, 10], [BW / 2, 6], [BW - 10, 10], [10, BH - 10], [BW / 2, BH - 6], [BW - 10, BH - 10]];
    const balls = [
      { n: 0, x: 80, y: BH / 2, vx: 0, vy: 0, c: '#ffffff', on: true },
      { n: 3, x: 230, y: 70, vx: 0, vy: 0, c: '#c8433b', on: true },
      { n: 8, x: 250, y: 105, vx: 0, vy: 0, c: '#111111', on: true },
      { n: 5, x: 220, y: 140, vx: 0, vy: 0, c: '#d39a1f', on: true },
      { n: 2, x: 275, y: 85, vx: 0, vy: 0, c: '#2d63c8', on: true },
    ];
    let aim: { x: number; y: number } | null = null;
    let raf = 0;
    let moving = false;
    let won = false;
    const pos = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * BW, y: ((e.clientY - r.top) / r.height) * BH }; };
    const down = (e: PointerEvent) => { if (!moving) { aim = pos(e); el.setPointerCapture(e.pointerId); } };
    const mv = (e: PointerEvent) => { if (aim) aim = pos(e); };
    const up = (e: PointerEvent) => {
      if (!aim) return;
      const p = pos(e); const cue = balls[0];
      const dx = cue.x - p.x; const dy = cue.y - p.y; const d = Math.min(Math.hypot(dx, dy), 120);
      if (d > 5) { cue.vx = (dx / Math.hypot(dx, dy)) * d * 4; cue.vy = (dy / Math.hypot(dx, dy)) * d * 4; moving = true; sfx('wood', 1.6); }
      aim = null;
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up);
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.03); last = now;
      for (let step = 0; step < 4; step += 1) {
        const h = dt / 4;
        balls.forEach((b) => {
          if (!b.on) return;
          b.x += b.vx * h; b.y += b.vy * h; b.vx *= 0.996; b.vy *= 0.996;
          if (Math.hypot(b.vx, b.vy) < 4) { b.vx = 0; b.vy = 0; }
          pockets.forEach(([px, py]) => {
            if (b.on && Math.hypot(b.x - px, b.y - py) < pocketCaptureRadius) {
              b.on = false; b.vx = 0; b.vy = 0; sfx('thud', 1.5);
              if (b.n === 0) { cb.current.onScratch('Scratch! The cue ball went in. Balls reset.'); reset(); }
              else if (b.n === targetBall && !won) { won = true; cb.current.onWin(); }
            }
          });
          if (!b.on) return;
          const atPocketMouth = pockets.some(([px, py]) => Math.hypot(b.x - px, b.y - py) < pocketCaptureRadius + R);
          if (!atPocketMouth) {
            if (b.x < 14 + R || b.x > BW - 14 - R) { b.vx *= -0.9; b.x = Math.max(14 + R, Math.min(BW - 14 - R, b.x)); }
            if (b.y < 14 + R || b.y > BH - 14 - R) { b.vy *= -0.9; b.y = Math.max(14 + R, Math.min(BH - 14 - R, b.y)); }
          }
        });
        for (let i = 0; i < balls.length; i += 1) for (let j = i + 1; j < balls.length; j += 1) {
          const a = balls[i]; const b = balls[j];
          if (!a.on || !b.on) continue;
          const dx = b.x - a.x; const dy = b.y - a.y; const d = Math.hypot(dx, dy);
          if (d < R * 2 && d > 0) {
            const nx = dx / d; const ny = dy / d;
            const p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
            if (p > 0) { a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny; sfx('click', 2); }
            const overlap = R * 2 - d; a.x -= nx * overlap / 2; a.y -= ny * overlap / 2; b.x += nx * overlap / 2; b.y += ny * overlap / 2;
          }
        }
      }
      moving = balls.some((b) => b.on && (b.vx || b.vy));
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(0, 0, BW, BH);
      ctx.fillStyle = '#1d6b45'; ctx.fillRect(12, 12, BW - 24, BH - 24);
      ctx.fillStyle = '#000'; pockets.forEach(([px, py]) => { ctx.beginPath(); ctx.arc(px, py, pocketRadius, 0, Math.PI * 2); ctx.fill(); });
      balls.forEach((b) => {
        if (!b.on) return;
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, Math.PI * 2); ctx.fill();
        if (b.n) { ctx.fillStyle = '#fff'; ctx.font = 'bold 7px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(b.n), b.x, b.y + 0.5); }
      });
      if (aim) {
        const cue = balls[0];
        ctx.strokeStyle = '#ffffffaa'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cue.x, cue.y); ctx.lineTo(cue.x + (cue.x - aim.x) * 2, cue.y + (cue.y - aim.y) * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#d9b77a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(aim.x, aim.y); ctx.lineTo(aim.x - (cue.x - aim.x) * 0.8, aim.y - (cue.y - aim.y) * 0.8); ctx.stroke(); ctx.lineWidth = 1;
      }
      raf = requestAnimationFrame(frame);
    };
    function reset() {
      const start = [[80, BH / 2], [230, 70], [250, 105], [220, 140], [275, 85]];
      balls.forEach((b, i) => { b.on = true; b.x = start[i][0]; b.y = start[i][1]; b.vx = 0; b.vy = 0; });
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); };
  }, [targetBall]);
  return (
    <>
      <canvas ref={canvas} width={BW} height={BH} className={ui.miniCanvas} style={{ touchAction: 'none' }} data-capture-keys aria-label="Pool table" />
    </>
  );
}

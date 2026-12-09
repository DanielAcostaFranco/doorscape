'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import ui from './ui.module.css';

/** Combination dials. Calls onSubmit with the digits when the player presses the button. */
export function Dials({ count, onSubmit, max = 9, button = 'Try the code', disabled }: { count: number; onSubmit: (digits: number[]) => void; max?: number; button?: string; disabled?: boolean }) {
  const [digits, setDigits] = useState(() => Array.from({ length: count }, () => 0));
  const [shake, setShake] = useState(0);
  const span = max + 1;

  function set(index: number, value: number) {
    setDigits((current) => current.map((v, i) => (i === index ? ((value % span) + span) % span : v)));
  }

  function onKey(event: KeyboardEvent<HTMLSpanElement>, index: number) {
    if (event.key === 'ArrowUp') { event.preventDefault(); set(index, digits[index] + 1); }
    if (event.key === 'ArrowDown') { event.preventDefault(); set(index, digits[index] - 1); }
    if (/^[0-9]$/.test(event.key) && Number(event.key) <= max) set(index, Number(event.key));
  }

  return (
    <>
      <div className={ui.dials}>
        {digits.map((value, index) => (
          <div key={index} className={ui.dial}>
            <button type="button" onClick={() => set(index, value + 1)} aria-label={`Dial ${index + 1} up`}>▲</button>
            <span key={shake} role="spinbutton" tabIndex={0} aria-label={`Dial ${index + 1}`} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} onKeyDown={(event) => onKey(event, index)} className={shake ? ui.shake : undefined}>{value}</span>
            <button type="button" onClick={() => set(index, value - 1)} aria-label={`Dial ${index + 1} down`}>▼</button>
          </div>
        ))}
      </div>
      <button type="button" className={ui.primary} disabled={disabled} onClick={() => { setShake((n) => n + 1); onSubmit(digits); }}>{button}</button>
    </>
  );
}

export interface OrderItem { id: string; label: string }

/** Reorderable list. The player moves items up and down, then submits the order. */
export function OrderList({ items, onSubmit, onOrderChange, button = 'Confirm order' }: {
  items: OrderItem[]; onSubmit: (ids: string[]) => void; onOrderChange?: (items: OrderItem[]) => void; button?: string;
}) {
  const [localOrder, setLocalOrder] = useState(items);
  const order = onOrderChange ? items : localOrder;

  function move(index: number, step: number) {
    const target = index + step;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    if (onOrderChange) onOrderChange(next);
    else setLocalOrder(next);
  }

  return (
    <>
      <ol className={ui.orderList}>
        {order.map((item, index) => (
          <li key={item.id}>
            <b>{index + 1}</b>
            <span>{item.label}</span>
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label={`Move ${item.label} up`}>▲</button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === order.length - 1} aria-label={`Move ${item.label} down`}>▼</button>
          </li>
        ))}
      </ol>
      <button type="button" className={ui.primary} onClick={() => onSubmit(order.map((item) => item.id))}>{button}</button>
    </>
  );
}

/* ---------- Sound ---------- */

let audio: AudioContext | null = null;

/** Short tone. Silently does nothing where Web Audio is unavailable. */
export function beep(frequency: number, ms = 220) {
  try {
    audio ??= new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.15, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  } catch {
    // No audio available.
  }
}

/* ---------- Simon-style memory sequence ---------- */

export interface SimonPad { label: string; tone: number }

export function useSimon({ pads, length, onWin, onFail }: { pads: SimonPad[]; length: number; onWin: () => void; onFail: () => void }) {
  const [sequence, setSequence] = useState<number[]>([]);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input'>('idle');
  const [lit, setLit] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  function later(fn: () => void, ms: number) {
    timers.current.push(window.setTimeout(fn, ms));
  }

  function flash(index: number, ms: number) {
    setLit(index);
    beep(pads[index].tone, ms);
    later(() => setLit(null), ms);
  }

  function start() {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    const next = Array.from({ length }, () => Math.floor(Math.random() * pads.length));
    setSequence(next);
    setStep(0);
    setPhase('showing');
    next.forEach((pad, k) => later(() => flash(pad, 450), 700 + k * 750));
    later(() => setPhase('input'), 700 + next.length * 750);
  }

  function press(index: number) {
    if (phase !== 'input') return;
    flash(index, 200);
    if (sequence[step] !== index) {
      setPhase('idle');
      onFail();
      return;
    }
    if (step + 1 === sequence.length) {
      setPhase('idle');
      onWin();
    } else {
      setStep(step + 1);
    }
  }

  return { phase, lit, step, start, press, length };
}

export type SimonState = ReturnType<typeof useSimon>;

/** Buttons for a Simon game. Shows the playback and takes the player's input. */
export function SimonPads({ simon, pads }: { simon: SimonState; pads: SimonPad[] }) {
  return (
    <>
      <div className={ui.row}>
        {pads.map((pad, i) => (
          <button key={pad.label} type="button" className={`${ui.tile} ${ui.big}`} aria-pressed={simon.lit === i} disabled={simon.phase !== 'input'} onClick={() => simon.press(i)} aria-label={pad.label}>
            {pad.label.split(' ')[0]}
          </button>
        ))}
      </div>
      <p className={ui.quiet} aria-live="polite">
        {simon.phase === 'idle' && `Press Start to watch a ${simon.length}-step sequence.`}
        {simon.phase === 'showing' && `Watch… ${simon.lit !== null ? pads[simon.lit].label : ''}`}
        {simon.phase === 'input' && `Your turn: step ${simon.step + 1} of ${simon.length}.`}
      </p>
      <button type="button" className={ui.primary} disabled={simon.phase === 'showing'} onClick={simon.start}>{simon.phase === 'input' ? 'Restart' : 'Start'}</button>
    </>
  );
}

/** Dials whose values live in the room (so 3D knobs and these buttons stay in sync). */
export function ControlledDials({ values, onChange, onSubmit, max = 9, button = 'Try the code' }: { values: number[]; onChange: (next: number[]) => void; onSubmit: () => void; max?: number; button?: string }) {
  const span = max + 1;
  const set = (index: number, value: number) => onChange(values.map((v, i) => (i === index ? ((value % span) + span) % span : v)));
  return (
    <>
      <div className={ui.dials}>
        {values.map((value, index) => (
          <div key={index} className={ui.dial}>
            <button type="button" onClick={() => set(index, value + 1)} aria-label={`Dial ${index + 1} up`}>▲</button>
            <span
              role="spinbutton"
              tabIndex={0}
              aria-label={`Dial ${index + 1}`}
              aria-valuenow={value}
              aria-valuemin={0}
              aria-valuemax={max}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') { e.preventDefault(); set(index, value + 1); }
                if (e.key === 'ArrowDown') { e.preventDefault(); set(index, value - 1); }
                if (/^[0-9]$/.test(e.key) && Number(e.key) <= max) set(index, Number(e.key));
              }}
            >{value}</span>
            <button type="button" onClick={() => set(index, value - 1)} aria-label={`Dial ${index + 1} down`}>▼</button>
          </div>
        ))}
      </div>
      <button type="button" className={ui.primary} onClick={onSubmit}>{button}</button>
    </>
  );
}

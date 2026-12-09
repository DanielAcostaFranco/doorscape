'use client';

import { useEffect, useState } from 'react';
import type { Game, Tool } from './game';
import { holdMeter, useStore } from './store';
import styles from './hud.module.css';

const TOOL_INFO: Record<Tool, { icon: string; label: string }> = {
  hand: { icon: '✋', label: 'Hand' },
  uv: { icon: '🔦', label: 'UV light' },
  lens: { icon: '🔍', label: 'Magnifier' },
};

/** Items you carry. Click to hold one, click a second to combine, click something in the room to use it. */
export function InventoryBar({ game }: { game: Game }) {
  if (!game.inventory.length) return null;
  return (
    <div className={styles.inventory} role="toolbar" aria-label="Inventory">
      {game.inventory.map((id) => {
        const item = game.items[id];
        const held = game.inHand === id;
        return (
          <button
            key={id}
            type="button"
            className={held ? styles.held : undefined}
            aria-pressed={held}
            title={item?.description ?? item?.label}
            onClick={() => {
              if (game.inHand && game.inHand !== id) game.combine(game.inHand, id);
              else game.hold(id);
            }}
          >
            <span aria-hidden="true" style={{ color: item?.iconColor }}>{item?.icon ?? '❔'}</span>
            <small>{item?.label ?? id}</small>
          </button>
        );
      })}
      {game.inHand && <p className={styles.handHint}>Holding <b>{game.items[game.inHand]?.label}</b>: click something in the room to use it, or another item to combine.</p>}
    </div>
  );
}

export function ToolBar({ game }: { game: Game }) {
  if (game.tools.length < 2) return null;
  return (
    <div className={styles.tools} role="toolbar" aria-label="Tools">
      {game.tools.map((t) => (
        <button key={t} type="button" aria-pressed={game.tool === t} onClick={() => game.setTool(t)} title={TOOL_INFO[t].label}>
          <span aria-hidden="true">{TOOL_INFO[t].icon}</span>
          <small>{TOOL_INFO[t].label}</small>
        </button>
      ))}
    </div>
  );
}

export function HoldMeter() {
  const meter = useStore(holdMeter);
  if (!meter) return null;
  const deg = meter.value * 360;
  return (
    <div className={styles.meter} role="meter" aria-valuenow={Math.round(meter.value * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={meter.label}>
      <div style={{ background: `conic-gradient(#f08a3c ${deg}deg, #ffffff22 ${deg}deg)` }}>
        <span>{Math.round(meter.value * 100)}%</span>
      </div>
      <small>{meter.label}</small>
    </div>
  );
}

export function CoachBubble({ game }: { game: Game }) {
  if (!game.coach) return null;
  return (
    <div key={game.coach.key} className={styles.coach} role="status" aria-live="polite">
      <span className={styles.avatar} aria-hidden="true">🧢</span>
      <p><b>Coach</b>{game.coach.text}</p>
    </div>
  );
}

function format(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function Timer({ par, stopped }: { par: [number, number]; stopped: boolean }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    if (stopped) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [stopped]);
  const medal = seconds <= par[0] ? '🥇' : seconds <= par[1] ? '🥈' : '🥉';
  return <div data-hud-el="timer" className={styles.timer} aria-label={`Time ${format(seconds)}`}><span aria-hidden="true">{medal}</span>{format(seconds)}</div>;
}

export function TitleCard({ number, name }: { number: number; name: string }) {
  return (
    <div data-hud-screen="title" className={styles.titleCard} aria-hidden="true">
      <small>DOOR {String(number).padStart(2, '0')}</small>
      <strong>{name}</strong>
    </div>
  );
}

'use client';

import { useState } from 'react';

const KEY = 'doorscape-hud-style';

export const HUD_STYLES = [
  { id: 'classic', name: 'Classic' },
  { id: 'clean', name: 'Clean' },
  { id: 'scoreboard', name: 'Scoreboard' },
  { id: 'arcade', name: 'Arcade' },
  { id: 'ticket', name: 'Fair ticket' },
  { id: 'chalk', name: 'Chalkboard' },
] as const;

export const DEFAULT_HUD_STYLE = 'classic';

/** Runs in <head> before the page paints, so the saved style shows with no flash. */
export const HUD_STYLE_SCRIPT = `try{var s=localStorage.getItem('${KEY}');if(s)document.documentElement.dataset.hud=s}catch(e){}`;

function currentStyle() {
  if (typeof document === 'undefined') return DEFAULT_HUD_STYLE;
  return document.documentElement.dataset.hud || DEFAULT_HUD_STYLE;
}

/** Dropdown that switches the look of the in-game buttons, timer and pause menu. */
export function HudStylePicker({ className, label = 'Button style' }: { className?: string; label?: string }) {
  const [style, setStyle] = useState(currentStyle);

  function change(id: string) {
    setStyle(id);
    document.documentElement.dataset.hud = id;
    try { window.localStorage.setItem(KEY, id); } catch { /* storage blocked */ }
  }

  return (
    <label className={className}>
      <span>{label}</span>
      <select value={style} onChange={(event) => change(event.target.value)}>
        {HUD_STYLES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
    </label>
  );
}

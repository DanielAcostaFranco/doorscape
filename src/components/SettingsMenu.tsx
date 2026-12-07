'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getVolume, setVolume } from '@/game/rooms/daniel-theme/engine/audio';

export function SettingsMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [volume, updateVolume] = useState(() => getVolume());

  function changeVolume(value: number) {
    updateVolume(value);
    setVolume(value);
  }

  function restartGame() {
    if (!window.confirm('Restart the whole game and clear your saved progress?')) return;
    window.localStorage.removeItem('doorscape-progress');
    window.localStorage.removeItem('doorscape-daniel-stats');
    router.push('/');
  }

  return (
    <div className="settings-menu">
      <button className="settings-trigger" type="button" aria-label="Open settings" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">⚙</span>
      </button>
      {open && (
        <div className="settings-modal-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <div className="settings-modal" role="dialog" aria-modal="true" aria-label="Game settings" onClick={(event) => event.stopPropagation()}>
            <div className="settings-heading"><strong>Settings</strong><button className="settings-close" type="button" aria-label="Close settings" onClick={() => setOpen(false)}>×</button></div>
            <label className="volume-control" htmlFor="game-volume"><span>Volume</span><output>{Math.round(volume * 100)}%</output></label>
            <input id="game-volume" type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} />
            <button className="restart-button" type="button" onClick={restartGame}>Restart game</button>
          </div>
        </div>
      )}
    </div>
  );
}

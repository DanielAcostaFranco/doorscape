'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { VolumeControl } from './VolumeControl';

export function SettingsMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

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
            <VolumeControl />
            <button className="restart-button" type="button" onClick={restartGame}>Restart game</button>
          </div>
        </div>
      )}
    </div>
  );
}

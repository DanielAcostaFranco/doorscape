'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { resetProgress } from '@/state/progressStore';
import { VolumeControl } from './VolumeControl';
import { HudStylePicker } from './HudStyle';
import { Tutorial } from './Tutorial';

export function SettingsMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [tutorial, setTutorial] = useState(false);

  function restartGame() {
    if (!window.confirm('Restart the whole game and clear your saved progress?')) return;
    resetProgress();
    setOpen(false);
    window.localStorage.removeItem('doorscape-progress');
    window.localStorage.removeItem('doorscape-daniel-stats');
    window.localStorage.removeItem('doorscape-tutorial-seen');
    router.push('/');
  }

  return (
    <div className="settings-menu">
      <button className="settings-trigger" data-hud-el="menu" type="button" aria-label="How to play" title="How to play" onClick={() => setTutorial(true)}>
        <span aria-hidden="true">?</span>
      </button>
      <button className="settings-trigger" data-hud-el="menu" type="button" aria-label="Open settings" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <span aria-hidden="true">⚙</span>
      </button>
      {open && (
        <div className="settings-modal-backdrop" data-hud-menu="backdrop" role="presentation" onClick={() => setOpen(false)}>
          <div className="settings-modal" data-hud-menu="panel" role="dialog" aria-modal="true" aria-label="Game settings" onClick={(event) => event.stopPropagation()}>
            <div className="settings-heading"><h2>Settings</h2><button className="settings-close" type="button" aria-label="Close settings" onClick={() => setOpen(false)}>×</button></div>
            <VolumeControl />
            <HudStylePicker className="hud-style-control" />
            <button className="tutorial-button" data-hud-menu="primary" type="button" onClick={() => { setOpen(false); setTutorial(true); }}>How to play</button>
            <button className="restart-button" type="button" onClick={restartGame}>Restart game</button>
          </div>
        </div>
      )}
      <Tutorial open={tutorial} onClose={() => setTutorial(false)} />
    </div>
  );
}

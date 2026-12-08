'use client';

import Link from 'next/link';
import { useRef, useState, useSyncExternalStore, type MouseEvent } from 'react';
import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { finalDoor } from '@/doors/team/door-21/fair-data';
import { useCompletedDoorIds } from '@/state/useProgress';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { IntroSplash } from './IntroSplash';
import { fadeToBlack, followLink } from './SceneFade';
import { hasPlayedBefore } from './Tutorial';

const DOOR_ORDER = [...danielDoors, finalDoor];
const noSubscribe = () => () => {};
import { SettingsMenu } from './SettingsMenu';
import { ThrowableBalls } from './ThrowableBalls';

const DOOR_INSIDE = (
  <>
    <span className="door-light" aria-hidden="true" />
    <span className="door-leaf" aria-hidden="true">
      <span className="door-panel" />
      <span className="door-panel door-panel-low" />
      <span className="door-handle" />
    </span>
  </>
);

export function HomeMenu() {
  const scene = useRef<HTMLDivElement>(null);
  const [entering, setEntering] = useState(false);
  const completed = useCompletedDoorIds();
  const played = useSyncExternalStore(noSubscribe, hasPlayedBefore, () => false);
  const nextDoor = DOOR_ORDER.find((door) => !completed.includes(door.id));
  const play = !played
    ? { label: 'NEW GAME', door: DOOR_ORDER[0] }
    : nextDoor ? { label: 'CONTINUE', door: nextDoor } : { label: 'PLAY AGAIN', door: DOOR_ORDER[0] };
  const playHref = `/doors/${play.door.id}`;
  const playName = `Door ${String(play.door.number).padStart(2, '0')}: ${play.door.name}`;

  /** Swing the clicked door open, push the camera through it, fade to black, then go. */
  function enterDoor(event: MouseEvent<HTMLAnchorElement>) {
    const link = event.currentTarget;
    if (link.dataset.fadePass) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (entering || !scene.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { followLink(link); return; }
    const box = scene.current.getBoundingClientRect();
    const door = link.getBoundingClientRect();
    scene.current.style.setProperty('--enter-x', `${door.left + door.width / 2 - box.left}px`);
    scene.current.style.setProperty('--enter-y', `${door.top + door.height * 0.55 - box.top}px`);
    link.classList.add('is-opening');
    document.body.style.overflow = 'hidden';
    setEntering(true);
    sfx('unlock');
    window.setTimeout(() => sfx('door'), 160);
    window.setTimeout(() => {
      void fadeToBlack().then(() => {
        document.body.style.overflow = '';
        followLink(link);
      });
    }, 900);
  }

  return (
    <section className="home-menu" aria-labelledby="home-title">
      <IntroSplash />
      <div className="home-menu-topbar">
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true">D</span><span>DoorScape</span></div>
        <span className="season-label">The sports escape-room adventure</span>
        <Link className="menu-button menu-button-small" href="/explore">Browse doors</Link>
      </div>
      <SettingsMenu />

      <div ref={scene} className={`home-menu-scene${entering ? ' home-entering' : ''}`}>
        <div className="scoreboard" aria-hidden="true"><span>DOORSCAPE LEAGUE</span><strong>00&nbsp;&nbsp;&nbsp;00</strong><small>PLAY • EXPLORE • SOLVE</small></div>
        <div className="pennant pennant-left" aria-hidden="true">PLAY HARD</div>
        <div className="pennant pennant-right" aria-hidden="true">GO TEAM</div>
        <ThrowableBalls />

        <div className="home-menu-copy">
          <p className="eyebrow">Welcome to the lobby</p>
          <h1 id="home-title">DoorScape</h1>
          <p>Every room is a new challenge. Start with the first door, or look around before you step in.</p>
        </div>

        <div className="door-selection" id="doors">
          <div className="door-choice">
            <Link className="menu-door menu-door-side menu-door-explore" href="/explore" aria-label="Explore all doors" data-no-fade onClick={enterDoor}><span className="exit-sign">EXIT</span>{DOOR_INSIDE}</Link>
            <span className="choice-label">EXPLORE</span>
          </div>
          <div className="door-choice door-choice-active">
            <Link className="menu-door menu-door-play" href={playHref} aria-label={`${play.label === 'CONTINUE' ? 'Continue' : play.label === 'NEW GAME' ? 'New game' : 'Play again'}: ${playName}`} data-no-fade onClick={enterDoor}>
              <span className="exit-sign">EXIT</span>{DOOR_INSIDE}
            </Link>
            <span className="choice-label">{play.label}</span>
          </div>
          <div className="door-choice">
            <Link className="menu-door menu-door-side menu-door-about" href="/about" aria-label="About DoorScape" data-no-fade onClick={enterDoor}><span className="exit-sign">EXIT</span>{DOOR_INSIDE}</Link>
            <span className="choice-label">ABOUT</span>
          </div>
        </div>

      </div>

      <div className="home-menu-footer" id="about">
        <div><p className="eyebrow">A team-built adventure</p><p className="footer-copy">Solve puzzles, collect stars, and unlock the next room.</p></div>
        <Link className="menu-button" href={playHref}>{play.label === 'CONTINUE' ? `Continue: ${playName}` : 'Start with Door 01'} <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

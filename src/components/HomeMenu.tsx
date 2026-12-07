'use client';

import Link from 'next/link';
import { SettingsMenu } from './SettingsMenu';

export function HomeMenu() {
  return (
    <section className="home-menu" aria-labelledby="home-title">
      <div className="home-menu-topbar">
        <div className="brand-lockup"><span className="brand-mark" aria-hidden="true">D</span><span>DoorScape</span></div>
        <span className="season-label">The sports escape-room adventure</span>
        <Link className="menu-button menu-button-small" href="/explore">Browse doors</Link>
      </div>
      <SettingsMenu />

      <div className="home-menu-scene">
        <div className="scoreboard" aria-hidden="true"><span>DOORSCAPE LEAGUE</span><strong>00&nbsp;&nbsp;&nbsp;00</strong><small>PLAY • EXPLORE • SOLVE</small></div>
        <div className="pennant pennant-left" aria-hidden="true">PLAY HARD</div>
        <div className="pennant pennant-right" aria-hidden="true">GO TEAM</div>
        <div className="sports-ball ball-one" aria-hidden="true">🏀</div>
        <div className="sports-ball ball-two" aria-hidden="true">⚽</div>
        <div className="trophy" aria-hidden="true">🏆</div>

        <div className="home-menu-copy">
          <p className="eyebrow">Welcome to the lobby</p>
          <h1 id="home-title">DoorScape</h1>
          <p>Every room is a new challenge. Start with the first door, or look around before you step in.</p>
        </div>

        <div className="door-selection" id="doors">
          <div className="door-choice">
            <Link className="menu-door menu-door-side menu-door-explore" href="/explore" aria-label="Explore all doors"><span className="exit-sign">EXIT</span><span className="door-panel" aria-hidden="true" /><span className="door-handle" aria-hidden="true" /></Link>
            <span className="choice-label">EXPLORE</span>
          </div>
          <div className="door-choice door-choice-active">
            <Link className="menu-door menu-door-play" href="/doors/daniel-01" aria-label="Play Door 01: The Locker Room">
              <span className="exit-sign">EXIT</span><span className="door-panel" aria-hidden="true" /><span className="door-handle" aria-hidden="true" />
            </Link>
            <span className="choice-label">PLAY</span>
          </div>
          <div className="door-choice">
            <Link className="menu-door menu-door-side menu-door-about" href="/about" aria-label="About DoorScape"><span className="exit-sign">EXIT</span><span className="door-panel" aria-hidden="true" /><span className="door-handle" aria-hidden="true" /></Link>
            <span className="choice-label">ABOUT</span>
          </div>
        </div>

      </div>

      <div className="home-menu-footer" id="about">
        <div><p className="eyebrow">A team-built adventure</p><p className="footer-copy">Solve puzzles, collect stars, and unlock the next room.</p></div>
        <Link className="menu-button" href="/doors/daniel-01">Start with Door 01 <span aria-hidden="true">→</span></Link>
      </div>
    </section>
  );
}

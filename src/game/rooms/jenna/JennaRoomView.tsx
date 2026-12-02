'use client';

import dynamic from 'next/dynamic';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type KeyboardEvent } from 'react';
import type { JennaRoom } from '@/content/themes/jenna-theme/rooms';
import styles from '@/game/rooms/room-101/room101.module.css';
import roomStyles from './jennaRoom.module.css';
import { RoomPuzzleView } from '@/game/puzzles/RoomPuzzleView';
import { snowWhitePuzzle } from '@/content/themes/jenna-theme/rooms/snow-white/puzzle';

const WallScene = dynamic(() => import('@/game/rooms/room-101/WallScene'), { ssr: false });
const directions = ['North', 'East', 'South', 'West'] as const;

function wrap(index: number) {
  return ((index % 4) + 4) % 4;
}

function ArrowIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6" /></svg>;
}

function CompassIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m16 8-2.5 5.5L8 16l2.5-5.5ZM12 1v2M12 21v2M1 12h2M21 12h2" /></svg>;
}

export function JennaRoomView({ room, themeId = 'jenna-theme', headerLabel = 'JENNA’S STORYBOOK ROOMS' }: { room: JennaRoom; themeId?: string; headerLabel?: string }) {
  const [turn, setTurn] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [stageElement, setStageElement] = useState<HTMLDivElement | null>(null);
  const wallIndex = wrap(turn);
  const wall = room.walls[wallIndex];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  function chooseWall(index: number) {
    const clockwise = wrap(index - wallIndex);
    setTurn((previous) => previous + (clockwise > 2 ? clockwise - 4 : clockwise));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      setTurn((previous) => previous + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  }

  return <main className={styles.room} onKeyDown={onKeyDown}>
    <header className={styles.header}>
      <Link className={styles.brand} href="/" aria-label="DoorScape home"><span>Door<span>Scape</span></span></Link>
      <div className={styles.headerMiddle}>{headerLabel}</div>
      <Link className={styles.leave} href={`/themes/${themeId}`}><ArrowIcon /> Leave room</Link>
    </header>
    <div className={styles.content}>
      <section className={styles.intro} aria-labelledby="room-title">
        <p className={styles.eyebrow}><span /> {room.name.toUpperCase()} <span /></p>
        <h1 id="room-title">Step inside <em>{room.name}.</em></h1>
        <p>{room.subtitle}</p>
      </section>

      <section className={styles.roomFrame} aria-label={`Explore ${room.name}`} tabIndex={0} aria-describedby="room-controls">
        <div ref={setStageElement} className={`${styles.stage} ${roomStyles.stage}`}>
          <Image src={wall.image} alt={wall.alt} fill priority sizes="(max-width: 1400px) 100vw, 1280px" className={styles.artwork} />
          <div className={styles.canvas} aria-hidden="true"><WallScene turn={turn} reducedMotion={reducedMotion} walls={room.walls} aspectRatio={16 / 9} /></div>
          <div className={styles.wallMarker}><span className={styles.markerDot} />{directions[wallIndex]} wall <span className={styles.markerDivider}>/</span> {String(wallIndex + 1).padStart(2, '0')} — 04</div>
          <button type="button" className={`${styles.turnButton} ${styles.turnLeft}`} onClick={() => setTurn((previous) => previous - 1)} aria-label={`Turn left to ${room.walls[wrap(wallIndex - 1)].name}`}><ArrowIcon /></button>
          <button type="button" className={`${styles.turnButton} ${styles.turnRight}`} onClick={() => setTurn((previous) => previous + 1)} aria-label={`Turn right to ${room.walls[wrap(wallIndex + 1)].name}`}><ArrowIcon /></button>
          <div className={styles.stageCaption}><CompassIcon /><span>You are in the center of the room</span></div>
        </div>
        <div className={styles.navigation}>
          <div className={styles.navLabel}><CompassIcon /><span>LOOK<br /><strong>AROUND</strong></span></div>
          <nav className={`${styles.wallNav} ${roomStyles.wallNav}`} aria-label="Choose a wall">
            {room.walls.map((item, index) => <button key={item.id} type="button" aria-current={wallIndex === index ? 'true' : undefined} onClick={() => chooseWall(index)} className={wallIndex === index ? styles.activeWall : ''}><span>{item.name}</span><small>{directions[index].slice(0, 1)}</small></button>)}
          </nav>
          <span className={styles.keyboardHint}><kbd>←</kbd><kbd>→</kbd><span>to turn</span></span>
        </div>
      </section>
      <section className={styles.wallDetails} aria-live="polite" aria-atomic="true">
        <div><p className={styles.detailEyebrow}>{directions[wallIndex]} wall</p><h2>{wall.name}</h2></div>
        <p>Turn left or right to see the other walls of {room.name}.</p>
      </section>
      {room.id === snowWhitePuzzle.roomId && <RoomPuzzleView puzzle={snowWhitePuzzle} activeWallId={wall.id as 'north' | 'east' | 'south' | 'west'} hotspotHost={stageElement} />}
      <footer className={styles.footer}><span>FOUR WALLS. ONE STORYBOOK ROOM.</span><span id="room-controls">Click the arrows or a wall below to turn.</span><span>{room.name.toUpperCase()}</span></footer>
    </div>
  </main>;
}

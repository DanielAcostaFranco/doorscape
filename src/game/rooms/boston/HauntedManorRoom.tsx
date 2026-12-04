'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState, type KeyboardEvent } from 'react';
import { hauntedManor } from '@/content/themes/boston-theme/rooms';
import styles from './hauntedManorRoom.module.css';

function wrapWall(index: number) {
  return ((index % hauntedManor.walls.length) + hauntedManor.walls.length) % hauntedManor.walls.length;
}

export function HauntedManorRoom() {
  const [wallIndex, setWallIndex] = useState(0);
  const wall = hauntedManor.walls[wallIndex];

  function rotate(step: number) {
    setWallIndex((current) => wrapWall(current + step));
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      rotate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  useEffect(() => {
    document.title = `${hauntedManor.name} | DoorScape`;
  }, []);

  return (
    <main className={styles.room} onKeyDown={onKeyDown} tabIndex={-1}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>DoorScape</Link>
        <Link href="/themes/boston-theme" className={styles.leave}>Back to Boston theme</Link>
      </header>

      <section className={styles.content} aria-labelledby="haunted-manor-title">
        <p className={styles.eyebrow}>Boston theme · Room 01</p>
        <h1 id="haunted-manor-title">{hauntedManor.name}</h1>
        <p className={styles.subtitle}>{hauntedManor.subtitle}</p>

        <section className={styles.viewer} aria-label="Explore The Haunted Manor">
          <div className={styles.stage}>
            <Image
              key={wall.name}
              src={wall.image}
              alt={`${wall.name} wall in The Haunted Manor`}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 900px"
              className={styles.wallImage}
            />
            <button type="button" className={`${styles.arrow} ${styles.left}`} onClick={() => rotate(-1)} aria-label="Look at previous wall">‹</button>
            <button type="button" className={`${styles.arrow} ${styles.right}`} onClick={() => rotate(1)} aria-label="Look at next wall">›</button>
            <p className={styles.wallLabel}>{wall.name} · {wallIndex + 1} / {hauntedManor.walls.length}</p>
          </div>

          <nav className={styles.wallNav} aria-label="Choose a wall">
            {hauntedManor.walls.map((item, index) => (
              <button
                key={item.name}
                type="button"
                aria-current={wallIndex === index ? 'true' : undefined}
                className={wallIndex === index ? styles.activeWall : undefined}
                onClick={() => setWallIndex(index)}
              >
                {item.name}
              </button>
            ))}
          </nav>
          <p className={styles.hint}>Use the arrows, wall buttons, or keyboard arrow keys to look around.</p>
        </section>
      </section>
    </main>
  );
}

import Link from 'next/link';
import { SettingsMenu } from '@/components/SettingsMenu';

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="menu-page-header">
        <Link className="about-back" href="/">← Back to the doors</Link>
        <SettingsMenu />
      </header>

      <section className="about-hero">
        <p className="eyebrow">About DoorScape</p>
        <h1>Step into a 3D escape-room adventure.</h1>
        <p className="about-lede">
          DoorScape is a browser-based game built with Next.js, React Three Fiber, and Three.js.
          Every door opens into a new sports- or game-themed room with something to discover.
        </p>
        <Link className="menu-button about-cta" href="/doors/daniel-01">Start with Door 01 <span aria-hidden="true">→</span></Link>
      </section>

      <section className="about-content" aria-label="How DoorScape works">
        <article className="about-card">
          <h2>Explore</h2>
          <p>Enter a separate 3D room and look closely at the world around you.</p>
        </article>
        <article className="about-card">
          <h2>Play</h2>
          <p>Complete puzzles and discovery challenges using clues and interactive objects.</p>
        </article>
        <article className="about-card">
          <h2>Keep going</h2>
          <p>Finish a door to unlock the next one, track your progress, and collect stars and medals.</p>
        </article>
      </section>

      <section className="about-final-callout">
        <p className="eyebrow">Built to keep growing</p>
        <h2>There is always another door to open.</h2>
        <p>Take your time, solve what is in front of you, and see how far you can go.</p>
        <Link className="menu-button" href="/doors/daniel-01">Enter Door 01</Link>
      </section>
    </main>
  );
}

import Link from 'next/link';
import { DoorList } from '@/components/DoorList';
import { danielDoors } from '@/content/themes/daniel-theme/doors';

export default function ExplorePage() {
  return (
    <main className="page explore-page">
      <Link className="about-back" href="/">← Back to the lobby</Link>
      <section className="door-list-section" id="door-list">
        <p className="eyebrow">The complete lineup</p>
        <h1>Explore all doors</h1>
        <p className="muted explore-intro">Choose a room, check your progress, and see what challenge is waiting next.</p>
        <DoorList doors={danielDoors} />
      </section>
    </main>
  );
}

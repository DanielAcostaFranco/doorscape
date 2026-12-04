import { DoorList } from '@/components/DoorList';
import { danielDoors } from '@/content/themes/daniel-theme/doors';

export default function HomePage() {
  return (
    <main className="page">
      <section className="hero">
        <p className="eyebrow">WDD 430 team project</p>
        <h1>DoorScape</h1>
        <p className="muted">
          A collaborative escape-room adventure built with Next.js, React Three Fiber,
          and Three.js. Locker rooms, arcades, stadiums and game boards: 20 doors,
          each a little harder than the last, then the final door.
        </p>
      </section>

      <section>
        <h2>The doors</h2>
        <DoorList doors={danielDoors} />
      </section>
    </main>
  );
}

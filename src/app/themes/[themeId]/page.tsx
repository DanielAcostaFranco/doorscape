import Link from 'next/link';
import { notFound } from 'next/navigation';
import { themes } from '@/content/themes';
import { jennaRooms } from '@/content/themes/jenna-theme/rooms';

export function generateStaticParams() {
  return themes.map((theme) => ({ themeId: theme.id }));
}

export default async function ThemePage({ params }: { params: Promise<{ themeId: string }> }) {
  const { themeId } = await params;
  const theme = themes.find((item) => item.id === themeId);
  if (!theme) notFound();

  return (
    <main className="page">
      <p className="eyebrow">Theme workspace</p>
      <h1>{theme.name}</h1>
      <p className="muted">Owner: {theme.owner}</p>
      <p>{theme.description}</p>
      <p>{theme.roomCount} rooms are planned for this theme.</p>
      {themeId === 'jenna-theme' && <section aria-labelledby="jenna-rooms-title">
        <h2 id="jenna-rooms-title">Explore Jenna’s rooms</h2>
        <div className="theme-grid">
          {jennaRooms.map((room) => <Link className="theme-card" href={`/themes/jenna-theme/rooms/${room.id}`} key={room.id}>
            <h3>{room.name}</h3>
            <p>{room.subtitle}</p>
          </Link>)}
        </div>
      </section>}
      <Link href="/">← Back to DoorScape</Link>
    </main>
  );
}

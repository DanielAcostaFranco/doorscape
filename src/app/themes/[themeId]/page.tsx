import Link from 'next/link';
import { notFound } from 'next/navigation';
import { themes } from '@/content/themes';
import { roomThemes } from '@/content/themes/rooms';

export function generateStaticParams() {
  return themes.map((theme) => ({ themeId: theme.id }));
}

export default async function ThemePage({ params }: { params: Promise<{ themeId: string }> }) {
  const { themeId } = await params;
  const theme = themes.find((item) => item.id === themeId);
  if (!theme) notFound();
  const roomTheme = roomThemes.find((item) => item.id === themeId);

  return (
    <main className="page">
      <p className="eyebrow">Theme workspace</p>
      <h1>{theme.name}</h1>
      <p className="muted">Owner: {theme.owner}</p>
      <p>{theme.description}</p>
      <p>{theme.roomCount} rooms are planned for this theme.</p>
      {roomTheme && <section aria-labelledby="theme-rooms-title">
        <h2 id="theme-rooms-title">Explore {theme.owner}’s rooms</h2>
        <div className="theme-grid">
          {roomTheme.rooms.map((room) => <Link className="theme-card" href={`/themes/${themeId}/rooms/${room.id}`} key={room.id}>
            <h3>{room.name}</h3>
            <p>{room.subtitle}</p>
          </Link>)}
        </div>
      </section>}
      <Link href="/">← Back to DoorScape</Link>
    </main>
  );
}

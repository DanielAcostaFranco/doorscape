import Link from 'next/link';
import { notFound } from 'next/navigation';
import { themes } from '@/content/themes';
import { JennaRoomList } from '../JennaRoomList';
import { BrynleeRoomList } from '../BrynleeRoomList';
import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { DoorList } from '@/components/DoorList';
import { bostonDoors } from '@/content/themes/boston-theme/doors';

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
      {themeId === 'daniel-theme' && <DoorList doors={danielDoors} />}
      {themeId === 'boston-theme' && <DoorList doors={bostonDoors} />}
      {themeId === 'jenna-theme' && <section aria-labelledby="jenna-rooms-title">
        <h2 id="jenna-rooms-title">Explore Jenna’s rooms</h2>
        <JennaRoomList />
      </section>}
      {themeId === 'brynlee-theme' && <section aria-labelledby="brynlee-rooms-title">
        <h2 id="brynlee-rooms-title">Explore Brynlee’s rooms</h2>
        <BrynleeRoomList />
      </section>}
      <Link href="/">← Back to DoorScape</Link>
    </main>
  );
}

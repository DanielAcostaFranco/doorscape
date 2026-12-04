import { notFound } from 'next/navigation';
import { jennaRooms } from '@/content/themes/jenna-theme/rooms';
import { brynleeRooms } from '@/content/themes/brynlee-theme/rooms';
import { JennaRoomView } from '@/game/rooms/jenna/JennaRoomView';

export function generateStaticParams() {
  return [
    ...jennaRooms.map((room) => ({ themeId: 'jenna-theme', roomId: room.id })),
    ...brynleeRooms.map((room) => ({ themeId: 'brynlee-theme', roomId: room.id })),
  ];
}

export default async function ThemeRoomPage({ params }: { params: Promise<{ themeId: string; roomId: string }> }) {
  const { themeId, roomId } = await params;
  const room = themeId === 'jenna-theme'
    ? jennaRooms.find((item) => item.id === roomId)
    : themeId === 'brynlee-theme'
      ? brynleeRooms.find((item) => item.id === roomId)
      : undefined;
  if (!room) notFound();
  return <JennaRoomView room={room} themeId={themeId} headerLabel={themeId === 'brynlee-theme' ? 'BRYNLEE’S NATURE & ADVENTURE ROOMS' : undefined} />;
}

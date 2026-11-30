import { notFound } from 'next/navigation';
import { jennaRooms } from '@/content/themes/jenna-theme/rooms';
import { JennaRoomView } from '@/game/rooms/jenna/JennaRoomView';

export function generateStaticParams() {
  return jennaRooms.map((room) => ({ themeId: 'jenna-theme', roomId: room.id }));
}

export default async function ThemeRoomPage({ params }: { params: Promise<{ themeId: string; roomId: string }> }) {
  const { themeId, roomId } = await params;
  if (themeId !== 'jenna-theme') notFound();
  const room = jennaRooms.find((item) => item.id === roomId);
  if (!room) notFound();
  return <JennaRoomView room={room} />;
}

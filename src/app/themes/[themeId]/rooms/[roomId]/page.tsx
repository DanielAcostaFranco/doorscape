import { notFound } from 'next/navigation';
import { roomThemes } from '@/content/themes/rooms';
import { ThemeRoomView } from '@/game/rooms/ThemeRoomView';

export function generateStaticParams() {
  return roomThemes.flatMap(({ id, rooms }) => rooms.map((room) => ({ themeId: id, roomId: room.id })));
}

export default async function ThemeRoomPage({ params }: { params: Promise<{ themeId: string; roomId: string }> }) {
  const { themeId, roomId } = await params;
  const theme = roomThemes.find((item) => item.id === themeId);
  if (!theme) notFound();
  const room = theme.rooms.find((item) => item.id === roomId);
  if (!room) notFound();
  return <ThemeRoomView key={`${themeId}/${roomId}`} room={room} themeId={themeId} heading={theme.heading} footer={theme.footer} />;
}

import type { Metadata } from 'next';
import { HauntedManorRoom } from '@/game/rooms/boston/HauntedManorRoom';

export const metadata: Metadata = {
  title: 'The Haunted Manor | DoorScape',
  description: 'Explore the four walls of The Haunted Manor.',
};

export default function HauntedManorPage() {
  return <HauntedManorRoom />;
}

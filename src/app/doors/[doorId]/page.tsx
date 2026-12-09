import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { finalDoor } from '@/doors/team/door-21/house-data';
import { door as boston05 } from '@/doors/boston/door-05/room';
import { door as boston06, legacyDoor as legacyBoston06 } from '@/doors/boston/door-06/room';
import { door as boston15, legacyDoor as legacyBoston15 } from '@/doors/boston/door-15/room';
import { door as boston16 } from '@/doors/boston/door-16/room';
import { finalDoor } from '@/doors/team/door-21/fair-data';
import { doorRooms } from '@/doors/registry';

/** Playable rooms by door ID. Each theme adds its registry here. */
const rooms = doorRooms;
const doors = [boston05, boston06, legacyBoston06, boston15, legacyBoston15, boston16, ...danielDoors, finalDoor];

export function generateStaticParams() {
  return Object.keys(rooms).map((doorId) => ({ doorId }));
}

export async function generateMetadata({ params }: { params: Promise<{ doorId: string }> }): Promise<Metadata> {
  const { doorId } = await params;
  const door = doors.find((item) => item.id === doorId);
  return { title: door ? `Door ${String(door.number).padStart(2, '0')} · ${door.name} | DoorScape` : 'DoorScape' };
}

export default async function DoorPage({ params }: { params: Promise<{ doorId: string }> }) {
  const { doorId } = await params;
  const Room = rooms[doorId];
  if (!Room) notFound();
  return <Room />;
}

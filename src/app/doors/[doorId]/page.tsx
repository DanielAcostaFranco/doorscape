import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ComponentType } from 'react';
import { danielDoors } from '@/content/themes/daniel-theme/doors';
import { finalDoor } from '@/content/themes/daniel-theme/rooms/door-101/house';
import { danielRooms } from '@/game/rooms/daniel-theme/registry';
import { bostonRooms } from '@/game/rooms/boston/registry';
import { bostonDoors } from '@/content/themes/boston-theme/doors';

/** Playable rooms by door ID. Each theme adds its registry here. */
const rooms: Record<string, ComponentType> = { ...danielRooms, ...bostonRooms };
const doors = [...danielDoors, ...bostonDoors, finalDoor];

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

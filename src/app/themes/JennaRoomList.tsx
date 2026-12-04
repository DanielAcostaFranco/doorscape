'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { jennaRooms } from '@/content/themes/jenna-theme/rooms';
import { hasCompletedDoor, subscribeProgress } from '@/state/progressStore';

function JennaDoorCard({ room }: { room: (typeof jennaRooms)[number] }) {
  const completed = useSyncExternalStore(subscribeProgress, () => hasCompletedDoor(room.id), () => false);

  return <Link className="theme-card" data-completed={completed || undefined} href={`/themes/jenna-theme/rooms/${room.id}`} key={room.id}>
    {completed && <span className="theme-card-status is-complete" aria-label="Completed">Complete ✓</span>}
    <h3>{room.name}</h3>
    <p>{room.subtitle}</p>
  </Link>;
}

export function JennaRoomList() {
  return <div className="theme-grid">{jennaRooms.map((room) => <JennaDoorCard room={room} key={room.id} />)}</div>;
}

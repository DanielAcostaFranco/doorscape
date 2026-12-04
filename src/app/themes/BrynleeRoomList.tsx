'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { brynleeRooms } from '@/content/themes/brynlee-theme/rooms';
import { hasCompletedDoor, subscribeProgress } from '@/state/progressStore';

function BrynleeDoorCard({ room }: { room: (typeof brynleeRooms)[number] }) {
  const completed = useSyncExternalStore(subscribeProgress, () => hasCompletedDoor(room.id), () => false);

  return <Link className="theme-card" data-completed={completed || undefined} href={`/themes/brynlee-theme/rooms/${room.id}`}>
    {completed && <span className="theme-card-status is-complete" aria-label="Completed">Complete ✓</span>}
    <h3>{room.name}</h3>
    <p>{room.subtitle}</p>
  </Link>;
}

export function BrynleeRoomList() {
  return <div className="theme-grid">{brynleeRooms.map((room) => <BrynleeDoorCard room={room} key={room.id} />)}</div>;
}

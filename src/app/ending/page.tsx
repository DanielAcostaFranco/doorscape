import type { Metadata } from 'next';
import { Ending } from '@/components/Ending';

export const metadata: Metadata = { title: 'The finale | DoorScape' };

export default function EndingPage() {
  return <Ending />;
}

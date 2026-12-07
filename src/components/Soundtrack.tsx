'use client';

import { useEffect } from 'react';
import { startAmbient, stopAmbient } from '@/game/rooms/daniel-theme/engine/audio';

export function Soundtrack() {
  useEffect(() => {
    window.addEventListener('click', startAmbient, { capture: true, once: true });
    return () => {
      window.removeEventListener('click', startAmbient, true);
      stopAmbient();
    };
  }, []);

  return null;
}

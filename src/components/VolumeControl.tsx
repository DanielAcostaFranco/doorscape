'use client';

import { useId, useState } from 'react';
import { getVolume, setVolume } from '@/game/rooms/daniel-theme/engine/audio';

export function VolumeControl() {
  const inputId = useId();
  const [volume, updateVolume] = useState(getVolume);

  function changeVolume(value: number) {
    updateVolume(value);
    setVolume(value);
  }

  return (
    <div className="volume-slider">
      <div className="volume-control">
        <label htmlFor={inputId}>Volume</label>
        <output htmlFor={inputId}>{Math.round(volume * 100)}%</output>
      </div>
      <input id={inputId} type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => changeVolume(Number(event.target.value))} />
    </div>
  );
}

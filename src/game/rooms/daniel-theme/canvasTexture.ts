'use client';

import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import type { Shape } from '@/content/themes/daniel-theme/rooms/room-01/puzzle';

export type Draw = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

/** Builds a texture from a 2D drawing. Pass a stable `draw` function (module level or memoized). */
export function useCanvasTexture(draw: Draw, width = 512, height = 512) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (ctx) draw(ctx, width, height);
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.anisotropy = 4;
    return result;
  }, [draw, width, height]);

  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

export function drawShape(ctx: CanvasRenderingContext2D, shape: Shape, cx: number, cy: number, r: number) {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (shape === 'square') {
    ctx.rect(cx - r * 0.85, cy - r * 0.85, r * 1.7, r * 1.7);
  } else if (shape === 'triangle') {
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.95, cy + r * 0.75);
    ctx.lineTo(cx - r * 0.95, cy + r * 0.75);
    ctx.closePath();
  } else {
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? r : r * 0.45;
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
    }
    ctx.closePath();
  }
}

/** Sets a bold font no bigger than `size` px that makes `text` fit in `maxWidth`. */
export function fitFont(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, family = 'Arial', weight = 'bold') {
  let px = size;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > 6 && ctx.measureText(text).width > maxWidth) { px *= 0.94; ctx.font = `${weight} ${px}px ${family}`; }
  return px;
}

'use client';

import { useMemo } from 'react';
import type { Draw } from './canvasTexture';
import { drawShape } from './canvasTexture';
import { Picture } from './kit';

export type PatchShape = 'star' | 'circle' | 'triangle' | 'square' | 'hexagon';

function silhouette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.08);
  ctx.quadraticCurveTo(w * 0.5, h * 0.17, w * 0.64, h * 0.08);
  ctx.lineTo(w * 0.95, h * 0.24);
  ctx.lineTo(w * 0.84, h * 0.42);
  ctx.lineTo(w * 0.76, h * 0.37);
  ctx.lineTo(w * 0.76, h * 0.95);
  ctx.lineTo(w * 0.24, h * 0.95);
  ctx.lineTo(w * 0.24, h * 0.37);
  ctx.lineTo(w * 0.16, h * 0.42);
  ctx.lineTo(w * 0.05, h * 0.24);
  ctx.closePath();
}

function fabric(ctx: CanvasRenderingContext2D, w: number, h: number, color: string) {
  silhouette(ctx, w, h);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.08;
  for (let y = 0; y < h; y += 4) { ctx.fillStyle = y % 8 ? '#000' : '#fff'; ctx.fillRect(0, y, w, 2); }
  ctx.globalAlpha = 0.25;
  const g = ctx.createRadialGradient(w * 0.5, h * 0.4, w * 0.1, w * 0.5, h * 0.5, w * 0.6);
  g.addColorStop(0, '#ffffff00'); g.addColorStop(1, '#000000');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = '#0f1620'; silhouette(ctx, w, h); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(w * 0.24, h * 0.9, w * 0.52, h * 0.04);
}

export function patch(ctx: CanvasRenderingContext2D, shape: PatchShape, x: number, y: number, r: number) {
  if (shape === 'hexagon') {
    ctx.beginPath();
    for (let i = 0; i < 6; i += 1) { const a = (i / 6) * Math.PI * 2; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    ctx.closePath();
  } else {
    drawShape(ctx, shape, x, y, r);
  }
}

/** A two-sided jersey: the back shows name + number, the front shows the crest and the patch. */
export function JerseyModel({ color, name, number, shape, width = 1.2 }: { color: string; name: string; number: number; shape: PatchShape; width?: number }) {
  const back = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    fabric(ctx, w, h, color);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${h * 0.07}px Arial`; ctx.fillText(name, w / 2, h * 0.27, w * 0.92);
    ctx.font = `bold ${h * 0.4}px Arial`; ctx.lineWidth = 10; ctx.strokeStyle = '#0f1620';
    ctx.strokeText(String(number), w / 2, h * 0.62); ctx.fillText(String(number), w / 2, h * 0.62, w * 0.92);
  }, [color, name, number]);
  const front = useMemo<Draw>(() => (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    fabric(ctx, w, h, color);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * 0.38, h * 0.32, h * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f1620'; patch(ctx, shape, w * 0.38, h * 0.325, h * 0.055); ctx.fill();
    ctx.fillStyle = '#ffffffcc'; ctx.font = `bold ${h * 0.06}px Arial`; ctx.textAlign = 'center'; ctx.fillText('DOORSCAPE FC', w * 0.5, h * 0.55, w * 0.92);
    ctx.fillStyle = '#ffffff55'; ctx.fillRect(w * 0.6, h * 0.25, w * 0.1, h * 0.12);
  }, [color, shape]);
  return (
    <group>
      <Picture draw={back} position={[0, 0, 0.004]} width={width} height={width} transparent resolution={420} />
      <Picture draw={front} position={[0, 0, -0.004]} rotation={[0, Math.PI, 0]} width={width} height={width} transparent resolution={420} />
    </group>
  );
}

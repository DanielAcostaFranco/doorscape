import { fitFont, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { GRID, KEYS, MELODY, MONKEY, type Piece, type StoryCard } from '@/doors/team/door-101/house-data';

const ink = '#2a2418';

/* ---------- Nursery ---------- */

function paper(ctx: CanvasRenderingContext2D, w: number, h: number, color = '#fbf3e2') {
  ctx.fillStyle = color; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#c9a66b'; ctx.lineWidth = w * 0.04; ctx.strokeRect(0, 0, w, h);
}

function egg(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = ink; ctx.lineWidth = r * 0.12;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.78, r, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = ink; [-0.3, 0.3].forEach((dx) => { ctx.beginPath(); ctx.arc(dx * r, -r * 0.2, r * 0.09, 0, Math.PI * 2); ctx.fill(); });
  ctx.beginPath(); ctx.arc(0, r * 0.1, r * 0.3, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}

function bricks(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#c96a4a'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#7a3a2a'; ctx.lineWidth = 2;
  const rows = 4; const bh = h / rows;
  for (let r = 0; r < rows; r += 1) {
    ctx.beginPath(); ctx.moveTo(x, y + r * bh); ctx.lineTo(x + w, y + r * bh); ctx.stroke();
    for (let c = (r % 2) * 0.5; c < 4; c += 1) { ctx.beginPath(); ctx.moveTo(x + (c * w) / 4, y + r * bh); ctx.lineTo(x + (c * w) / 4, y + (r + 1) * bh); ctx.stroke(); }
  }
  ctx.strokeRect(x, y, w, h);
}

export const storyCardArt: Record<StoryCard, Draw> = {
  wall: (ctx, w, h) => { paper(ctx, w, h); bricks(ctx, w * 0.15, h * 0.55, w * 0.7, h * 0.3); egg(ctx, w * 0.5, h * 0.38, h * 0.16); },
  fall: (ctx, w, h) => {
    paper(ctx, w, h); bricks(ctx, w * 0.08, h * 0.6, w * 0.35, h * 0.28); egg(ctx, w * 0.66, h * 0.55, h * 0.15, 1.2);
    ctx.strokeStyle = ink; ctx.lineWidth = 4; [[0.5, 0.25], [0.58, 0.2], [0.66, 0.24]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(w * x, h * y); ctx.lineTo(w * (x + 0.06), h * (y + 0.12)); ctx.stroke(); });
  },
  horses: (ctx, w, h) => {
    paper(ctx, w, h);
    ctx.fillStyle = '#e8c26a'; ctx.strokeStyle = ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.42); ctx.lineTo(w * 0.36, h * 0.22); ctx.lineTo(w * 0.43, h * 0.36); ctx.lineTo(w * 0.5, h * 0.18); ctx.lineTo(w * 0.57, h * 0.36); ctx.lineTo(w * 0.64, h * 0.22); ctx.lineTo(w * 0.7, h * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
    [0.3, 0.5, 0.7].forEach((x) => { ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.ellipse(w * x, h * 0.7, w * 0.08, h * 0.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = ink; ctx.fillRect(w * x - 3, h * 0.78, 6, h * 0.1); });
  },
  broken: (ctx, w, h) => {
    paper(ctx, w, h);
    ctx.fillStyle = '#fff5dc'; ctx.strokeStyle = ink; ctx.lineWidth = 5;
    [[0.32, 0.62, -0.4], [0.62, 0.66, 0.5], [0.48, 0.4, 0.1]].forEach(([x, y, a]) => {
      ctx.save(); ctx.translate(w * x, h * y); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(-w * 0.12, 0); ctx.lineTo(-w * 0.06, -h * 0.12); ctx.lineTo(0, -h * 0.05); ctx.lineTo(w * 0.06, -h * 0.13); ctx.lineTo(w * 0.12, 0); ctx.quadraticCurveTo(0, h * 0.12, -w * 0.12, 0); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
    ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.82, w * 0.14, h * 0.05, 0, 0, Math.PI * 2); ctx.fill();
  },
};

export const drawRhymePoster: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fde8ef'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#d98aa8'; ctx.lineWidth = w * 0.03; ctx.strokeRect(w * 0.03, h * 0.03, w * 0.94, h * 0.94);
  ctx.fillStyle = '#9a3a62'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fitFont(ctx, 'HUMPTY DUMPTY', w * 0.8, h * 0.08, 'Georgia'); ctx.fillText('HUMPTY DUMPTY', w / 2, h * 0.14);
  ctx.fillStyle = ink;
  ['Humpty Dumpty sat on a wall,', 'Humpty Dumpty had a great fall.', 'All the king\'s horses and all the king\'s men', 'Couldn\'t put Humpty together again.'].forEach((line, i) => {
    fitFont(ctx, line, w * 0.86, h * 0.055, "'Marker Felt', 'Comic Sans MS', cursive", 'normal'); ctx.fillText(line, w / 2, h * (0.34 + i * 0.15));
  });
};

/* ---------- Music room ---------- */

export const drawSheetMusic: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fbf8ef'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) { const y = h * (0.35 + i * 0.08); ctx.beginPath(); ctx.moveTo(w * 0.06, y); ctx.lineTo(w * 0.94, y); ctx.stroke(); }
  ctx.fillStyle = ink; fitFont(ctx, '𝄞', w * 0.1, h * 0.42, 'serif', 'normal'); ctx.textBaseline = 'middle'; ctx.fillText('𝄞', w * 0.07, h * 0.51);
  MELODY.forEach((k, i) => {
    const x = w * (0.22 + i * 0.12); const y = h * (0.66 - k * 0.04);
    ctx.fillStyle = KEYS[k].color; ctx.strokeStyle = ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y, w * 0.035, h * 0.045, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + w * 0.032, y); ctx.lineTo(x + w * 0.032, y - h * 0.22); ctx.stroke();
  });
};

/* ---------- Conservatory ---------- */

export const drawJournal: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#efe0bd'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7a5a30'; ctx.fillRect(w * 0.49, 0, w * 0.02, h);
  ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const lines = ['Day 41.', 'I buried it from', 'the monkey idol:', '2 steps north,', '3 steps east,', '1 step south.'];
  lines.forEach((l, i) => { fitFont(ctx, l, w * 0.42, h * 0.09, "'Marker Felt', 'Comic Sans MS', cursive", 'normal'); ctx.fillText(l, w * 0.05, h * (0.14 + i * 0.14)); });
  ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(w * 0.75, h * 0.45, h * 0.22, 0, Math.PI * 2); ctx.stroke();
  fitFont(ctx, 'N?', w * 0.2, h * 0.14, 'Georgia'); ctx.textAlign = 'center'; ctx.fillText('N?', w * 0.75, h * 0.45);
  fitFont(ctx, 'Trust the compass,', w * 0.42, h * 0.07, "'Marker Felt', 'Comic Sans MS', cursive", 'normal'); ctx.fillText('Trust the compass,', w * 0.75, h * 0.8);
  ctx.fillText('not the room.', w * 0.75, h * 0.89);
};

/** Treasure map of the stone floor. With the compass on it, an arrow shows map north. */
export function drawMap(compass: boolean): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#e8d3a2'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
    // Grid of the floor stones (row 0 = by the wall, at the top of the map).
    const cell = Math.min((w * 0.7) / GRID, (h * 0.72) / GRID);
    const x0 = (w - cell * GRID) / 2; const y0 = h * 0.06;
    for (let i = 0; i <= GRID; i += 1) {
      ctx.beginPath(); ctx.moveTo(x0 + i * cell, y0); ctx.lineTo(x0 + i * cell, y0 + GRID * cell); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x0, y0 + i * cell); ctx.lineTo(x0 + GRID * cell, y0 + i * cell); ctx.stroke();
    }
    const [mc, mr] = MONKEY;
    ctx.fillStyle = '#6b3f1f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fitFont(ctx, '🐒', cell * 0.9, cell * 0.7, 'serif', 'normal'); ctx.fillText('🐒', x0 + (mc + 0.5) * cell, y0 + (mr + 0.5) * cell);
    if (compass) {
      ctx.strokeStyle = '#c8433b'; ctx.fillStyle = '#c8433b'; ctx.lineWidth = 6;
      const cx = w * 0.5; const cy = h * 0.9;
      ctx.beginPath(); ctx.moveTo(cx + w * 0.12, cy); ctx.lineTo(cx - w * 0.12, cy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - w * 0.16, cy); ctx.lineTo(cx - w * 0.1, cy - h * 0.04); ctx.lineTo(cx - w * 0.1, cy + h * 0.04); ctx.fill();
      fitFont(ctx, 'N', w * 0.06, h * 0.07, 'Georgia'); ctx.fillText('N', cx - w * 0.21, cy);
    }
  };
}

/* ---------- Attic ---------- */

const SYMBOL: Record<Piece, string> = { crown: '👑', note: '🎵', ball: '⚽', leaf: '🍃', ghost: '👻' };

export function drawPortrait(piece: Piece, bg: string): Draw {
  return (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.4, 5, w / 2, h / 2, w * 0.7); g.addColorStop(0, bg); g.addColorStop(1, '#1a1426');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2a2236'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.95, w * 0.38, h * 0.32, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#d9c7b0'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.42, w * 0.2, h * 0.17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a2236'; [-0.07, 0.07].forEach((dx) => { ctx.beginPath(); ctx.arc(w * (0.5 + dx), h * 0.4, w * 0.025, 0, Math.PI * 2); ctx.fill(); });
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fitFont(ctx, SYMBOL[piece], w * 0.3, h * 0.16, 'serif', 'normal'); ctx.fillText(SYMBOL[piece], w / 2, h * 0.17);
  };
}

/** Text that only reads right in a mirror. */
export const drawMirrorWriting: Draw = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.save(); ctx.translate(w, 0); ctx.scale(-1, 1);
  ctx.fillStyle = 'rgba(240,240,255,0.85)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ['THE TRUNK', 'KEEPS THE', 'CLOCK\'S TIME'].forEach((l, i) => { fitFont(ctx, l, w * 0.86, h * 0.2, "'Marker Felt', 'Comic Sans MS', cursive"); ctx.fillText(l, w / 2, h * (0.22 + i * 0.28)); });
  ctx.restore();
};

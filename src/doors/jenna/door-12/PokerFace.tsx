'use client';

import { useMemo, useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { cards, hints as baseHints, judge, objective, objects as baseObjects, SUIT_NAME, walls, type Card } from '@/doors/jenna/door-12/room';
import type { Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive, Knob, Label, Openable } from '@/game/rooms/daniel-theme/engine/interact';
import { Mat } from '@/game/rooms/daniel-theme/engine/materials';
import { Box, ExitDoor, Framed, OnWall, PanelMesh, Picture, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Billiards } from '@/game/rooms/daniel-theme/minigames';
import { Plant, Rug } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import ui from '@/game/rooms/daniel-theme/ui.module.css';

const palette: Palette = { wall: '#3a1420', line: '#47192a', band: '#1c0a10', stripe: '#d4af37', floor: '#2b1a12', ceiling: '#24101a', pattern: 'panels', wallSurface: 'fabric', bandSurface: 'wood', floorSurface: 'carpet' };

const RULES = 'ONLY A FLUSH WORTH 30 OPENS THE VAULT. ACES ARE 1. NO PICTURE CARDS.';
const SHIFT = 3;
const caesar = (text: string, k: number) => text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k + 26) % 26) + 65));
const ENCRYPTED = caesar(RULES, SHIFT);

function wrapLines(text: string, n = 24) {
  const out: string[] = [];
  let line = '';
  text.split(' ').forEach((w) => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ` ${w}`; });
  out.push(line.trim());
  return out;
}

const cardBack: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#fbfbf7'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#7a1020'; ctx.fillRect(w * 0.06, h * 0.05, w * 0.88, h * 0.9);
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3;
  for (let i = -h; i < w + h; i += 14) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke(); }
};

const eightBallEmblem: Draw = (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#111111';
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d4af37'; ctx.lineWidth = w * 0.025; ctx.stroke();
  ctx.fillStyle = '#fbfbf7';
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${h * 0.44}px Arial`; ctx.fillText('8', w / 2, h * 0.52);
};

function cardFace(card: Card): Draw {
  return (ctx, w, h) => {
    ctx.fillStyle = '#fbfbf7'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#bbb'; ctx.lineWidth = 4; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = card.suit === '♥' ? '#c8102e' : '#111';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${h * 0.2}px Georgia`; ctx.fillText(card.rank, w * 0.28, h * 0.16);
    ctx.font = `${h * 0.42}px Georgia`; ctx.fillText(card.suit, w / 2, h * 0.58, w * 0.92);
  };
}

function CardMesh({ card, faceUp, picked }: { card: Card; faceUp: boolean; picked: boolean }) {
  const face = useMemo(() => cardFace(card), [card]);
  return (
    <group position={[0, picked ? 0.06 : 0, picked ? 0.04 : 0]} rotation={[-Math.PI / 2 + (picked ? 0.6 : 0), 0, 0]}>
      <group rotation={[0, faceUp ? 0 : Math.PI, 0]}>
        <Picture draw={face} position={[0, 0, 0.001]} width={0.32} height={0.45} resolution={320} />
        <Picture draw={cardBack} position={[0, 0, -0.001]} rotation={[0, Math.PI, 0]} width={0.32} height={0.45} resolution={200} />
      </group>
    </group>
  );
}

function CipherSign({ shift }: { shift: number }) {
  const text = caesar(ENCRYPTED, -shift);
  return <Sign lines={['HOUSE RULES', ...wrapLines(text)]} position={[0, 0, 0]} width={3.1} height={1.7} bg="#1c0a10" fg={shift === SHIFT ? '#f3e3b5' : '#9a8a6a'} font="Courier New" />;
}

function Scene({ solved, faceUp, picked, clickCard, flipBack, wheel, setWheel, drawerOpen, wheelFound, takeWheel }: {
  solved: boolean; faceUp: string[]; picked: string[]; clickCard: (id: string) => void; flipBack: (id: string) => void;
  wheel: number; setWheel: (v: number) => void; drawerOpen: boolean; wheelFound: boolean; takeWheel: () => void;
}) {
  return (
    <>
      <RoomLights color="#ffe3c4" />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3, 2]} color="#5a1f2b" border="#d4af37" />} />
      <Dressing theme="casino" cabinetDoorsOutward skip={['West.sideL', 'West.sideR', 'North.sideL', 'South.floorR', 'West.floorR']} />
      <ExitDoor solved={solved} color="#6b6f78" frame="#d4af37" />
      <OnWall dir="North">
        <group position={[1.35, 1.3, 0.05]}><PanelMesh screen={solved ? '#3ad27a' : '#d4af37'} /></group>
        <Plant position={[-2.6, 0, 0.4]} />
      </OnWall>
      <OnWall dir="West">
        <Framed position={[0, 2.45, 0.03]} width={3.35} height={0.7} color="#d4af37">
          <Sign lines={['A FLUSH IS', 'ALL CARDS OF THE SAME SUIT']} position={[0, 0, 0]} width={3.35} height={0.7} bg="#1c0a10" fg="#f3e3b5" font="Courier New" />
        </Framed>
        <group>
          <Table position={[0.2, 0, 1.0]} size={[5.6, 1.4]} color="#1d6b45" surface="felt" />
          <Interactive id="table" position={[2.65, 0.84, 1.3]}>
            {Array.from({ length: 6 }, (_, i) => (
              <Box key={i} size={[0.32, 0.012, 0.45]} position={[(i % 2) * 0.012, 0.006 + i * 0.014, 0]} color={i % 2 === 0 ? '#fbfbf7' : '#e5dfd3'} radius={0.006} />
            ))}
            <Picture draw={cardBack} position={[0.012, 0.084, 0]} rotation={[-Math.PI / 2, 0, 0]} width={0.3} height={0.43} resolution={320} />
          </Interactive>
          {cards.map((card, i) => (
            <group key={card.id} position={[-2.05 + (i % 7) * 0.68, 0.845, 1.0 + (i < 7 ? -0.3 : 0.3)]}>
              <Interactive id={`card-${card.id}`} onSelect={() => clickCard(card.id)} onDouble={() => flipBack(card.id)} sound={null}>
                <CardMesh card={card} faceUp={faceUp.includes(card.id)} picked={picked.includes(card.id)} />
              </Interactive>
            </group>
          ))}
          {[[-2.3, '#c8102e'], [-2.1, '#111']].map(([x, c], i) => (
            <mesh key={i} position={[x as number, 0.9 + (i % 2) * 0.04, 1.62]}><cylinderGeometry args={[0.06, 0.06, 0.1 + (i % 2) * 0.08, 24]} /><meshStandardMaterial color={c as string} roughness={0.4} /></mesh>
          ))}
        </group>
      </OnWall>
      <OnWall dir="East">
        <Interactive id="rules" position={[0, 2.25, 0.03]}>
          <Framed position={[0, 0, 0]} width={3.1} height={1.7} color="#d4af37"><CipherSign shift={wheel} /></Framed>
        </Interactive>
        <Box size={[2.6, 0.9, 0.5]} position={[0, 0.45, 0.35]} color="#3b1a10" surface="wood" radius={0.02} />
        <Box size={[2.7, 0.06, 0.6]} position={[0, 0.93, 0.35]} color="#d4af37" metal={0.8} rough={0.3} />
        <Openable open={drawerOpen} kind="drawer" position={[0.6, 0.6, 0.6]} amount={0.35}>
          <Box size={[0.8, 0.25, 0.45]} position={[0, 0, -0.22]} color="#5a2a1a" surface="wood" />
          <Box size={[0.2, 0.04, 0.04]} position={[0, 0, 0.02]} color="#d4af37" metal={0.9} />
          <Picture draw={eightBallEmblem} position={[-0.24, 0, 0.012]} width={0.2} height={0.2} transparent resolution={256} />
          {drawerOpen && !wheelFound && (
            <Interactive id="pick-wheel" position={[0, 0.15, -0.2]} onSelect={takeWheel} sound={null}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.12, 0.12, 0.02, 32]} /><meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.25} /></mesh>
            </Interactive>
          )}
        </Openable>
        {wheelFound && (
          <group position={[-0.7, 1.15, 0.45]}>
            <Knob value={wheel} steps={26} onChange={setWheel} position={[0, 0, 0]} radius={0.16} color="#d4af37" />
            <Label text={`SHIFT ${wheel}`} position={[0, 0.26, 0]} size={0.07} color="#f3e3b5" />
            <Interactive id="wheel" position={[0, -0.25, 0]}><Label text="CIPHER WHEEL" position={[0, 0, 0]} size={0.05} color="#d4af37" /></Interactive>
          </group>
        )}
      </OnWall>
      <OnWall dir="South">
        <Interactive id="pool" position={[0, 0, 1.1]}>
          <Box size={[2.6, 0.18, 1.4]} position={[0, 0.78, 0]} color="#3b1a10" surface="wood" radius={0.04} />
          <mesh position={[0, 0.875, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.3, 1.1]} /><Mat surface="felt" color="#1d6b45" /></mesh>
          {[[-1.2, -0.6], [1.2, -0.6], [-1.2, 0.6], [1.2, 0.6]].map(([x, z]) => <Box key={`${x}${z}`} size={[0.14, 0.7, 0.14]} position={[x, 0.35, z]} color="#3b1a10" surface="wood" />)}
          {[['#111', 0.3, 0], ['#c8433b', 0.5, -0.2], ['#d39a1f', 0.45, 0.25], ['#fff', -0.6, 0]].map(([c, x, z], i) => (
            <mesh key={i} position={[x as number, 0.91, z as number]}><sphereGeometry args={[0.035, 20, 14]} /><meshStandardMaterial color={c as string} roughness={0.15} /></mesh>
          ))}
          <mesh position={[-0.9, 0.95, 0.2]} rotation={[0, 0, Math.PI / 2 - 0.05]}><cylinderGeometry args={[0.008, 0.015, 1.4, 10]} /><Mat surface="wood" color="#c9a26b" /></mesh>
        </Interactive>
        <Sign lines={['♠ ♥ ♦ ♣']} position={[0, 2.7, 0.03]} width={2.4} height={0.6} bg="#1c0a10" fg="#ff4fa0" basic />
      </OnWall>
    </>
  );
}

export default function PokerFace() {
  const puzzle = usePuzzle(12, { par: [240, 540], coachIntro: 'The house rules are in code and the cards are face down. Welcome to the casino.' });
  const [faceUp, setFaceUp] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [wheel, setWheel] = useState(0);
  const [poolWon, setPoolWon] = useState(false);
  const [wheelFound, setWheelFound] = useState(false);

  const clickCard = (id: string) => {
    if (!faceUp.includes(id)) { setFaceUp([...faceUp, id]); sfx('paper'); return; }
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : list.length >= 5 ? list : [...list, id]));
    sfx('click');
  };
  const flipBack = (id: string) => { setFaceUp((f) => f.filter((x) => x !== id)); setPicked((p) => p.filter((x) => x !== id)); sfx('paper'); };
  const takeWheel = () => {
    if (!poolWon || wheelFound) return;
    setWheelFound(true);
    puzzle.coachSay('A cipher wheel! Drag it around in a circle next to the rules poster.');
  };

  const objects = [
    ...baseObjects.map((o) => (o.id === 'rules' ? { ...o, text: 'The rules are scrambled: every letter is shifted. A cipher wheel would help.' } : o.id === 'table' ? { ...o, text: 'Click a face-down card to turn it over. Click a face-up card to pick it (max 5). Click a picked card again to deselect it.' } : o)),
    { id: 'pool', wallId: 'south', label: 'Pool table', title: 'Pool table', text: 'A note on the rail: "Sink the 8 and the bar drawer is yours."' },
    { id: 'wheel', wallId: 'east', label: 'Cipher wheel', title: 'Cipher wheel', text: 'Turn it to shift every letter on the poster.' },
  ];

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={['Sink the black 8-ball on the pool table to open the bar drawer.', 'Use the cipher wheel to unscramble the rules: try shifting by 3.', baseHints[2]]}
      par={[240, 540]}
      successText="3, 5, 6, 7 and 9 of hearts: a flush worth exactly 30. The vault door swings open."
      hud={`🂠 ${picked.length} / 5 picked`}
      scene={<Scene solved={puzzle.solved} faceUp={faceUp} picked={picked} clickCard={clickCard} flipBack={flipBack} wheel={wheel} setWheel={setWheel} drawerOpen={poolWon} wheelFound={wheelFound} takeWheel={takeWheel} />}
      widgets={{
        table: () => (
          <>
            <div className={ui.row}>
              {cards.map((card) => {
                const up = faceUp.includes(card.id);
                return (
                  <button key={card.id} type="button" className={ui.tile} aria-pressed={picked.includes(card.id)} onClick={() => clickCard(card.id)} aria-label={up ? `${card.rank} of ${SUIT_NAME[card.suit]}` : 'Face-down card'} style={{ color: up && card.suit === '♥' && !picked.includes(card.id) ? '#ff8a8a' : undefined }}>
                    {up ? `${card.rank}${card.suit}` : '🂠'}
                  </button>
                );
              })}
            </div>
            <button type="button" className={ui.primary} onClick={() => { const problem = judge(cards.filter((c) => picked.includes(c.id))); if (problem) puzzle.fail(problem); else puzzle.solve(); }}>Show your hand</button>
          </>
        ),
        pool: () => (poolWon ? null : <Billiards targetBall={8} onWin={() => { setPoolWon(true); puzzle.say('Clunk! The 8-ball drops and a drawer under the bar slides open.', 'unlock'); }} onScratch={(m) => puzzle.fail(m)} />),
        wheel: () => (
          <div className={ui.row}>
            <button type="button" className={ui.secondary} onClick={() => setWheel((w) => (w + 25) % 26)}>◀</button>
            <b>Shift {wheel}</b>
            <button type="button" className={ui.secondary} onClick={() => setWheel((w) => (w + 1) % 26)}>▶</button>
          </div>
        ),
      }}
    />
  );
}

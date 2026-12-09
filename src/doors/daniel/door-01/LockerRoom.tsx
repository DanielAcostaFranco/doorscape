'use client';

import { useMemo, useState } from 'react';
import { Dressing } from '@/game/rooms/daniel-theme/dressing';
import { hints, lineup, makeRoster, puzzle as content, solutionFor, type Jersey } from '@/doors/daniel/door-01/puzzle';
import { lockerNames, objectsFor, walls } from '@/doors/daniel/door-01/room';
import { drawShape, type Draw } from '@/game/rooms/daniel-theme/canvasTexture';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { Interactive, Knob, Label } from '@/game/rooms/daniel-theme/engine/interact';
import { focusStore, useStore } from '@/game/rooms/daniel-theme/engine/store';
import { JerseyModel } from '@/game/rooms/daniel-theme/jersey';
import { Box, ExitDoor, OnWall, Picture, RoomLights, RoomShell, type Palette } from '@/game/rooms/daniel-theme/kit';
import { BallBag, BallCart, BallProp, Bat, Bench, BoxingGlove, Calendar, Cone, Crate, Dumbbell, Helmet, HockeyStick, Hurdle, Kettlebell, LaundryBin, Locker, Medal, Pennant, Racket, Scoreboard, Skateboard, SportsBag, Sneaker, StickyNote, TeamPoster, Towel, TrashCan, Trophy, WallClock, WaterBottle } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { ControlledDials } from '@/game/rooms/daniel-theme/widgets';


/** Storybook palette, matched to Room 101: deep teal walls, dark brown floor, warm wood trim. */
const palette: Palette = { wall: '#3f9e96', line: '#368a83', band: '#2c7a74', stripe: '#d99a55', floor: '#6b4a36', ceiling: '#3a8f88', pattern: 'plain', wallSurface: 'plaster', bandSurface: 'plaster', floorSurface: 'wood' };

const drawWhiteboard: Draw = (ctx, w, h) => {
  ctx.fillStyle = '#f7f8f6';
  ctx.fillRect(0, 0, w, h);
  // Smudged old plays and erased shapes: decoys.
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#3b4a5c'; ctx.lineWidth = 6;
  drawShape(ctx, 'square', w * 0.12, h * 0.75, h * 0.08); ctx.stroke();
  drawShape(ctx, 'circle', w * 0.86, h * 0.2, h * 0.07); ctx.stroke();
  ctx.font = `bold ${h * 0.08}px Arial`; ctx.fillStyle = '#3b4a5c';
  ['X', 'O', 'X', 'O', 'X'].forEach((m, i) => ctx.fillText(m, w * (0.25 + i * 0.07), h * (0.86 - (i % 2) * 0.06)));
  ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.92); ctx.bezierCurveTo(w * 0.45, h * 0.6, w * 0.6, h * 0.95, w * 0.7, h * 0.7); ctx.stroke();
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#8a96a6';
  for (let i = 0; i < 14; i += 1) ctx.fillRect(w * (0.05 + Math.random() * 0.85), h * (0.55 + Math.random() * 0.35), w * 0.12, h * 0.02);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#1a2533';
  ctx.font = `bold ${h * 0.1}px "Marker Felt", "Comic Sans MS", Arial`;
  ctx.textAlign = 'center';
  ctx.fillText('STARTING LINEUP', w / 2, h * 0.15, w * 0.92);
  ctx.lineWidth = 9; ctx.strokeStyle = '#1a2533';
  const y = h * 0.42;
  const xs = [0.2, 0.42, 0.64];
  lineup.forEach((shape, i) => {
    drawShape(ctx, shape, w * xs[i], y, h * 0.11); ctx.stroke();
    const x1 = w * (xs[i] + 0.06); const x2 = w * ((xs[i + 1] ?? 0.78) - 0.06);
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.lineTo(x2 - 16, y - 12); ctx.moveTo(x2, y); ctx.lineTo(x2 - 16, y + 12); ctx.stroke();
  });
  ctx.fillStyle = '#c0392b'; ctx.fillText('EXIT', w * 0.87, y + h * 0.03);
};

/** Clothes hanger: hook wrapped over the rail (rail is 0.73 above the shirt's centre), neck, and shoulder bar. */
function Hanger() {
  const metal = <meshStandardMaterial color="#c0c6cf" metalness={0.9} roughness={0.25} />;
  return (
    <group>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.2, 0.37, 0.006]} rotation={[0, 0, sx * -0.42]}><boxGeometry args={[0.46, 0.028, 0.02]} />{metal}</mesh>)}
      <mesh position={[0, 0.505, 0.006]}><cylinderGeometry args={[0.008, 0.008, 0.19, 8]} />{metal}</mesh>
      <mesh position={[0, 0.735, -0.02]} rotation={[0, Math.PI / 2, -0.3]}><torusGeometry args={[0.04, 0.008, 8, 24, Math.PI * 1.5]} />{metal}</mesh>
      <mesh position={[0, 0.65, -0.006]} rotation={[0.35, 0, 0]}><cylinderGeometry args={[0.008, 0.008, 0.08, 8]} />{metal}</mesh>
    </group>
  );
}

function BigLock({ digits, setDigits, onTry }: { digits: number[]; setDigits: (d: number[]) => void; onTry: () => void }) {
  const focused = useStore(focusStore)?.id === 'lock';
  return (
    <Interactive id="lock" position={[-0.3, 0.12, 0.02]} focus={[1.5, 1.15]} disabled={focused} onSelect={() => undefined} sound="metal">
      {/* Barrel bolt: plate screwed to the door, bolt sliding into a keeper on the frame, and a staple the shackle goes through. */}
      <group position={[0, 0.44, -0.045]}>
        <Box size={[0.72, 0.16, 0.02]} position={[0.08, 0, 0]} color="#3a3f47" metal={0.8} rough={0.35} radius={0.01} />
        {[-0.24, 0.4].map((x) => [-0.05, 0.05].map((y) => <mesh key={`${x}${y}`} position={[x, y, 0.012]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.006, 12]} /><meshStandardMaterial color="#b8bec6" metalness={0.9} roughness={0.3} /></mesh>))}
        <mesh position={[0.22, 0, 0.035]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.03, 0.03, 0.9, 20]} /><meshStandardMaterial color="#c9ced6" metalness={0.95} roughness={0.2} /></mesh>
        <mesh position={[-0.22, 0, 0.035]}><sphereGeometry args={[0.04, 16, 12]} /><meshStandardMaterial color="#c9ced6" metalness={0.95} roughness={0.2} /></mesh>
        <Box size={[0.05, 0.09, 0.07]} position={[-0.12, 0.05, 0.04]} color="#c9ced6" metal={0.95} rough={0.2} radius={0.01} />
        {/* Staple: the padlock shackle passes through it */}
        <Box size={[0.07, 0.12, 0.02]} position={[0, -0.02, 0.075]} color="#9aa1aa" metal={0.9} rough={0.3} radius={0.008} />
        {/* Keeper fixed on the door frame */}
        <Box size={[0.16, 0.2, 0.09]} position={[0.66, 0, 0.02]} color="#3a3f47" metal={0.8} rough={0.35} radius={0.015} />
      </group>
      <Box size={[0.8, 0.38, 0.1]} position={[0, 0, 0]} color="#c9a227" metal={0.9} rough={0.25} radius={0.035} />
      <Box size={[0.72, 0.3, 0.02]} position={[0, -0.005, 0.045]} color="#a8861c" metal={0.9} rough={0.35} radius={0.01} />
      {[-0.17, 0.17].map((x) => <mesh key={x} position={[x, 0.25, 0]}><cylinderGeometry args={[0.026, 0.026, 0.14, 16]} /><meshStandardMaterial color="#d4d8dd" metalness={1} roughness={0.15} /></mesh>)}
      <mesh position={[0, 0.32, 0]}><torusGeometry args={[0.17, 0.026, 14, 40, Math.PI]} /><meshStandardMaterial color="#d4d8dd" metalness={1} roughness={0.15} /></mesh>
      {digits.map((v, i) => (
        <group key={i} position={[-0.25 + i * 0.17, -0.03, 0.06]}>
          <Knob value={v} steps={10} radius={0.06} color="#2b2f36" onChange={(nv) => setDigits(digits.map((d, k) => (k === i ? nv : d)))} position={[0, 0, 0]} />
          <mesh position={[0, 0.115, -0.004]}><circleGeometry args={[0.035, 24]} /><meshStandardMaterial color="#1b1406" roughness={0.6} /></mesh>
          <Label text={String(v)} position={[0, 0.115, 0.001]} size={0.05} color="#ffd34d" />
        </group>
      ))}
      <Interactive id="padlock" position={[0.29, -0.03, 0.06]} onSelect={() => onTry()} sound={null} disabled={!focused}>
        <mesh position={[0, 0, -0.005]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.058, 0.058, 0.012, 28]} /><meshStandardMaterial color="#3a3a3a" metalness={0.6} roughness={0.4} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 0.03, 28]} /><meshStandardMaterial color="#c8433b" emissive="#5a1010" emissiveIntensity={0.6} /></mesh>
        <Label text="TRY" position={[0, 0.085, 0]} size={0.035} color="#1b1406" />
      </Interactive>
    </Interactive>
  );
}

function Scene({ solved, roster, digits, setDigits, onTry, lockers, toggleLocker, bagOpen, setBagOpen }: {
  solved: boolean; roster: Jersey[]; digits: number[]; setDigits: (d: number[]) => void; onTry: () => void;
  lockers: boolean[]; toggleLocker: (i: number) => void; bagOpen: boolean; setBagOpen: (v: boolean) => void;
}) {
  return (
    <>
      <RoomLights intensity={26} />
      <RoomShell palette={palette} />
      <Dressing theme="locker" skip={['East.sideL', 'East.sideR', 'South.sideR', 'West.sideL', 'West.sideR', 'North.sideL', 'North.sideR', 'South.sideL', 'West.cornerR', 'North.highL', 'North.highR', 'East.highR', 'South.cornerR', 'South.highL', 'South.highR']} />
      <ExitDoor solved={solved} bar={false} lock={<BigLock digits={digits} setDigits={setDigits} onTry={onTry} />} />
      <OnWall dir="North">
        <Interactive id="clock" position={[-2.5, 2.75, 0.05]}><WallClock position={[0, 0, 0]} hour={4} minute={20} /></Interactive>
        <Interactive id="calendar" position={[2.3, 1.9, 0.02]}><Calendar position={[0, 0, 0]} month="MARCH" marks={[{ day: 3, color: '#c8433b' }, { day: 7, color: '#333', shape: 'x' }, { day: 14, color: '#c8433b' }, { day: 21, color: '#c8433b' }, { day: 28, color: '#2d63c8' }]} /></Interactive>
        <Pennant position={[2.4, 2.95, 0.02]} text="GO TEAM" width={1.2} />
        <TrashCan position={[-1.4, 0, 0.35]} />
        <BallCart position={[-2.55, 0, 0.55]} rotation={[0, 0.25, 0]} />
        <Hurdle position={[2.3, 0, 0.45]} rotation={[0, -0.15, 0]} />
        <Helmet position={[1.35, 0, 0.45]} rotation={[0, -0.6, 0]} />
        <BallProp position={[-1.75, 0.12, 0.9]} color="#d9692b" kind="basket" />
        <BallBag position={[-1.2, 2.35, 0.04]} />
        <Scoreboard position={[1.2, 3.0, 0.06]} home={0} away={0} width={0.9} />
        <Medal position={[1.25, 1.75, 0.04]} color="#c0c6cf" ribbon="#c8433b" />
        <Medal position={[1.45, 1.7, 0.04]} color="#b87333" ribbon="#2d63c8" />
      </OnWall>
      <OnWall dir="East">
        <Box size={[7, 0.06, 0.06]} position={[0, 2.78, 0.08]} color="#7b5232" surface="wood" radius={0.02} />
        {roster.map((j, i) => (
          <Interactive key={j.id} id={j.id} position={[-2.8 + i * 1.4, 2.05, 0.1]}>
            <JerseyModel color={j.color} name={j.name} number={j.number} shape={j.shape} width={1.15} />
            <Hanger />
          </Interactive>
        ))}
        <Bench position={[0, 0, 0.8]} length={3.2} />
        <Sneaker position={[-0.6, 0.51, 0.75]} rotation={[0, 0.4, 0]} />
        <Sneaker position={[-0.4, 0.51, 0.8]} rotation={[0, 0.2, 0]} />
        <WaterBottle position={[0.8, 0.5, 0.8]} />
        <SportsBag position={[-2.1, 0, 0.85]} color="#2d63c8" rotation={[0, 0.2, 0]} />
        <BallProp position={[1.4, 0.11, 1.2]} color="#f4f4f4" kind="soccer" radius={0.11} />
        <BallProp position={[1.65, 0.035, 0.75]} color="#d8e84a" radius={0.035} />
        <BallProp position={[1.72, 0.035, 0.82]} color="#d8e84a" radius={0.035} />
        <Towel position={[0.3, 0.51, 0.8]} color="#2d63c8" rotation={[0, 0.3, 0]} />
        <HockeyStick position={[-3.3, 0, 0.13]} rotation={[-0.08, 0, 0.03]} />
        <HockeyStick position={[-2.8, 0, 0.13]} rotation={[-0.08, 0, -0.04]} color="#c8433b" />
        <Skateboard position={[2.1, 0, 0.45]} rotation={[0, 0.25, 0]} color="#f08a3c" />
        <Cone position={[2.5, 0, 0.9]} color="#f2d23a" />
        <Cone position={[3.0, 0, 1.15]} />
      </OnWall>
      <OnWall dir="South">
        <Interactive id="whiteboard" position={[-0.4, 1.95, 0.05]}>
          <Box size={[3.7, 1.95, 0.06]} position={[0, 0, 0]} color="#b9bfc7" metal={0.7} rough={0.3} radius={0.02} />
          <Picture draw={drawWhiteboard} position={[0, 0, 0.035]} width={3.5} height={1.75} resolution={300} />
          <Box size={[1.4, 0.05, 0.12]} position={[0, -1.02, 0.08]} color="#9aa2ab" metal={0.6} />
          {['#c0392b', '#1a2533', '#2d63c8'].map((c, i) => <mesh key={c} position={[-0.4 + i * 0.15, -0.98, 0.1]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.015, 0.015, 0.12, 10]} /><meshStandardMaterial color={c} /></mesh>)}
        </Interactive>
        <Interactive id="poster" position={[2.6, 2.1, 0.03]}><TeamPoster position={[0, 0, 0]} team="Season MVP" number="10" width={0.9} /></Interactive>
        <Cone position={[-2.9, 0, 0.5]} />
        <Cone position={[-2.45, 0, 0.95]} />
        <Towel position={[2.5, 0, 0.6]} color="#f08a3c" rotation={[0, 0.3, 0]} />
        <Bat position={[-3.2, 0, 0.12]} rotation={[-0.11, 0, 0.04]} />
        <Bat position={[-3.0, 0, 0.12]} rotation={[-0.11, 0, -0.05]} color="#2d63c8" />
        <Racket position={[2.2, 0, 0.1]} rotation={[-0.15, 0, 0.05]} />
        <Racket position={[2.45, 0, 0.1]} rotation={[-0.15, 0, -0.06]} color="#2d63c8" />
        <BoxingGlove position={[2.95, 0.11, 0.95]} rotation={[0, 0.4, Math.PI / 2]} />
        <BoxingGlove position={[2.6, 0.1, 1.1]} rotation={[0, -0.5, Math.PI / 2]} color="#2d63c8" />
        <Dumbbell position={[1.4, 0.084, 0.55]} rotation={[0, 0.4, 0]} kg={8} />
        <Dumbbell position={[1.75, 0.096, 0.7]} rotation={[0, -0.2, 0]} kg={12} />
        <Kettlebell position={[1.1, 0, 0.9]} color="#c8433b" />
        <LaundryBin position={[-1.9, 0, 0.6]} />
        <Pennant position={[-2.9, 2.9, 0.02]} text="CHAMPS" color="#2d63c8" fg="#f2f2f2" width={1.0} />
      </OnWall>
      <OnWall dir="West">
        {lockerNames.map((name, i) => (
          <Interactive key={name} id={`locker-${i + 1}`} position={[-1.84 + i * 0.92, 0, 0.25]} onSelect={() => toggleLocker(i)} sound="metal">
            <Locker position={[0, 0, 0]} number={name} open={lockers[i]} color={i === 1 ? '#7a2f2f' : '#2d4b79'}>
              {i === 0 && <Towel position={[0, 1.2, 0]} color="#2d63c8" />}
              {i === 2 && <Sneaker position={[0, 0.05, 0]} rotation={[0, 0.3, 0]} />}
              {i === 3 && <WaterBottle position={[0, 1.2, 0]} color="#e04fd0" />}
            </Locker>
          </Interactive>
        ))}
        {lockers[1] && (
          <group position={[-0.92, 1.2, 0.32]} scale={0.85}>
            <Interactive id="bag" onSelect={() => { setBagOpen(!bagOpen); sfx('leather'); }}>
              <SportsBag position={[0, 0, 0]} open={bagOpen} />
            </Interactive>
            {bagOpen && <Interactive id="coach-note" position={[0, 0.45, 0.1]} sound="paper"><StickyNote position={[0, 0, 0]} text={'Lineup →\npatch →\nnumber'} rotation={[-0.4, 0, 0.1]} size={0.2} /></Interactive>}
          </group>
        )}
        <Bench position={[0, 0, 1.25]} length={3.8} />
        <Towel position={[1.1, 0.51, 1.25]} rotation={[0, -0.2, 0]} />
        <WaterBottle position={[-1.3, 0.5, 1.2]} />
        {/* Stuff piled on top of the lockers */}
        <BallProp position={[-1.84, 2.45, 0.25]} color="#d9692b" kind="basket" />
        <Helmet position={[-0.92, 2.3, 0.25]} color="#2d63c8" />
        <Trophy position={[0, 2.3, 0.25]} style="cup" scale={0.8} />
        <Crate position={[0.92, 2.3, 0.25]} size={0.4} />
        <BallProp position={[1.84, 2.41, 0.25]} color="#f4f4f4" kind="soccer" radius={0.11} />
        <BallCart position={[3.0, 0, 0.6]} rotation={[0, -0.4, 0]} />
        <Sneaker position={[-2.95, 0, 0.6]} rotation={[0, 0.6, 0]} color="#f08a3c" />
        <Sneaker position={[-2.75, 0, 0.7]} rotation={[0, 0.2, 0]} color="#f08a3c" />
        <Skateboard position={[1.3, 0, 1.9]} rotation={[0, 0.5, 0]} color="#c8433b" />
      </OnWall>
    </>
  );
}

export default function LockerRoom() {
  const [roster] = useState(() => makeRoster());
  const solution = useMemo(() => solutionFor(roster), [roster]);
  const objects = useMemo(() => objectsFor(roster), [roster]);
  const puzzle = usePuzzle(1, { ownLock: true, par: [90, 240], coachIntro: "Nobody leaves until you crack the lock. Look around: everything in a locker room tells a story." });
  const [digits, setDigits] = useState([0, 0, 0]);
  const [lockers, setLockers] = useState([false, false, false, false, false]);
  const [bagOpen, setBagOpen] = useState(false);

  const toggleLocker = (i: number) => setLockers((list) => list.map((v, k) => (k === i ? !v : v)));
  const tryCode = () => {
    if (digits.every((d, i) => d === solution[i])) puzzle.solve();
    else puzzle.fail("Clunk. The shackle won't move.");
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={content.instructions}
      hints={hints}
      par={[90, 240]}
      successText={`The lineup was the key: triangle, star, circle → ${solution.join(' ')}.`}
      intercept={(id) => {
        if (id.startsWith('locker-')) { toggleLocker(Number(id.split('-')[1]) - 1); return true; }
        if (id === 'bag') { setBagOpen((o) => !o); return true; }
        return false;
      }}
      scene={<Scene solved={puzzle.solved} roster={roster} digits={digits} setDigits={setDigits} onTry={tryCode} lockers={lockers} toggleLocker={toggleLocker} bagOpen={bagOpen} setBagOpen={setBagOpen} />}
      examine={Object.fromEntries(roster.map((j) => [j.id, { model: <JerseyModel color={j.color} name={j.name} number={j.number} shape={j.shape} width={1.3} />, text: 'Turn it around to see the front.' }]))}
      art="storybook"
      notes={{ 'coach-note': { text: 'Locked the exit so nobody sneaks out early.\n\nThe starting lineup opens it.\nEvery player knows which patch is theirs:\nit’s on the FRONT of the shirt.', signature: '— Coach' } }}
      widgets={{
        padlock: () => <ControlledDials values={digits} onChange={setDigits} onSubmit={tryCode} />,
      }}
    />
  );
}

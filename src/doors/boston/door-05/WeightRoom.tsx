'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PlaneGeometry, type Group, type MeshStandardMaterial } from 'three';
import { CASE_FILES, autopsyInk, door, evidence, evidenceIds, hints, objective, objects, stampTime, timelineCode, walls, type CaseFile } from './room';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import type { Item } from '@/game/rooms/daniel-theme/engine/game';
import { Interactive, Label, Openable, focusOn } from '@/game/rooms/daniel-theme/engine/interact';
import { NoteOverlay, type NotePaper } from '@/game/rooms/daniel-theme/engine/note';
import { focusStore } from '@/game/rooms/daniel-theme/engine/store';
import { Box, ExitDoor, Framed, OnWall, RoomLights, RoomShell, Sign, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Clipboard, Crate, Newspaper, Plant, Shelf, TrashCan, WallClock } from '@/game/rooms/daniel-theme/props';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import styles from './morgue.module.css';

type Vec3 = [number, number, number];
type Inspect = (id: string) => void;

const palette: Palette = {
  wall: '#b4b2aa', line: '#93968f', band: '#3e4849', stripe: '#777f76',
  floor: '#535a5a', ceiling: '#bfc4be', pattern: 'panels',
  wallSurface: 'plaster', bandSurface: 'concrete', floorSurface: 'concrete',
};

const ITEMS: Record<string, Item> = {
  'brass-key': { id: 'brass-key', label: 'Brass locker key', icon: '🗝️', description: 'Stamped E. VOSS. Fits the evidence locker beside the specimen drawer.' },
  'magnifying-lens': { id: 'magnifying-lens', label: 'Coroner’s lens', icon: '🔍', description: 'Brings the faint ink on Voss’s report into focus.' },
};

const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];

function paper(headline: string, text: string, signature?: string): NotePaper {
  return { headline, text, signature, color: '#eae0ca' };
}

/** In this room, inspecting a prop still works when an unrelated item is held. */
function Target({ id, position, size, focus, from, inspect, children }: {
  id: string; position: Vec3; size: Vec3; focus?: [number, number]; from?: Vec3;
  inspect: Inspect; children: ReactNode;
}) {
  const anchor = useRef<Group>(null);
  return (
    <Interactive
      id={id}
      position={position}
      focus={focus}
      focusFrom={from}
      onSelect={() => inspect(id)}
      onUse={() => {
        if (focus && anchor.current && focusStore.get()?.id !== id) focusOn(id, anchor.current, focus, from);
        inspect(id);
        return true;
      }}
    >
      <group ref={anchor}>
        <mesh userData={{ noShadow: true }}>
          <boxGeometry args={size} />
          <meshBasicMaterial visible={false} />
        </mesh>
        {children}
      </group>
    </Interactive>
  );
}

function Fluorescent() {
  const tube = useRef<MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!tube.current) return;
    // A brief sag in the tube itself. The rest of the room stays lit.
    const phase = clock.elapsedTime % 13;
    tube.current.emissiveIntensity = 0.75 - 0.45 * Math.max(0, 1 - Math.abs(phase - 7) / 0.65);
  });
  return (
    <group position={[0, 3.18, 0.17]}>
      <Box size={[2.45, 0.22, 0.20]} position={[0, 0, 0]} color="#333c40" radius={0.035} />
      <mesh position={[0, -0.035, 0.117]}>
        <boxGeometry args={[2.22, 0.105, 0.04]} />
        <meshStandardMaterial ref={tube} color="#dce1db" emissive="#c7e5df" emissiveIntensity={0.75} />
      </mesh>
    </group>
  );
}

function NumberPad({ ready, code }: { ready: boolean; code: string }) {
  return (
    <>
      <Box size={[0.56, 0.7, 0.12]} position={[0, 0, 0]} color="#263033" surface="metal" radius={0.025} />
      <Sign lines={[ready ? code.padEnd(3, '_').split('').join(' ') : 'SEALED']} position={[0, 0.237, 0.065]} width={0.44} height={0.11} bg="#182927" fg={ready ? '#d7eecb' : '#ffc594'} font="monospace" basic />
      {[...digits.slice(0, 9), '×', '0', '↵'].map((digit, i) => {
        const x = (i % 3 - 1) * 0.145;
        const y = 0.09 - Math.floor(i / 3) * 0.113;
        return (
          <group key={digit} position={[x, y, 0.069]}>
            <Box size={[0.116, 0.093, 0.03]} position={[0, 0, 0]} color="#d1c9aa" radius={0.01} />
            <Label text={digit} position={[0, 0, 0.023]} width={0.09} size={0.078} color="#182123" font="Arial" />
          </group>
        );
      })}
    </>
  );
}

function SpecimenJar({ position, color }: { position: Vec3; color: string }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.104, 0.1, 0.26, 16]} />
        <meshStandardMaterial color={color} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.112, 0.112, 0.05, 16]} />
        <meshStandardMaterial color="#585951" metalness={0.35} />
      </mesh>
      <Sign lines={['BX–05']} position={[0, 0.12, 0.105]} width={0.135} height={0.075} bg="#c0b499" fg="#34312b" font="monospace" />
    </group>
  );
}

function Storage({ inspect, drawerOpen, lockerOpen, reportRevealed }: {
  inspect: Inspect; drawerOpen: boolean; lockerOpen: boolean; reportRevealed: boolean;
}) {
  return (
    <OnWall dir="East">
      <Sign lines={['SPECIMEN STORAGE']} position={[-1.21, 2.82, 0.08]} width={1.73} height={0.26} bg="#364144" fg="#e4e0ce" font="monospace" />
      <Shelf position={[-1.21, 1.99, 0.17]} width={1.48} />
      <SpecimenJar position={[-1.74, 2.03, 0.28]} color="#8b9b80" />
      <SpecimenJar position={[-1.42, 2.03, 0.3]} color="#c1a376" />
      <SpecimenJar position={[-1.11, 2.03, 0.26]} color="#7d8f82" />
      <Target id="voss-note" position={[-0.59, 2.34, 0.13]} size={[0.43, 0.47, 0.14]} focus={[0.7, 0.7]} inspect={inspect}>
        <Sign lines={['FOR WHOEVER', 'COMES NEXT', '— E. VOSS']} position={[0, 0, 0.04]} width={0.38} height={0.39} bg="#d4c2a2" fg="#3d3330" rotation={[0, 0, -0.06]} font="Georgia" />
      </Target>
      <Box size={[1.5, 0.61, 0.47]} position={[-1.21, 1.43, 0.25]} color="#475356" surface="metal" radius={0.035} />
      <Target id="specimen-cabinet" position={[-1.21, 1.43, 0.5]} size={[1.52, 0.63, 0.13]} inspect={inspect}>
        <Openable open={drawerOpen} kind="drawer" amount={0.36}>
          <Box size={[1.38, 0.47, 0.075]} position={[0, 0, 0]} color="#77827f" surface="brushed" radius={0.02} />
          <Box size={[1.31, 0.055, 0.34]} position={[0, -0.21, -0.18]} color="#576364" surface="metal" />
          <Sign lines={['E. VOSS']} position={[0, 0.106, 0.043]} width={0.35} height={0.12} bg="#a88c57" fg="#271f16" font="monospace" />
          <Box size={[0.39, 0.055, 0.09]} position={[0, -0.072, 0.073]} color="#c4a46a" metal={0.65} radius={0.02} />
        </Openable>
      </Target>

      <group position={[1.18, 1.48, 0]}>
        <Sign lines={['EVIDENCE LOCKER']} position={[0, 0.95, 0.09]} width={1.42} height={0.28} bg="#364144" fg="#e4e0ce" font="monospace" />
        <Box size={[1.38, 1.34, 0.12]} position={[0, 0, 0.14]} color="#494337" surface="metal" radius={0.025} />
        {[-0.65, 0.65].map((x) => (
          <Box key={x} size={[0.085, 1.34, 0.42]} position={[x, 0, 0.33]} color="#9c7948" surface="brushed" />
        ))}
        {[-0.625, 0.625].map((y) => (
          <Box key={y} size={[1.24, 0.09, 0.42]} position={[0, y, 0.33]} color="#a1824d" surface="brushed" />
        ))}
        <Box size={[1.24, 0.045, 0.42]} position={[0, -0.37, 0.33]} color="#73634d" surface="metal" />
        {lockerOpen && (
          <Target id="autopsy-page" position={[-0.06, 0.03, 0.44]} size={[0.68, 0.8, 0.15]} focus={[1, 1]} inspect={inspect}>
            <group scale={1.05} rotation={[0, 0, -0.08]}>
              <Clipboard position={[0, 0, 0]} title="AUTOPSY 05" lines={[reportRevealed ? 'INK RECOVERED' : 'FAINT MARKINGS', 'ELIAS VOSS']} />
            </group>
          </Target>
        )}
        <Openable open={lockerOpen} kind="hinge" amount={1.9} position={[0.65, 0, 0.54]}>
          {lockerOpen ? (
            <Box size={[1.34, 1.31, 0.075]} position={[-0.67, 0, 0]} color="#a1804d" surface="brushed" radius={0.029} />
          ) : (
            <Target id="evidence-case" position={[-0.67, 0, 0.02]} size={[1.4, 1.38, 0.16]} inspect={inspect}>
              <Box size={[1.34, 1.31, 0.075]} position={[0, 0, -0.02]} color="#aa8854" surface="brushed" radius={0.029} />
              <Sign lines={['BLACKWOOD', 'CASE 05']} position={[0, 0.2, 0.023]} width={0.58} height={0.28} bg="#42372a" fg="#ecd8ae" font="monospace" />
              <Box size={[0.08, 0.23, 0.09]} position={[-0.39, -0.12, 0.053]} color="#4d4234" radius={0.017} />
              <Sign lines={['•']} position={[-0.25, -0.12, 0.03]} width={0.09} height={0.1} bg="#c7a66c" fg="#2e2a20" basic />
            </Target>
          )}
        </Openable>
      </group>
      <Crate position={[-2.6, 0, 0.43]} size={0.62} color="#6b5948" />
      <Crate position={[2.72, 0, 0.51]} size={0.58} color="#685748" />
    </OnWall>
  );
}

function DrapedLinen() {
  const linen = useMemo(() => {
    const geometry = new PlaneGeometry(2.56, 0.91, 40, 22);
    const vertices = geometry.attributes.position;
    for (let i = 0; i < vertices.count; i += 1) {
      const x = vertices.getX(i);
      const z = -vertices.getY(i);
      const crossSection = Math.max(0, 1 - (z / 0.455) ** 2) ** 1.5;
      const head = 0.23 * Math.exp(-(((x + 0.96) / 0.23) ** 2));
      const shoulders = 0.27 * Math.exp(-(((x + 0.37) / 0.43) ** 2));
      const legs = 0.135 * Math.exp(-(((x - 0.47) / 0.65) ** 2));
      const taper = Math.max(0, 1 - (Math.abs(x) / 1.28) ** 8);
      const folds = 0.014 * Math.sin(z * 34 + x * 6) * Math.sin(z * 9);
      vertices.setXYZ(i, x, taper * (crossSection * (head + shoulders + legs) + folds), z);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => linen.dispose(), [linen]);

  return (
    <mesh geometry={linen}>
      <meshStandardMaterial color="#d5d0be" roughness={1} />
    </mesh>
  );
}

function Examination({ inspect, sheetLifted, lensTaken }: { inspect: Inspect; sheetLifted: boolean; lensTaken: boolean }) {
  return (
    <OnWall dir="South">
      <Fluorescent />
      <Sign lines={['EXAMINATION', 'THE SHEET IS COLD BUT NOT EMPTY']} position={[0, 2.61, 0.05]} width={2.65} height={0.42} bg="#364144" fg="#e5e1d4" font="Georgia" />
      <Box size={[4.1, 0.82, 0.027]} position={[0, 1.55, 0.03]} color="#73796f" radius={0.006} />
      {Array.from({ length: 16 }, (_, index) => (
        <Box key={index} size={[0.493, 0.388, 0.02]} position={[(index % 8 - 3.5) * 0.509, 1.35 + Math.floor(index / 8) * 0.406, 0.053]} color={index % 5 === 0 ? '#a6a797' : '#afb2a5'} radius={0.008} />
      ))}
      <Table position={[-0.34, 0, 0.92]} size={[2.95, 1.15]} height={0.91} color="#738184" surface="brushed" />
      <Target id="sheet" position={[-0.34, 1.07, 0.97]} size={[2.65, 0.48, 1.06]} focus={[2.85, 1.6]} from={[0, 0.33, 1]} inspect={inspect}>
        <Box size={[2.57, 0.14, 0.91]} position={[0, -0.077, 0]} color="#d0caba" surface="fabric" radius={0.035} />
        <DrapedLinen />
        <Openable open={sheetLifted} kind="lid" amount={-1.08} position={[0.48, 0.045, 0.11]}>
          <Box size={[0.66, 0.024, 0.4]} position={[0, 0.04, 0.17]} color="#d3cebc" surface="fabric" radius={0.01} />
        </Openable>
        {sheetLifted && (
          <Sign lines={['UNKNOWN', '05']} position={[0.56, 0.061, 0.39]} rotation={[-Math.PI / 2, 0, 0]} width={0.22} height={0.14} bg="#bcaa88" fg="#372f27" font="monospace" basic />
        )}
      </Target>
      <Table position={[1.48, 0, 0.73]} size={[0.61, 0.62]} height={0.89} color="#758489" surface="brushed" />
      <Box size={[0.52, 0.055, 0.5]} position={[1.48, 0.95, 0.73]} color="#39464a" surface="metal" radius={0.023} />
      {!lensTaken && (
        <Target id="magnifying-lens" position={[1.48, 1.075, 0.73]} size={[0.56, 0.37, 0.49]} inspect={inspect}>
          <group rotation={[-0.57, 0, -0.55]}>
            <mesh position={[0, 0.043, 0]}>
              <torusGeometry args={[0.089, 0.012, 10, 24]} />
              <meshStandardMaterial color="#b79552" metalness={0.68} roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.043, 0.003]}>
              <circleGeometry args={[0.079, 22]} />
              <meshStandardMaterial color="#a9d3de" transparent opacity={0.37} depthWrite={false} />
            </mesh>
            <Box size={[0.044, 0.13, 0.032]} position={[0, -0.102, 0]} color="#513d30" surface="wood" radius={0.012} />
          </group>
        </Target>
      )}
      <TrashCan position={[-2.68, 0, 0.53]} />
    </OnWall>
  );
}

function EvidenceBoard({ inspect, caseFile }: { inspect: Inspect; caseFile: CaseFile }) {
  return (
    <OnWall dir="West">
      <Framed position={[0, 1.95, 0.15]} width={4.12} height={2.12} color="#332e2a">
        <Box size={[4.12, 2.12, 0.06]} position={[0, 0, 0.01]} color="#806954" surface="wood" />
        <Sign lines={['CASE 05  /  BLACKWOOD HOSPITAL']} position={[0, 0.67, 0.046]} width={3.42} height={0.27} bg="#3d3830" fg="#f0e4cc" font="monospace" basic />
        {evidenceIds.map((id, index) => {
          const x = (index - 1) * 1.25;
          const length = Math.hypot(x, 0.5);
          return (
            <group key={id}>
              <Box size={[length, 0.018, 0.015]} position={[x / 2, 0.19, 0.065]} rotation={[0, 0, Math.atan2(-0.5, x)]} color="#8c3531" />
              <Target id={id} position={[x, -0.23, 0.095]} size={[0.92, 1.08, 0.13]} focus={[1.03, 1.15]} inspect={inspect}>
                <group scale={1.58}>
                  <Clipboard position={[0, 0, 0]} title={evidence[id].card} lines={[]} />
                </group>
                <Box size={[0.07, 0.07, 0.055]} position={[0, 0.37, 0.03]} color="#a03b34" radius={0.02} />
                <Sign lines={[stampTime(caseFile, id)]} position={[0, 0.037, 0.028]} width={0.46} height={0.14} bg="#e7e0ce" fg="#2e3333" font="monospace" basic />
                <Sign lines={[evidence[id].tag]} position={[0, -0.24, 0.025]} width={0.19} height={0.19} bg="#903e36" fg="#fff1d8" font="monospace" basic />
              </Target>
            </group>
          );
        })}
      </Framed>
      <Plant position={[2.72, 0, 0.45]} scale={0.76} />
      <Crate position={[-2.75, 0, 0.43]} size={0.6} color="#6a5846" />
    </OnWall>
  );
}

export default function MorgueTimeline() {
  const puzzle = usePuzzle(door.number, { door, items: ITEMS, par: [120, 300] });
  const [caseFile] = useState(() => CASE_FILES[Math.floor(Math.random() * CASE_FILES.length)]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lockerOpen, setLockerOpen] = useState(false);
  const [sheetLifted, setSheetLifted] = useState(false);
  const [reportRevealed, setReportRevealed] = useState(false);
  const [readingReport, setReadingReport] = useState(false);
  const [code, setCode] = useState('');
  const [rejected, setRejected] = useState(false);
  const lensTaken = puzzle.inventory.includes('magnifying-lens');
  const report = { ...paper('Voss’s autopsy report', autopsyInk, 'Coroner Elias Voss'), kind: 'newspaper' as const };
  const reviewedEvidence = evidenceIds.filter((id) => puzzle.journal.some(({ title }) => title === evidence[id].label));

  function getNextStep() {
    if (!drawerOpen) return 'Start at the east wall. Look for Voss’s note and the specimen drawer below the jars.';
    if (!lockerOpen) return 'Use the brass key on the evidence locker beside the specimen drawer. Select the key in your inventory if you put it down.';
    if (!lensTaken) return 'The locker is open. Take the coroner’s lens from the instrument tray beside the south examination table.';
    if (!reportRevealed) return 'Hold the coroner’s lens and select the report inside the open east locker.';
    if (reviewedEvidence.length < evidenceIds.length) return `Inspect the three clipboards on the west board for their times and tag numbers (${reviewedEvidence.length} of ${evidenceIds.length} read).`;
    return 'Use Voss’s time correction to order the evidence. Enter the tag digits at the north keypad, earliest first.';
  }

  function intercept(id: string) {
    if (id === 'specimen-cabinet' && !drawerOpen) {
      setDrawerOpen(true);
      puzzle.close();
      puzzle.addItem('brass-key');
      puzzle.hold('brass-key');
      return true;
    }
    if (id === 'evidence-case' && !lockerOpen && puzzle.inHand === 'brass-key') {
      setLockerOpen(true);
      puzzle.close();
      puzzle.removeItem('brass-key');
      puzzle.say('', 'unlock');
      return true;
    }
    if (id === 'magnifying-lens' && !lensTaken) {
      puzzle.close();
      puzzle.addItem('magnifying-lens');
      puzzle.hold('magnifying-lens');
      return true;
    }
    if (id === 'autopsy-page' && lockerOpen && (puzzle.inHand === 'magnifying-lens' || reportRevealed)) {
      puzzle.close();
      setReportRevealed(true);
      setReadingReport(true);
      puzzle.note(report.headline ?? 'Autopsy report', report.text);
      if (puzzle.inHand === 'magnifying-lens') puzzle.hold(null);
      return true;
    }
    if (id === 'sheet') setSheetLifted(true);
    return false;
  }

  function pressDigit(digit: string) {
    setRejected(false);
    setCode((current) => current.length < 3 ? current + digit : current);
  }

  function submit() {
    if (!reportRevealed || code.length !== 3) return;
    if (code === timelineCode(caseFile)) {
      puzzle.solve();
    } else {
      setRejected(true);
      setCode('');
      puzzle.fail('');
    }
  }

  const notes: Record<string, NotePaper> = {
    ...Object.fromEntries(objects.filter(({ id }) => ['newspaper', 'voss-note', 'sheet'].includes(id))
      .map(({ id, title, text }) => [id, paper(title, text, id === 'voss-note' ? 'E. Voss' : undefined)])),
    ...Object.fromEntries(evidenceIds.map((id) => [
      id, paper(evidence[id].label, `EVIDENCE TAG ${evidence[id].tag} · ${stampTime(caseFile, id)}\n\n${evidence[id].entry}`),
    ])),
  };

  return (
    <>
      <PuzzleRoom
        puzzle={puzzle}
        walls={walls}
        objects={objects.filter(({ id }) => (id !== 'autopsy-page' || lockerOpen) && (id !== 'magnifying-lens' || !lensTaken) && (id !== 'evidence-case' || !lockerOpen))}
        objective={objective}
        nextStep={getNextStep()}
        hints={hints}
        successText="The final digit releases the bolt. In the exit window you see the gurney standing empty. Behind you, the sheet rises as if someone just drew breath."
        intercept={intercept}
        notes={notes}
        scene={
          <>
            <RoomLights color="#dee8e5" intensity={9} />
            <RoomShell palette={palette} />
            <ExitDoor solved={puzzle.solved} color="#586468" frame="#333a3c" />
            <OnWall dir="North">
              <Sign lines={['BLACKWOOD HOSPITAL', 'BASEMENT MORGUE']} position={[0, 3.46, 0.08]} width={2.25} height={0.48} bg="#354448" fg="#e8e2d1" font="Georgia" basic />
              <WallClock position={[1.53, 2.72, 0.12]} hour={12} minute={0} />
              <Target id="newspaper" position={[-1.48, 1.76, 0.12]} size={[0.78, 0.78, 0.18]} focus={[1.05, 1.15]} inspect={puzzle.select}>
                <Newspaper position={[0, 0, 0.027]} headline={'STORM HITS\nBLACKWOOD'} body="Hospital basement sealed after overnight power loss." width={0.57} rotation={[0, 0, -0.07]} />
              </Target>
              <Sign lines={['TIMELINE SEAL']} position={[1.26, 2.01, 0.2]} width={0.94} height={0.19} bg="#344246" fg="#e8e2d1" font="monospace" basic />
              <Target id="exit-lock" position={[1.26, 1.48, 0.22]} size={[0.75, 0.87, 0.18]} inspect={puzzle.select}>
                <NumberPad ready={reportRevealed || puzzle.solved} code={code} />
              </Target>
              <Plant position={[2.78, 0, 0.47]} scale={0.85} />
            </OnWall>
            <Storage inspect={puzzle.select} drawerOpen={drawerOpen} lockerOpen={lockerOpen} reportRevealed={reportRevealed} />
            <Examination inspect={puzzle.select} sheetLifted={sheetLifted} lensTaken={lensTaken} />
            <EvidenceBoard inspect={puzzle.select} caseFile={caseFile} />
          </>
        }
        widgets={{
          'specimen-cabinet': () => <p>Voss’s specimen drawer is empty. The brass key fits the evidence locker beside it.</p>,
          'evidence-case': () => <p>Locked. Hold Voss’s brass key and select the locker to open it.</p>,
          'autopsy-page': () => <p>Faint marks run across the report. Hold the coroner’s lens and select the page to read them.</p>,
          'exit-lock': () => reportRevealed ? (
            <div className={styles.keypad}>
              <p>Use Voss’s report to correct the Torn Ledger timestamp only. Enter the three tag digits in time order, earliest first.</p>
              {reviewedEvidence.length > 0 && (
                <details>
                  <summary>Review recorded tags and stamped times ({reviewedEvidence.length} of {evidenceIds.length})</summary>
                  <ul className={ui.orderList}>
                    {reviewedEvidence.map((id) => <li key={id}><span>{evidence[id].label}</span> {stampTime(caseFile, id)} · Tag {evidence[id].tag}</li>)}
                  </ul>
                </details>
              )}
              <output className={styles.display} aria-label="Entered code">{code.padEnd(3, '–').split('').join(' ')}</output>
              <div className={styles.keys} role="group" aria-label="Number keys">
                {digits.slice(0, 9).map((digit) => <button key={digit} type="button" onClick={() => pressDigit(digit)} disabled={code.length === 3}>{digit}</button>)}
                <button type="button" onClick={() => { setCode(''); setRejected(false); }} aria-label="Clear code">Clear</button>
                <button type="button" onClick={() => pressDigit('0')} disabled={code.length === 3}>0</button>
                <button type="button" onClick={() => setCode((current) => current.slice(0, -1))} aria-label="Delete last digit">⌫</button>
              </div>
              <button className={ui.primary} type="button" onClick={submit} disabled={code.length !== 3}>Release seal</button>
              {rejected && <p role="status">Sequence rejected. Check where the corrected Torn Ledger time falls. Times before midnight come first.</p>}
            </div>
          ) : <p>The keypad needs Voss’s report. Open the brass locker on the east wall and read the report with the coroner’s lens.</p>,
        }}
      />
      {readingReport && <NoteOverlay note={report} onClose={() => setReadingReport(false)} />}
    </>
  );
}

import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door: DanielDoor = {
  id: 'boston-05', themeId: 'boston', number: 5, name: 'The Morgue Timeline',
  roomId: 'boston-room-05', puzzleId: 'boston-room-05-puzzle', kind: 'mystery', difficulty: 3, playable: true,
};

export const evidence = {
  photograph: {
    tag: '4',
    label: 'Instant photograph',
    card: 'PHOTOGRAPH',
    entry: 'The flash caught the gurney standing empty. In the steel door’s reflection, someone is still lying on it.',
  },
  boot: {
    tag: '7',
    label: 'Muddy boot print',
    card: 'BOOT PRINT',
    entry: 'Orderly Nora Pike traced one set of wet prints from the gurney to the north door. There were none coming in.',
  },
  ledger: {
    tag: '2',
    label: 'Torn ledger page',
    card: 'TORN LEDGER',
    entry: 'A new line appeared in the admissions ledger: “Discharged by E. Voss.” Voss recognized his signature. He hadn’t written it.',
  },
} as const;

export type EvidenceId = keyof typeof evidence;
export const evidenceIds = ['photograph', 'boot', 'ledger'] as const satisfies readonly EvidenceId[];

// Minutes relative to midnight. The recorder stamped the ledger 20 minutes fast.
export const LEDGER_OFFSET = 20;
export type CaseFile = Record<EvidenceId, number>;
export const CASE_FILES: readonly CaseFile[] = [
  { photograph: -8, boot: 9, ledger: -3 },
  { photograph: 5, boot: -12, ledger: 1 },
  { photograph: 12, boot: 1, ledger: -7 },
];

export function stampTime(caseFile: CaseFile, id: EvidenceId) {
  const minutes = caseFile[id] + (id === 'ledger' ? LEDGER_OFFSET : 0);
  const hour = minutes < 0 ? '11' : '12';
  return `${hour}:${String((minutes + 60) % 60).padStart(2, '0')} ${minutes < 0 ? 'PM' : 'AM'}`;
}

export function timelineCode(caseFile: CaseFile) {
  return [...evidenceIds].sort((a, b) => caseFile[a] - caseFile[b]).map((id) => evidence[id].tag).join('');
}

export const autopsyInk = 'The body arrived at 11:30 PM. When I reached for the wrist tag, something under the sheet reached back. I sealed the north door after Pike found the prints.\n\nThe photograph and print report use hospital time. The ledger recorder runs 20 minutes fast. Subtract 20 minutes from its stamp, then enter the three evidence tag numbers from earliest to latest.\n\nIf you hear my voice on the other side of the door, remember: I sealed it from in here.';

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The sealed morgue exit', description: 'A steel door and the panel that controls its seal.' },
  { id: 'east', direction: 'East', name: 'Specimen storage', description: 'Cloudy jars, a specimen drawer, and Voss’s brass evidence locker.' },
  { id: 'south', direction: 'South', name: 'The examination table', description: 'The last patient still lies under a sheet.' },
  { id: 'west', direction: 'West', name: 'The evidence board', description: 'Three records are pinned to Coroner Voss’s case board.' },
];

export const objects: RoomObject[] = [
  { id: 'exit-lock', wallId: 'north', label: 'Timeline keypad', title: 'Timeline keypad', text: 'Enter the evidence tag numbers in chronological order.' },
  { id: 'newspaper', wallId: 'north', label: 'Hospital newspaper clipping', title: 'Storm cuts power to Blackwood', text: 'An overnight storm flooded Blackwood Hospital’s service entrance. Staff carried an unidentified patient to the basement morgue. By dawn, the hospital was empty. The basement door was still locked from the inside.' },
  { id: 'voss-note', wallId: 'east', label: 'Voss’s storage note', title: 'For whoever comes down here', text: 'I put my report in the brass locker. The key is in the specimen drawer below the jars. Hold the report under my lens: the ink looks like scratches until you bring it close. Follow the records on the west board. I can no longer trust what I remember.' },
  { id: 'specimen-cabinet', wallId: 'east', label: 'Specimen drawer', title: 'Specimen drawer', text: 'Voss left the brass locker key in this drawer.' },
  { id: 'evidence-case', wallId: 'east', label: 'Brass evidence locker', title: 'Brass evidence locker', text: 'Voss’s report is locked inside.' },
  { id: 'autopsy-page', wallId: 'east', label: 'Autopsy report', title: 'Voss’s autopsy report', text: 'Fine scratches run across the report. The coroner’s lens might bring them into focus.' },
  { id: 'sheet', wallId: 'south', label: 'Examination sheet', title: 'The sheet is cold but not empty', text: 'You lift a corner. A wrist tag marked UNKNOWN — 05 is tied to a hand turned palm-up. The linen is cold, but the fingertips have left five warm circles in the condensation. Voss’s lens rests on the instrument tray beside the table.' },
  { id: 'magnifying-lens', wallId: 'south', label: 'Coroner’s lens', title: 'Coroner’s lens', text: 'A small brass magnifier for reading the faint marks on Voss’s report.' },
  ...evidenceIds.map((id) => ({
    id, wallId: 'west', label: evidence[id].label, title: evidence[id].label, text: evidence[id].entry,
  })),
];

export const objective = 'Recover Coroner Elias Voss’s report and enter the evidence timeline to release the north door.';
export const hints = [
  'Open the specimen drawer on the east wall for the brass key. Use it on the locker beside the drawer.',
  'Pick up Voss’s lens on the south instrument tray, then click the report inside the open locker.',
  'Correct the ledger stamp as Voss describes. Enter the tag numbers from the west board, earliest event first. An 11 PM event comes before a 12 AM event.',
];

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
    entry: 'The gurney is empty. In the steel door’s reflection, someone is still on it.',
  },
  boot: {
    tag: '7',
    label: 'Muddy boot print',
    card: 'BOOT PRINT',
    entry: 'Nora Pike found wet prints leading from the gurney to the north door. None led in.',
  },
  ledger: {
    tag: '2',
    label: 'Torn ledger page',
    card: 'TORN LEDGER',
    entry: 'The ledger reads “Discharged by E. Voss.” It’s his signature. He didn’t write it.',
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

export const autopsyInk = '11:30 PM. The body grabbed my wrist. I sealed the north door from inside.\n\nWest board: subtract 20 minutes from the TORN LEDGER timestamp only, even if it goes back before midnight. Use the PHOTOGRAPH and BOOT PRINT times as written.\n\nEnter the three tag digits at the north keypad, earliest event first.';

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The sealed morgue exit', description: 'A steel door and the panel that controls its seal.' },
  { id: 'east', direction: 'East', name: 'Specimen storage', description: 'Cloudy jars, a specimen drawer, and Voss’s brass evidence locker.' },
  { id: 'south', direction: 'South', name: 'The examination table', description: 'The last patient still lies under a sheet.' },
  { id: 'west', direction: 'West', name: 'The evidence board', description: 'Three records are pinned to Coroner Voss’s case board.' },
];

export const objects: RoomObject[] = [
  { id: 'exit-lock', wallId: 'north', label: 'Timeline keypad', title: 'Timeline keypad', text: 'Enter the evidence tag numbers in chronological order.' },
  { id: 'newspaper', wallId: 'north', label: 'Hospital newspaper clipping', title: 'Storm cuts power to Blackwood', text: 'Staff took an unknown patient to the morgue during the flood. By dawn, Blackwood Hospital was empty. The basement was locked from inside.' },
  { id: 'voss-note', wallId: 'east', label: 'Voss’s storage note', title: 'For whoever comes down here', text: 'The specimen drawer below the jars holds the brass locker key. Use my lens on the report inside. Then check the west board.' },
  { id: 'specimen-cabinet', wallId: 'east', label: 'Specimen drawer', title: 'Specimen drawer', text: 'Voss left the brass locker key in this drawer.' },
  { id: 'evidence-case', wallId: 'east', label: 'Brass evidence locker', title: 'Brass evidence locker', text: 'Voss’s report is locked inside.' },
  { id: 'autopsy-page', wallId: 'east', label: 'Autopsy report', title: 'Voss’s autopsy report', text: 'Fine scratches run across the report. The coroner’s lens might bring them into focus.' },
  { id: 'sheet', wallId: 'south', label: 'Examination sheet', title: 'The sheet is cold but not empty', text: 'The wrist tag reads UNKNOWN — 05. Five warm prints stain the cold sheet. Voss’s lens is on the instrument tray beside the table.' },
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

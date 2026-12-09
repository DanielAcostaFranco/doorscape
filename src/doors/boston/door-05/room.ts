import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door: DanielDoor = {
  id: 'boston-05', themeId: 'boston', number: 5, name: 'The Morgue Timeline',
  roomId: 'boston-room-05', puzzleId: 'boston-room-05-puzzle', kind: 'mystery', difficulty: 3, playable: true,
};

export type EvidenceId = 'photograph' | 'boot' | 'ledger';
export interface CaseFile { id: string; order: EvidenceId[]; clues: Record<EvidenceId, string>; autopsyPage: string }

export const CASE_FILES: CaseFile[] = [
  { id: 'blackwood-11', order: ['photograph', 'boot', 'ledger'], clues: {
    photograph: 'The victim is alive. A mantel clock reads 11:40.', boot: 'Fresh mud covers the sole. The storm began at midnight.', ledger: 'The final entry is written in drying ink: 12:20.',
  }, autopsyPage: '11:40 — alive in the photograph. Midnight — storm and mud arrived. 12:20 — the final ledger ink was still drying.' },
  { id: 'blackwood-12', order: ['ledger', 'photograph', 'boot'], clues: {
    photograph: 'The clock behind the victim reads 11:55, before the storm.', boot: 'A wet print was logged at 12:18, after the storm crossed the grounds.', ledger: 'The coroner signed this page at 11:42. The ink is already dull.',
  }, autopsyPage: '11:42 — coroner signed the ledger. 11:55 — the victim was photographed. 12:18 — wet mud was logged at the door.' },
  { id: 'blackwood-13', order: ['boot', 'photograph', 'ledger'], clues: {
    photograph: 'The photograph was taken at 12:06, before the last entry.', boot: 'The first muddy print was found at 11:58, just after the storm began.', ledger: 'The last page was signed at 12:31, after both the print and photograph.',
  }, autopsyPage: '11:58 — storm mud entered the morgue. 12:06 — the photograph was taken. 12:31 — the last page was signed.' },
];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The sealed morgue exit', description: 'A steel door waits beneath a red thread tied around its handle.' },
  { id: 'east', direction: 'East', name: 'The specimen cabinet', description: 'Numbered drawers and cloudy jars line the cold wall.' },
  { id: 'south', direction: 'South', name: 'The examination table', description: 'A covered body rests beneath a flickering fluorescent lamp.' },
  { id: 'west', direction: 'West', name: 'The evidence board', description: 'Three clues wait beneath Coroner Voss\'s frightened handwriting.' },
];

export const objects: RoomObject[] = [
  { id: 'evidence-board', wallId: 'west', label: 'Evidence board', title: 'The evidence board', text: 'Red thread connects the case file to three pieces of evidence.' },
  { id: 'photograph', wallId: 'west', label: 'Instant photograph', title: 'The instant photograph', text: 'A silver-edged photograph with a timestamp hidden in the glare.' },
  { id: 'boot', wallId: 'west', label: 'Muddy boot record', title: 'The muddy boot record', text: 'A muddy print was logged beside a time written in red pencil.' },
  { id: 'ledger', wallId: 'west', label: 'Torn ledger page', title: 'The torn ledger page', text: 'The ink on the final entry has not completely dried.' },
  { id: 'magnifying-lens', wallId: 'south', label: 'Magnifying lens', title: 'The coroner\'s lens', text: 'The lens is warm, as if someone used it only moments ago.' },
  { id: 'specimen-cabinet', wallId: 'east', label: 'Specimen cabinet', title: 'The specimen cabinet', text: 'One drawer is marked VOSS. Its brass lock is scratched from the inside.' },
  { id: 'evidence-case', wallId: 'east', label: 'Evidence case', title: 'Voss\'s locked evidence case', text: 'A brass keyhole sits beneath a strip of dried red thread.' },
  { id: 'autopsy-page', wallId: 'south', label: 'Missing autopsy page', title: 'The missing autopsy page', text: 'The page is covered in cramped timestamps and a final warning.' },
  { id: 'clock', wallId: 'south', label: 'Wall clock', title: 'The wall clock', text: 'The second hand is stuck at forty seconds past the hour.' },
  { id: 'exit-lock', wallId: 'north', label: 'Timeline lock', title: 'The timeline lock', text: 'Three empty slots wait for the evidence in the order it happened.' },
];

export const objective = 'Recover Coroner Voss\'s missing autopsy page and reconstruct the final timeline.';
export const hints = [
  'The brass key is not in the evidence case. Search the specimen cabinet first.',
  'The lens reveals the timestamps Voss tried to hide on the autopsy page.',
  'Put the photograph, boot, and ledger in chronological order, then seal the timeline.',
];

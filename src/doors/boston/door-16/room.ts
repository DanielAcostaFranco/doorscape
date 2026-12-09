import { danielDoors, type DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door: DanielDoor = {
  id: 'boston-16',
  themeId: 'boston',
  number: 16,
  name: 'The Manor’s Last Witness',
  roomId: 'boston-room-16',
  puzzleId: 'boston-room-16-puzzle',
  prerequisiteDoorId: 'boston-15',
  difficulty: 4,
  kind: 'mystery',
  playable: true,
};
export const legacyDoor = danielDoors[15];

export const witnesses = [
  { id: 'ruth', name: 'Ruth Calder', role: 'Housekeeper', callSign: 'Lark', tone: '#88776c', hair: '#a7a099', clothes: '#52616a' },
  { id: 'felix', name: 'Felix Shaw', role: 'Groundskeeper', callSign: 'Rook', tone: '#a2785b', hair: '#47342e', clothes: '#665643' },
  { id: 'marian', name: 'Dr. Marian Reed', role: 'Physician', callSign: 'Heron', tone: '#795948', hair: '#392c32', clothes: '#644f60' },
] as const;
export type Witness = (typeof witnesses)[number];
export type WitnessId = Witness['id'];
export const portraitId = (id: WitnessId) => `portrait-${id}`;

export const evidence = [
  { id: 'coat', wall: 'east', label: 'Detective’s coat', event: 'Key handoff', before: 'The inside pocket is stitched shut. The note pinned to the collar reads “No key was issued.”',
    after: 'The stitches have come loose. A brass drawer key and Eleanor’s signed key receipt sit inside the pocket.' },
  { id: 'phone', wall: 'east', label: 'Broken telephone', event: 'Telephone call', before: 'The receiver rests on its cradle. The operator slip says “No call connected.”',
    after: 'The receiver hangs off its cradle. The carbon underneath the slip records a connected call. Eleanor asked the operator to keep the line open.' },
  { id: 'window', wall: 'south', label: 'Rain-covered window', event: 'Storm blackout', before: 'The curtains are open. A chalk mark on the sill reads “Lamps never failed.”',
    after: 'The curtain has shifted. A time-stamped watchman’s slip caught in the latch confirms the storm knocked out the lamps.' },
  { id: 'diary', wall: 'south', label: 'Bloodstained diary', event: 'Witness entry', before: 'The diary is shut. Someone has tied a note around it: “No one saw the passage open.”',
    after: 'The diary opens to a fresh entry. “I saw someone leave Eleanor’s study through the panel behind the portraits. I waited for their steps to fade before writing.”' },
] as const;
export type EvidenceId = (typeof evidence)[number]['id'];
export type EvidenceWall = (typeof evidence)[number]['wall'];
export const clockOptions = [1423, 1429, 1434, 1439, 1442, 1447, 1453, 1458] as const;
const diaryOffsets = [22, 26, 29] as const;

export function timeLabel(minutes: number) {
  const hours = Math.floor(minutes / 60) % 24;
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours >= 12 ? 'PM' : 'AM'}`;
}

export type ManorCase = {
  order: EvidenceId[];
  times: Record<EvidenceId, number>;
  witness: Witness;
  forgedWitness: Witness;
};

function shuffled<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeCase(random = Math.random): ManorCase {
  const [before, after, extra] = [
    shuffled(clockOptions.slice(0, 4), random)[0],
    shuffled(clockOptions.slice(4), random)[0],
    shuffled(clockOptions, random),
  ] as const;
  const [first, second, third] = [before, after, extra.find((time) => time !== before && time !== after)!]
    .sort((a, b) => a - b);
  const order = shuffled(['coat', 'phone', 'window'] as const, random);
  const times = { [order[0]]: first, [order[1]]: second, [order[2]]: third } as Record<Exclude<EvidenceId, 'diary'>, number>;
  const [witness, forgedWitness] = shuffled(witnesses, random);
  return {
    order: [...order, 'diary'],
    times: { ...times, diary: 1440 + diaryOffsets[Math.floor(random() * diaryOffsets.length)] },
    witness,
    forgedWitness,
  };
}

export function sameSequence<T>(actual: readonly T[], expected: readonly T[]) {
  return actual.length === expected.length && expected.every((value, i) => value === actual[i]);
}

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The sealed manor exit', description: 'Three clocks wait for the final hour.' },
  { id: 'east', direction: 'East', name: 'Eleanor’s study', description: 'Someone left in a hurry. The desk drawer is locked.' },
  { id: 'south', direction: 'South', name: 'The storm window', description: 'The sound of the rain is always the same.' },
  { id: 'west', direction: 'West', name: 'The portrait gallery', description: 'Three household witnesses and the detective’s working notes.' },
];

const extraObjects = [
  { id: 'clocks', wallId: 'north', label: 'Three-clock seal' },
  { id: 'drawer', wallId: 'east', label: 'Locked evidence drawer' },
  { id: 'notebook', wallId: 'west', label: 'Detective’s notebook' },
  { id: 'passage', wallId: 'west', label: 'Hidden study passage' },
  ...witnesses.map((witness) => ({ id: portraitId(witness.id), wallId: 'west', label: `${witness.name} portrait` })),
];

export const objects: RoomObject[] = [
  ...extraObjects,
  ...evidence.map(({ id, wall, label }) => ({ id, wallId: wall, label })),
].map((object) => ({ ...object, title: object.label, text: '' }));

export const objective = 'Name Eleanor Blackwood’s last witness and put the final hour back in order.';
export const hints = [
  'Visit the study and the storm window. The notebook records first impressions automatically. Turn away from each wall and return, then inspect its objects to log what changed.',
  'The changed coat contains a brass key. Open the study drawer and match the diary’s signature to the household call-sign list. The forged confession predates the diary.',
  'Sort all four events by their recovered times, with PM before AM. Set the three clocks to the times of the first three events in that order. Leave the witness entry on paper.',
];

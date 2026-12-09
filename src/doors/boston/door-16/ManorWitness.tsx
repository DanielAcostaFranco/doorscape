'use client';

import { useEffect, useState } from 'react';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { viewStore } from '@/game/rooms/daniel-theme/engine/store';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { OrderList } from '@/game/rooms/daniel-theme/widgets';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import { ManorScene } from './ManorScene';
import {
  clockOptions, door, evidence, hints, legacyDoor, makeCase, objects, objective, portraitId,
  sameSequence, timeLabel, walls, witnesses, type EvidenceId, type EvidenceWall, type WitnessId,
} from './room';

const brassKey = { id: 'drawer-key', label: 'Brass drawer key', icon: '🗝️' };
const items = { [brassKey.id]: brassKey };
const par: [number, number] = [270, 660];
const evidenceOrder = [
  ...evidence.map(({ id, event }) => ({ id, label: event })),
  { id: 'forgery', label: 'Forged statement' },
];
const clockNumbers = ['I', 'II', 'III'];

function useManorPasses() {
  const [passes, setPasses] = useState<Partial<Record<EvidenceWall, 'first' | 'return'>>>({});
  useEffect(() => {
    function activeWall() {
      const turn = viewStore.get().turn;
      return walls[((turn % walls.length) + walls.length) % walls.length].id;
    }
    let previous = activeWall();
    return viewStore.subscribe(() => {
      const next = activeWall();
      if (next === previous) return;
      const leaving = previous;
      previous = next;
      setPasses((current) => {
        const updated = { ...current };
        if (leaving === 'east' || leaving === 'south') updated[leaving] = 'return';
        if ((next === 'east' || next === 'south') && !current[next]) updated[next] = 'first';
        return updated;
      });
    });
  }, []);
  return passes;
}

function ManorRoom({ metadata }: { metadata: typeof door }) {
  const puzzle = usePuzzle(door.number, { door: metadata, items, par });
  const [manorCase] = useState(makeCase);
  const [initialOrder] = useState(() => {
    const firstFour = evidenceOrder.slice(0, 4);
    return sameSequence(firstFour.map(({ id }) => id), manorCase.order) ? [...firstFour].reverse() : firstFour;
  });
  const [logged, setLogged] = useState<EvidenceId[]>([]);
  const [keyTaken, setKeyTaken] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [witnessAccepted, setWitnessAccepted] = useState(false);
  const [wrongWitness, setWrongWitness] = useState<WitnessId | null>(null);
  const [timelineAccepted, setTimelineAccepted] = useState(false);
  const [clockTimes, setClockTimes] = useState<(number | null)[]>([null, null, null]);
  const [sealFeedback, setSealFeedback] = useState('');
  const passes = useManorPasses();
  const ready = logged.length === evidence.length && drawerOpen;

  function recordObservation(id: string) {
    const item = evidence.find((entry) => entry.id === id);
    if (item && passes[item.wall] === 'return') {
      setLogged((current) => current.includes(item.id) ? current : [...current, item.id]);
    }
    return false;
  }

  function takeKey() {
    if (!logged.includes('coat') || keyTaken) return;
    setKeyTaken(true);
    puzzle.addItem(brassKey.id);
  }

  function openDrawer(item: string) {
    if (item !== brassKey.id || drawerOpen || !puzzle.inventory.includes(item)) return false;
    setDrawerOpen(true);
    puzzle.removeItem(item);
    puzzle.select('drawer');
    sfx('metal');
    return true;
  }

  function nameWitness(id: WitnessId) {
    if (!ready || witnessAccepted) return;
    if (id === manorCase.witness.id) {
      setWitnessAccepted(true);
      setWrongWitness(null);
      sfx('unlock');
    } else {
      setWrongWitness(id);
      sfx('fail');
    }
  }

  function submitTimeline(order: string[]) {
    if (!witnessAccepted) return;
    if (sameSequence(order, manorCase.order)) {
      setTimelineAccepted(true);
      setSealFeedback('');
      sfx('unlock');
    } else {
      setSealFeedback('The clocks stopped. Check the recovered dates and put the PM entries before the AM entries.');
      sfx('fail');
    }
  }

  function testClocks() {
    if (!timelineAccepted || clockTimes.includes(null)) return;
    const expected = manorCase.order.slice(0, 3).map((id) => manorCase.times[id]);
    if (sameSequence(clockTimes, expected)) puzzle.solve();
    else {
      setSealFeedback('The seal held. Transfer the times of the first three events from the accepted timeline.');
      puzzle.fail('');
    }
  }

  const drawerRecords = (
    <>
      <p><strong>Household call signs</strong></p>
      <ul className={ui.orderList}>
        {witnesses.map(({ id, name, callSign }) => <li key={id}><span>{name}</span>{callSign}</li>)}
      </ul>
      <p><strong>Statement filed at {timeLabel(manorCase.times.diary - 60)}</strong></p>
      <p>“I, {manorCase.forgedWitness.name}, was the only witness. The passage stayed closed all night.”</p>
      {logged.includes('diary') && <p><strong>Detective’s annotation.</strong> Filed before the signed diary entry. The passage claim contradicts that entry.</p>}
      <p>The revolver is sealed in its evidence tray. Eleanor’s file records no shot heard.</p>
    </>
  );

  const widgets = {
    ...Object.fromEntries(evidence.map((item) => [item.id, () => (
      <>
        <p><strong>{item.label}</strong></p>
        {passes[item.wall] === 'return' ? (
          <>
            <p>{item.after}</p>
            <p><strong>{item.event} · {timeLabel(manorCase.times[item.id])}</strong></p>
            {item.id === 'diary' && <p>Signed <strong>{manorCase.witness.callSign}</strong>.</p>}
            {item.id === 'coat' && !keyTaken && (
              <button type="button" className={ui.primary} onClick={takeKey}>Take drawer key</button>
            )}
            {item.id === 'coat' && keyTaken && <p>The brass key has been collected.</p>}
          </>
        ) : (
          <><p>{item.before}</p><p>A first impression. Turn away and return to check it against the next pass.</p></>
        )}
      </>
    )])),
    drawer: () => drawerOpen ? drawerRecords : (
      <>
        <p>The evidence drawer has a brass lock. Eleanor’s key receipt belongs with the detective’s coat.</p>
        {puzzle.inventory.includes(brassKey.id) && (
          <button type="button" className={ui.primary} onClick={() => openDrawer(brassKey.id)}>Use brass key</button>
        )}
      </>
    ),
    notebook: () => (
      <>
        <p><strong>The detective’s notebook · {logged.length} of {evidence.length} memories logged</strong></p>
        <p>Eleanor Blackwood was killed here during the storm. Each time I turn away, the room changes. First impressions go in pencil. Keep the evidence verified on a second pass.</p>
        {evidence.map((item) => (
          <details key={item.id}>
            <summary>{item.event}{logged.includes(item.id) ? ` · ${timeLabel(manorCase.times[item.id])}` : ''}</summary>
            {passes[item.wall]
              ? <p>First pass — {logged.includes(item.id) ? <s>{item.before}</s> : item.before}</p>
              : <p>Visit the {item.wall} wall to record the first pass.</p>}
            {logged.includes(item.id) && (
              <p>Verified — {item.after}{item.id === 'diary' && ` Signed ${manorCase.witness.callSign}.`}</p>
            )}
          </details>
        ))}
        {drawerOpen && <details><summary>Evidence drawer records</summary>{drawerRecords}</details>}
        {witnessAccepted && <p role="status">{manorCase.witness.name} left the diary entry. The gallery passage is visible now. Reconstruct the four reliable events at the north seal.</p>}
        {ready && !witnessAccepted && <p>Match the diary’s signature to the call-sign list. Then name the witness using their portrait.</p>}
      </>
    ),
    passage: () => witnessAccepted ? (
      <>
        <p><strong>The hidden study passage</strong></p>
        <p>The passage runs behind the portrait wall and opens into Eleanor’s study. The dust is disturbed only once, leading from the study toward the gallery.</p>
        <p>{manorCase.witness.name} used this route after seeing Eleanor’s final entry. The forged statement was written to make the passage disappear from the case.</p>
      </>
    ) : <p>The portrait wall is sealed. The diary’s last witness must be identified before the passage can open.</p>,
    ...Object.fromEntries(witnesses.map((witness) => [portraitId(witness.id), () => (
      <>
        <p><strong>{witness.name}</strong> · {witness.role}</p>
        {!ready && <p>Log the four changed memories and open Eleanor’s evidence drawer to verify the diary’s signature.</p>}
        {ready && !witnessAccepted && (
          <button type="button" className={ui.primary} onClick={() => nameWitness(witness.id)}>Confirm as last witness</button>
        )}
        {wrongWitness === witness.id && <p role="status">The portrait stays dark. Recheck the diary signature and the drawer’s call-sign list.</p>}
        {witnessAccepted && witness.id === manorCase.witness.id && (
          <p role="status">The passage opens behind the portraits. The north seal is ready for the timeline.</p>
        )}
      </>
    )])),
    clocks: () => {
      if (!witnessAccepted) return <p>The seal will respond after you name the last witness in the portrait gallery.</p>;
      return (
        <>
          {timelineAccepted ? (
            <>
              <p>The witness entry stays on paper. Set clocks I–III to the times of the first three events.</p>
              {manorCase.order.slice(0, 3).map((id, i) => (
                <label key={id}>
                  <span>{clockNumbers[i]} · {evidence.find((item) => item.id === id)?.event} </span>
                  <select
                    className={ui.tile}
                    aria-label={`Clock ${i + 1} time`}
                    value={clockTimes[i] ?? ''}
                    onChange={(event) => {
                      const value = event.target.value;
                      setClockTimes((current) => current.map((time, index) => index === i ? (value === '' ? null : Number(value)) : time));
                      setSealFeedback('');
                      sfx('tick');
                    }}
                  >
                    <option value="">Set time</option>
                    {clockOptions.map((time) => <option key={time} value={time}>{timeLabel(time)}</option>)}
                  </select>
                </label>
              ))}
              <button type="button" className={ui.primary} disabled={clockTimes.includes(null)} onClick={testClocks}>Release the manor seal</button>
            </>
          ) : (
            <>
              <p>Arrange the four verified events from earliest to latest. Midnight starts the AM readings.</p>
              <OrderList items={initialOrder} button="Confirm timeline" onSubmit={submitTimeline} />
            </>
          )}
          {sealFeedback && <p role="status">{sealFeedback}</p>}
        </>
      );
    },
  };

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      par={par}
      successText={`${manorCase.witness.name}’s account is back on the record. The clocks tick past the final hour and the manor door opens.`}
      intercept={recordObservation}
      widgets={widgets}
      scene={
        <ManorScene
          eastChanged={passes.east === 'return'}
          southChanged={passes.south === 'return'}
          keyTaken={keyTaken}
          drawerOpen={drawerOpen}
          onUseKey={openDrawer}
          witness={witnessAccepted ? manorCase.witness.id : null}
          clockTimes={clockTimes}
          solved={puzzle.solved}
        />
      }
    />
  );
}

export function LegacyManorWitness() { return <ManorRoom metadata={legacyDoor} />; }
export default function ManorWitness() { return <ManorRoom metadata={door} />; }

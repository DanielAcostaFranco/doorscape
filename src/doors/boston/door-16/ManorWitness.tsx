'use client';

import { useEffect, useState } from 'react';
import { sfx } from '@/game/rooms/daniel-theme/engine/audio';
import { viewStore } from '@/game/rooms/daniel-theme/engine/store';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { OrderList, type OrderItem } from '@/game/rooms/daniel-theme/widgets';
import ui from '@/game/rooms/daniel-theme/ui.module.css';
import dossier from '../dossier.module.css';
import { ManorScene } from './ManorScene';
import {
  clockOptions, door, evidence, hints, legacyDoor, makeCase, objects, objective, portraitId,
  sameSequence, timeLabel, walls, witnesses, type EvidenceId, type EvidenceWall, type WitnessId,
} from './room';

const brassKey = { id: 'drawer-key', label: 'Brass drawer key', icon: '🗝️' };
const items = { [brassKey.id]: brassKey };
const par: [number, number] = [270, 660];
const timelineCards = evidence.map(({ id, event }) => ({ id, label: event }));
const clockNumbers = ['I', 'II', 'III'];
const evidenceByWall = [
  { wall: 'east', title: 'East · Study', location: 'east study', objects: 'coat and telephone' },
  { wall: 'south', title: 'South · Storm window', location: 'south wall', objects: 'window and diary' },
] as const;
type Observation = { first?: true; verified?: true };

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
  const [timelineOrder, setTimelineOrder] = useState<OrderItem[]>(() => {
    return sameSequence(timelineCards.map(({ id }) => id), manorCase.order) ? [...timelineCards].reverse() : [...timelineCards];
  });
  const [observations, setObservations] = useState<Partial<Record<EvidenceId, Observation>>>({});
  const [keyTaken, setKeyTaken] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [witnessAccepted, setWitnessAccepted] = useState(false);
  const [wrongWitness, setWrongWitness] = useState<WitnessId | null>(null);
  const [timelineAccepted, setTimelineAccepted] = useState(false);
  const [clockTimes, setClockTimes] = useState<(number | null)[]>([null, null, null]);
  const [sealFeedback, setSealFeedback] = useState('');
  const passes = useManorPasses();
  const logged = evidence.filter(({ id }) => observations[id]?.verified).map(({ id }) => id);
  const ready = logged.length === evidence.length && drawerOpen;

  function getNextStep() {
    for (const { wall, location, objects: labels } of evidenceByWall) {
      if (evidence.filter((item) => item.wall === wall).every((item) => logged.includes(item.id))) continue;
      if (!passes[wall]) return `Visit the ${location} and inspect the ${labels}.`;
      if (passes[wall] === 'first') return `After checking the ${labels}, face a different wall, then return to the ${location}.`;
      return `Inspect the changed ${labels} at the ${location} (${logged.length} of ${evidence.length} memories verified).`;
    }
    if (!keyTaken) return 'Return to the changed coat in the east study and select Take drawer key.';
    if (!drawerOpen) return 'Open the evidence drawer in the east study with the brass key. Read the household call signs inside.';
    if (!witnessAccepted) return 'Match the signed diary entry to the call-sign list, then confirm that person’s portrait on the west wall.';
    if (!timelineAccepted) return 'At the north clock seal, arrange the four verified events by time. The west notebook has the evidence.';
    return 'Set clocks I–III to the first three events’ times, then release the north seal.';
  }

  function recordObservation(id: string) {
    const item = evidence.find((entry) => entry.id === id);
    if (!item) return false;
    const pass = passes[item.wall] === 'return' ? 'verified' : 'first';
    setObservations((current) => current[item.id]?.[pass] ? current : {
      ...current,
      [item.id]: { ...current[item.id], [pass]: true },
    });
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
      setSealFeedback('The clocks stopped. Compare the verified event times. The 11 PM entries come before the 12 AM entries.');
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
      <h3 className={dossier.heading}>Household register</h3>
      <p>Call sign · Name on gallery portrait</p>
      <ul className={ui.orderList}>
        {witnesses.map(({ id, name, callSign }) => <li key={id}><span>{callSign}</span>{name}</li>)}
      </ul>
      <section className={dossier.record}>
        <small>Filed at {timeLabel(manorCase.times.diary - 60)}</small>
        <h3>Statement in the drawer</h3>
        <blockquote>“I, {manorCase.forgedWitness.name}, was the only witness. The passage stayed closed all night.”</blockquote>
        {logged.includes('diary') && <p>Filed before the signed diary. Its story about the passage contradicts that entry.</p>}
      </section>
      <p>Revolver sealed. The watchman heard no shot.</p>
    </>
  );

  const widgets = {
    ...Object.fromEntries(evidence.map((item) => [item.id, () => (
      <>
        <h3 className={dossier.heading}>{item.label}</h3>
        {passes[item.wall] === 'return' ? (
          <>
            <section className={dossier.record}>
              <small>{item.source}</small>
              <p>{item.after}</p>
              <dl className={dossier.fields}>
                <div><dt>{item.event}</dt><dd>{timeLabel(manorCase.times[item.id])}</dd></div>
                {item.id === 'diary' && <div><dt>Signed with call sign</dt><dd>{manorCase.witness.callSign}</dd></div>}
              </dl>
            </section>
            {item.id === 'coat' && !keyTaken && (
              <button type="button" className={ui.primary} onClick={takeKey}>Take drawer key</button>
            )}
            {item.id === 'coat' && keyTaken && <p>The brass key has been collected.</p>}
          </>
        ) : (
          <><p>{item.before}</p><p>First pass. Turn away, return, and inspect this again.</p></>
        )}
      </>
    )])),
    drawer: () => drawerOpen ? drawerRecords : (
      <>
        <p>Brass lock. Inspect the changed coat and select Take drawer key.</p>
        {puzzle.inventory.includes(brassKey.id) && (
          <button type="button" className={ui.primary} onClick={() => openDrawer(brassKey.id)}>Use brass key</button>
        )}
      </>
    ),
    notebook: () => (
      <>
        <section className={dossier.record}>
          <small>Blackwood inquest · {logged.length} of {evidence.length} records verified</small>
          <h3>The detective’s notebook</h3>
          <blockquote>Eleanor died during the storm. The statement was waiting when I arrived.</blockquote>
        </section>
        <p>Only changed evidence counts as verified.</p>
        {evidenceByWall.map(({ wall, title }) => (
          <section className={dossier.caseGroup} key={wall}>
            <h4>{title}</h4>
            {evidence.filter((item) => item.wall === wall).map((item) => {
              const observation = observations[item.id];
              const changed = passes[wall] === 'return';
              const status = observation?.verified ? `Verified · ${timeLabel(manorCase.times[item.id])}`
                : changed ? 'Recheck available' : observation?.first ? 'First look logged' : 'Unchecked';
              return (
                <details className={dossier.entry} key={item.id}>
                  <summary>{item.label} <span className={dossier.caseStatus}>· {status}</span></summary>
                  {observation?.first && (
                    <p><strong>First look.</strong> {observation.verified ? <s>{item.before}</s> : item.before}</p>
                  )}
                  {observation?.verified ? (
                    <p><strong>{item.event}.</strong> {item.after}{item.id === 'diary' && ` Signed ${manorCase.witness.callSign}.`}</p>
                  ) : (
                    <p>{changed ? 'Inspect the changed object to verify it.' : 'Inspect the object, then leave this wall and return for a second look.'}</p>
                  )}
                </details>
              );
            })}
          </section>
        ))}
        {drawerOpen && <details className={dossier.entry}><summary>Household register and drawer statement</summary>{drawerRecords}</details>}
        {witnessAccepted && <p role="status">{manorCase.witness.name} left the diary entry. The gallery passage is visible now. Reconstruct the four reliable events at the north seal.</p>}
        {ready && !witnessAccepted && <p>Match the diary’s signature to a call sign in the household register. Confirm the matching portrait here.</p>}
      </>
    ),
    passage: () => witnessAccepted ? (
      <section className={dossier.record}>
        <small>Blackwood inquest · passage inspection</small>
        <h3>The study passage</h3>
        <p>One trail leads from the study to the gallery. It backs up {manorCase.witness.name}’s diary and contradicts the drawer statement.</p>
      </section>
    ) : <p>The portrait wall is sealed. The diary’s last witness must be identified before the passage can open.</p>,
    ...Object.fromEntries(witnesses.map((witness) => [portraitId(witness.id), () => (
      <>
        <p><strong>{witness.name}</strong> · {witness.role}</p>
        {!ready && <p>{logged.length} of {evidence.length} changed memories verified. Check the notebook here for missing evidence, and open the east study drawer for the call-sign list.</p>}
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
      if (!witnessAccepted) return (
        <section className={dossier.record}>
          <h3>Three-clock seal</h3>
          <p>{ready ? 'Confirm the last witness in the west gallery to unlock the timeline.' : 'Open the detective’s notebook in the west gallery to see which evidence still needs checking.'}</p>
        </section>
      );
      return (
        <>
          <h3 className={dossier.heading}>{timelineAccepted ? 'Timeline accepted · Set the clocks' : 'Reconstruct the timeline'}</h3>
          <details className={dossier.entry}>
            <summary>Review the four verified event times</summary>
            <ul className={ui.orderList}>
              {evidence.map((item) => <li key={item.id}><span>{item.event}</span> {timeLabel(manorCase.times[item.id])}</li>)}
            </ul>
          </details>
          {timelineAccepted ? (
            <>
              <p>Copy the time of each of the first three events to its labeled clock. The fourth event stays in the timeline.</p>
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
              <p>Use the arrows to put the four verified events in time order, earliest at the top. Midnight (12:00 AM) begins the next day.</p>
              <OrderList items={timelineOrder} button="Confirm timeline" onSubmit={submitTimeline} onOrderChange={(order) => {
                setTimelineOrder(order);
                setSealFeedback('');
              }} />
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
      nextStep={getNextStep()}
      hints={hints}
      par={par}
      successText={`${manorCase.witness.name}’s account is back on the record. In the gallery, the passage panel stays open. Someone will have to explain it in daylight.`}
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
          opened={puzzle.opened}
        />
      }
    />
  );
}

export function LegacyManorWitness() { return <ManorRoom metadata={legacyDoor} />; }
export default function ManorWitness() { return <ManorRoom metadata={door} />; }

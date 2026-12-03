import { Fragment, useState } from 'react'
import { Choice, Panel } from '../Prose'

/**
 * Interactive figure: a newer thread taking a slot when all 8 are full (PR #1). Three frames:
 * before, while the new tab opens, after. Toggle the first version (victim closed up front)
 * against the fix (victim's slot pledged, swap committed only once the new tab has opened), and
 * whether the new tab's open succeeds. The first version plus a failed open is the bug: the
 * victim dies for nothing.
 */

type Owner = 'A' | 'B' | 'C' | 'D'
type Slot = { owner: Owner | null; state?: 'pledged' | 'closed' }

type Version = 'first' | 'fixed'
type Outcome = 'opens' | 'fails'

const TONE: Record<Owner, string> = {
  A: 'bg-neutral-300 text-neutral-800',
  B: 'bg-[rgb(196_162_122)] text-neutral-900',
  C: 'bg-neutral-700 text-white',
  D: 'bg-[rgb(150_110_70)] text-white',
}

// Thread A is the oldest; slot 0 is its least recently used idle surface, the one that gets taken.
const START: Owner[] = ['A', 'A', 'A', 'B', 'B', 'B', 'C', 'C']

function frames(version: Version, outcome: Outcome): { title: string; slots: Slot[]; note: string }[] {
  const base = START.map((owner): Slot => ({ owner }))
  const with0 = (slot: Slot) => [slot, ...base.slice(1)]
  const during =
    version === 'first'
      ? { slots: with0({ owner: null, state: 'closed' }), note: 'A’s surface is closed right away.' }
      : { slots: with0({ owner: 'A', state: 'pledged' }), note: 'A’s slot is pledged. Nothing is closed; its calls wait.' }
  const after =
    outcome === 'opens'
      ? {
          slots: with0({ owner: 'D' }),
          note:
            version === 'first'
              ? 'D’s tab takes the slot.'
              : 'The swap commits. A’s next call gets held: preempted, and nothing was sent.',
        }
      : version === 'first'
        ? { slots: with0({ owner: null, state: 'closed' }), note: 'D’s open failed, and A’s surface died for nothing.' }
        : { slots: base, note: 'D’s open failed. The pledge is dropped and A carries on untouched.' }
  return [
    { title: 'Before', slots: base, note: 'All 8 slots are taken. Newer thread D opens a tab.' },
    { title: 'While D’s tab opens', ...during },
    { title: outcome === 'opens' ? 'D’s tab opened' : 'D’s tab failed to open', ...after },
  ]
}

function Cell({ slot }: { slot: Slot }) {
  if (!slot.owner)
    return (
      <span className="flex aspect-square items-center justify-center rounded-md border border-dashed border-neutral-900/25 text-[10px] text-neutral-400">
        empty
      </span>
    )
  return (
    <span
      className={`flex aspect-square items-center justify-center rounded-md text-xs ${TONE[slot.owner]} ${
        slot.state === 'pledged' ? 'ring-2 ring-[rgb(150_110_70)] ring-offset-2 ring-offset-white' : ''
      }`}
    >
      {slot.owner}
    </span>
  )
}

function SlotTakeover() {
  const [version, setVersion] = useState<Version>('fixed')
  const [outcome, setOutcome] = useState<Outcome>('fails')
  const shown = frames(version, outcome)
  const bad = version === 'first' && outcome === 'fails'

  return (
    <Panel>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
        <Choice
          label="Which version"
          value={version}
          onChange={setVersion}
          options={[
            { value: 'first', label: 'First version' },
            { value: 'fixed', label: 'The fix' },
          ]}
        />
        <Choice
          label="Does D's tab open?"
          value={outcome}
          onChange={setOutcome}
          options={[
            { value: 'opens', label: 'D’s tab opens' },
            { value: 'fails', label: 'D’s tab fails' },
          ]}
        />
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:gap-2">
        {shown.map((f, i) => (
          <Fragment key={f.title}>
            {i > 0 && (
              <span aria-hidden className="hidden self-center pb-10 text-neutral-400 sm:block">
                →
              </span>
            )}
            <div>
              <div className="text-xs text-neutral-900">{f.title}</div>
              <div
                className="mt-2 grid max-w-[11rem] grid-cols-4 gap-1.5"
                role="img"
                aria-label={`Slots: ${f.slots.map((s) => (s.owner ? `${s.owner}${s.state === 'pledged' ? ' (pledged)' : ''}` : 'empty')).join(', ')}`}
              >
                {f.slots.map((s, j) => (
                  <Cell key={j} slot={s} />
                ))}
              </div>
              <p className={`mt-2 text-xs leading-5 ${bad && i === 2 ? 'text-[rgb(130_92_55)]' : 'text-neutral-600'}`}>{f.note}</p>
            </div>
          </Fragment>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-900/10 pt-3 text-xs text-neutral-600">
        {(['A', 'B', 'C', 'D'] as Owner[]).map((o) => (
          <span key={o} className="flex items-center gap-1.5">
            <span className={`inline-block h-2.5 w-2.5 rounded-[2px] ${TONE[o].split(' ')[0]}`} />
            Thread {o}
            {o === 'A' ? ' (oldest)' : o === 'D' ? ' (newest)' : ''}
          </span>
        ))}
      </div>
    </Panel>
  )
}

export default SlotTakeover

import { useState } from 'react'
import { Choice, Panel } from '../Prose'

/**
 * Interactive figure: what the daemon does with one click (a surface_act; `wait` skips to observing). Pick a scenario and
 * the steps light up as passed, failed (where the call stops) or skipped. The results shown
 * use the daemon's wording (src/daemon/steps.ts), trimmed; the ok result elides the view body.
 */

const STEPS: { title: string; detail: string }[] = [
  { title: '`seen` is the latest view', detail: 'A string comparison. No screen access yet.' },
  { title: 'Plan against that view', detail: 'Resolve the ref (e4 for Details, e9 for Send) to the element the model saw.' },
  { title: 'Policy check', detail: 'Commit words, allowed sites, blocked addresses.' },
  { title: 'Wait for the screen', detail: 'Only the keys this surface needs; up to 30\u00a0s in line. Once granted, getting ready, checking and clicking share 3\u00a0s.' },
  { title: 'Verify, live', detail: 'Same element, same role and name, nothing on top of its centre.' },
  { title: 'Send the input', detail: 'At most once. Never retried.' },
  { title: 'Settle, then look', detail: 'The lease relaxes: it keeps the screen only until someone else needs it. Then a fresh view.' },
]

/** Index of 'Send the input': a call that stops before it sent nothing. */
const SEND_STEP = 5

type Scenario = {
  id: string
  label: string
  /** Index of the step where the call stops; STEPS.length means every step passed. */
  stopsAt: number
  result: string
}

const SCENARIOS: Scenario[] = [
  {
    id: 'ok',
    label: 'Click “Details”',
    stopsAt: STEPS.length,
    result: 'status: ok\nview: 8b84dcf2.1.3\n(the next view: image and outline)',
  },
  {
    id: 'old',
    label: 'Cite an old view',
    stopsAt: 0,
    result:
      'status: stale\nwhy: seen is not the latest view for this surface; decide again from this view\nview: 8b84dcf2.1.3',
  },
  {
    id: 'moved',
    label: 'A banner covers Details',
    stopsAt: 4,
    result: 'status: stale\nwhy: target_covered\nview: 8b84dcf2.1.3   (nothing was sent)',
  },
  {
    id: 'send',
    label: 'Click “Send”',
    stopsAt: 2,
    result:
      'status: held\nreason: needs_approval\ndetail: click button "Send"; waiting for James. Nothing was sent; look later to see the outcome',
  },
]

function Inline({ text }: { text: string }) {
  // Render `code` spans inside step titles.
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith('`') ? (
          <code key={i} className="font-mono text-[0.9em]">
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  )
}

function ActPipeline() {
  const [id, setId] = useState('ok')
  const scenario = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]!

  return (
    <Panel>
      <Choice label="Scenario" value={id} onChange={setId} options={SCENARIOS.map((s) => ({ value: s.id, label: s.label }))} />

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <ol className="space-y-1">
          {STEPS.map((step, i) => {
            const state = i < scenario.stopsAt ? 'pass' : i === scenario.stopsAt ? 'stop' : 'skip'
            return (
              <li
                key={step.title}
                className={`grid grid-cols-[1.5rem_1fr] gap-2 rounded-md px-2 py-1.5 transition-[opacity,background-color] duration-300 motion-reduce:transition-none ${
                  state === 'stop' ? 'bg-[rgb(196_162_122/0.25)]' : ''
                } ${state === 'skip' ? 'opacity-35' : ''}`}
              >
                <span
                  aria-hidden
                  className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full text-[11px] ${
                    state === 'pass'
                      ? 'bg-neutral-900 text-white'
                      : state === 'stop'
                        ? 'bg-[rgb(150_110_70)] text-white'
                        : 'border border-neutral-900/20 text-neutral-500'
                  }`}
                >
                  {state === 'pass' ? '✓' : state === 'stop' ? '!' : i + 1}
                </span>
                <span>
                  <span className="block text-sm leading-6 text-neutral-900">
                    <Inline text={step.title} />
                    <span className="sr-only">
                      {state === 'pass' ? ' (passed)' : state === 'stop' ? ' (stops here)' : ' (not reached)'}
                    </span>
                  </span>
                  <span className="block text-xs leading-5 text-neutral-500">{step.detail}</span>
                </span>
              </li>
            )
          })}
        </ol>

        <div className="min-w-0 self-start">
          <div className="mb-1.5 text-xs text-neutral-500">What the agent gets back</div>
          <pre
            aria-live="polite"
            className="rounded-lg bg-neutral-900 p-3.5 font-mono text-[12px] leading-5 break-words whitespace-pre-wrap text-neutral-100"
          >
            {scenario.result}
          </pre>
          <p className="mt-3 text-xs leading-5 text-neutral-500">
            {scenario.stopsAt < SEND_STEP
              ? 'The call stopped before any input went out.'
              : 'One click was sent. The agent gets the next view in the same call.'}
          </p>
        </div>
      </div>
    </Panel>
  )
}

export default ActPipeline

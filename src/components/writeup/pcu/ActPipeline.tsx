import { useState } from 'react'

/**
 * Interactive figure: what the daemon does with one surface_act call. Pick a scenario and
 * the steps light up as passed, failed (where the call stops) or skipped. The results shown
 * are the daemon's real wording, trimmed.
 */

const STEPS: { title: string; detail: string }[] = [
  { title: '`seen` is the latest view', detail: 'A string comparison. No screen access yet.' },
  { title: 'Plan against that view', detail: 'Resolve e9 to the element the model actually saw.' },
  { title: 'Policy check', detail: 'Commit words, allowed origins, denied apps.' },
  { title: 'Wait for the screen', detail: 'Only the keys this surface needs, with a 3 s deadline.' },
  { title: 'Verify, live', detail: 'Same element, same role and name, still on top at its centre.' },
  { title: 'Send the input', detail: 'At most once. Never retried.' },
  { title: 'Settle, then look', detail: 'The page settles without holding the screen, then a fresh view.' },
]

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
    result: 'status: ok\nview: 8b84dcf2.1.3\ntitle: Order 1042 · Details',
  },
  {
    id: 'old',
    label: 'Cite an old view',
    stopsAt: 0,
    result:
      'status: stale\nwhy: seen is not the latest view for this surface;\n     decide again from this view\nview: 8b84dcf2.1.3',
  },
  {
    id: 'moved',
    label: 'Banner covers the button',
    stopsAt: 4,
    result: 'status: stale\nwhy: target_covered\nview: 8b84dcf2.1.3   (nothing was sent)',
  },
  {
    id: 'send',
    label: 'Click “Send”',
    stopsAt: 2,
    result:
      'status: held\nreason: needs_approval\ndetail: click button "Send"; waiting for James.\n        Nothing was sent; look later to see the outcome',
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
  const scenario = SCENARIOS.find((s) => s.id === id)!

  return (
    <div className="rounded-xl border border-neutral-900/10 bg-white/55 p-4 sm:p-5">
      <div role="radiogroup" aria-label="Scenario" className="flex flex-wrap gap-1.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === id}
            onClick={() => setId(s.id)}
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              s.id === id
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-900/15 text-neutral-700 hover:border-neutral-900/40'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
        <ol className="space-y-1">
          {STEPS.map((step, i) => {
            const state = i < scenario.stopsAt ? 'pass' : i === scenario.stopsAt ? 'stop' : 'skip'
            return (
              <li
                key={step.title}
                className={`grid grid-cols-[1.5rem_1fr] gap-2 rounded-md px-2 py-1.5 transition-[opacity,background-color] duration-300 ${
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

        <div className="self-start">
          <div className="mb-1.5 text-xs text-neutral-500">What the agent gets back</div>
          <pre
            aria-live="polite"
            className="overflow-x-auto rounded-lg bg-neutral-900 p-3.5 font-mono text-[12px] leading-5 text-neutral-100"
          >
            {scenario.result}
          </pre>
          <p className="mt-3 text-xs leading-5 text-neutral-500">
            {scenario.stopsAt < 5
              ? 'The call stopped before any input went out.'
              : 'One click was sent. The agent gets the next view in the same call.'}
          </p>
        </div>
      </div>
    </div>
  )
}

export default ActPipeline

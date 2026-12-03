import { useState } from 'react'
import { Choice, Panel } from '../Prose'

/**
 * Interactive figure: how long one step keeps the screen to itself under two designs, drawn to
 * the same scale as StepAnatomy (thinking 5.5 s, click 0.5 s, settling 1 s, screenshot 0.4 s).
 *
 *  - Lock: the literal proposal in design.md "Alternatives considered". The agent acquires the
 *    screen, looks, thinks, acts and releases, so the hold spans the thinking.
 *  - Lease: the chosen design. Only the daemon reserves the screen, for the click and for the
 *    screenshot, each with a deadline (3 s and 2 s).
 *
 * The "crash" toggle shows the difference that matters most: a lock held by an agent that dies
 * is never released; a lease never covers the thinking, so there is nothing to strand.
 */

const STEP = [
  { kind: 'think', s: 5.5 },
  { kind: 'click', s: 0.5 },
  { kind: 'settle', s: 1 },
  { kind: 'shot', s: 0.4 },
] as const
const TOTAL = STEP.reduce((sum, p) => sum + p.s, 0)

type Mode = 'normal' | 'crash'

function Lane({
  title,
  held,
  crashed,
  note,
}: {
  title: string
  /** Which parts of the step hold the screen. */
  held: (kind: (typeof STEP)[number]['kind']) => boolean
  crashed: boolean
  note: string
}) {
  // After a crash in the thinking, nothing after it happens.
  const parts = STEP.map((p, i) => ({ ...p, gone: crashed && i > 0, on: !(crashed && i > 0) && held(p.kind) }))
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-neutral-900">{title}</span>
        <span aria-hidden className="text-xs text-neutral-500 tabular-nums">
          {note}
        </span>
      </div>
      <div className="relative mt-2 flex h-7 gap-[2px]">
        {parts.map((p, i) => (
          <div
            key={p.kind}
            style={{ flexGrow: p.s, flexBasis: 0 }}
            className={`relative h-full rounded-[4px] transition-colors duration-300 motion-reduce:transition-none ${
              p.gone ? 'border border-dashed border-neutral-900/15' : p.on ? 'bg-neutral-900' : 'bg-neutral-900/[0.07]'
            }`}
          >
            {i === 0 && crashed && (
              <span className="absolute top-1/2 right-1.5 -translate-y-1/2 text-xs text-[rgb(196_162_122)]" aria-hidden>
                ✕
              </span>
            )}
          </div>
        ))}
      </div>
      <span className="sr-only">
        {title}: {note}.
      </span>
    </div>
  )
}

function LockVsLease() {
  const [mode, setMode] = useState<Mode>('normal')
  const crashed = mode === 'crash'
  return (
    <Panel>
      <Choice
        label="What the agent does"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'normal', label: 'Normal step' },
          { value: 'crash', label: 'Agent crashes while thinking' },
        ]}
      />

      <div className="mt-5 space-y-5">
        <Lane
          title="Agent holds a lock"
          held={() => true}
          crashed={crashed}
          note={crashed ? 'held forever' : `${TOTAL.toFixed(1)} s held`}
        />
        <Lane
          title="Daemon holds short leases"
          held={(k) => k === 'click' || k === 'shot'}
          crashed={crashed}
          note={crashed ? 'nothing held' : '0.9 s held'}
        />
      </div>

      <div className="mt-2 flex text-[11px] text-neutral-500" aria-hidden>
        {STEP.map((p) => (
          <span
            key={p.kind}
            style={{ flexGrow: p.s, flexBasis: 0 }}
            className={`truncate pl-0.5 ${p.kind === 'click' || p.kind === 'shot' ? 'invisible sm:visible' : ''}`}
          >
            {p.kind === 'think' ? 'thinking' : p.kind === 'click' ? 'click' : p.kind === 'settle' ? 'settle' : 'shot'}
          </span>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-900/10 pt-3 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px] bg-neutral-900" /> screen reserved, nobody else can use it
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px] bg-neutral-900/[0.07]" /> screen free for others
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-neutral-600" aria-live="polite">
        {crashed
          ? 'With a lock, a dead agent strands the screen and every other agent waits. With leases the agent never held anything, so the others carry on.'
          : 'With a lock, the screen is reserved for the whole step, thinking included. With leases, only for the click and the screenshot.'}
      </p>
    </Panel>
  )
}

export default LockVsLease

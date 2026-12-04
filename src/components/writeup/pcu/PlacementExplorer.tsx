import { useState } from 'react'
import { Choice, Panel } from '../Prose'

/**
 * Interactive figure: the Chrome placement table from docs/design.md ("Chrome: reaching the real
 * profile"). Pick what spike S1 might find; the drawing shows where four agent tabs would live,
 * and the readout shows the one thing that changes in code, what need() returns.
 */

type Outcome = {
  id: string
  label: string
  finding: string
  placement: string
  need: string
  /** Windows to draw: how many tabs each holds. */
  windows: number[]
  parallel: boolean
}

const OUTCOMES: Outcome[] = [
  {
    id: 'hidden',
    label: 'Hidden tabs work',
    finding: 'Hidden tabs accept clicks and screenshots.',
    placement: 'All tabs in one agent window',
    need: '{}',
    windows: [4],
    parallel: true,
  },
  {
    id: 'active',
    label: 'Active tab only',
    finding: 'Only the active tab of a window works, even if the window is covered.',
    placement: 'One agent window per tab',
    need: '{}',
    windows: [1, 1, 1, 1],
    parallel: true,
  },
  {
    id: 'capped',
    label: 'Active tab, few windows',
    finding: 'Same, but the number of windows is capped.',
    placement: 'Several tabs per window',
    need: '{window:W}',
    windows: [2, 2],
    parallel: false,
  },
  {
    id: 'front',
    label: 'Front window only',
    finding: 'The window must be in front of everything.',
    placement: 'One agent window, in front',
    need: '{foreground, window:W}',
    windows: [4],
    parallel: false,
  },
]

/** A tiny Chrome window with `tabs` tabs; `live` tabs can be driven right now. */
function MiniWindow({ tabs, live, front }: { tabs: number; live: number; front: boolean }) {
  return (
    <div
      className={`w-full max-w-[9.5rem] rounded-md border bg-white ${
        front ? 'border-neutral-900/40 shadow-[0_4px_14px_-6px_rgb(0_0_0/0.35)]' : 'border-neutral-900/15'
      }`}
    >
      <div className="flex gap-0.5 border-b border-neutral-900/10 px-1 pt-1">
        {Array.from({ length: tabs }, (_, i) => (
          <span
            key={i}
            className={`h-2.5 flex-1 rounded-t-[3px] ${i < live ? 'bg-[rgb(150_110_70)]' : 'bg-neutral-900/10'}`}
          />
        ))}
      </div>
      <div className="h-10 bg-neutral-50" />
    </div>
  )
}

function PlacementExplorer() {
  const [id, setId] = useState('hidden')
  const o = OUTCOMES.find((x) => x.id === id) ?? OUTCOMES[0]!
  const live = (tabs: number) => (o.id === 'hidden' ? tabs : 1)

  return (
    <Panel>
      <div className="mb-2 text-xs text-neutral-500">If spike S1 finds…</div>
      <Choice label="What spike S1 finds" value={id} onChange={setId} options={OUTCOMES.map((x) => ({ value: x.id, label: x.label }))} />

      <div className="mt-5 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div
          role="img"
          aria-label={`${o.placement}: ${o.windows.length} agent window${o.windows.length > 1 ? 's' : ''} holding four tabs.`}
          className="flex min-h-36 flex-wrap content-center items-center justify-center gap-2 rounded-lg bg-neutral-900/[0.03] p-3"
        >
          {o.windows.map((tabs, i) => (
            <div key={`${o.id}-${i}`} className={o.windows.length === 4 ? 'w-[calc(50%-0.25rem)]' : 'w-full max-w-[9.5rem]'}>
              <MiniWindow tabs={tabs} live={live(tabs)} front={o.id === 'front'} />
            </div>
          ))}
        </div>

        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-neutral-500">Finding</dt>
            <dd className="text-neutral-800">{o.finding}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Where the tabs go</dt>
            <dd className="text-neutral-800">{o.placement}</dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">What the Chrome backend’s need() returns</dt>
            <dd>
              <code className="rounded bg-neutral-900 px-1.5 py-0.5 font-mono text-[12.5px] text-white">{o.need}</code>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-neutral-500">Result</dt>
            <dd className={o.parallel ? 'text-neutral-900' : 'text-[rgb(130_92_55)]'}>
              {o.parallel
                ? 'Every tab runs fully in parallel.'
                : o.id === 'front'
                  ? 'Every tab takes turns for the real front window, the same one I use.'
                  : 'Tabs that share a window take turns.'}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-900/10 pt-3 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px] bg-[rgb(150_110_70)]" /> tab that can be driven now
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px] bg-neutral-900/10" /> tab waiting for its turn
        </span>
      </div>
    </Panel>
  )
}

export default PlacementExplorer

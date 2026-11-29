import { useMemo, useState } from 'react'

/**
 * Interactive figure: N agents sharing one screen, taking turns.
 *
 * A small discrete-event simulation with the write-up's timings: think 3-8 s, click 0.5 s on
 * the screen, settle 0.5-1.5 s off the screen, screenshot 0.4 s on the screen. The screen
 * serves requests in the order they arrive (completion order), one at a time. A seeded RNG
 * gives each agent the same think times whatever N is, so lane 1 never changes.
 */

const WINDOW_S = 24
const COUNTS = [1, 2, 4, 8] as const

type Kind = 'think' | 'wait' | 'click' | 'settle' | 'shot'
type Segment = { kind: Kind; start: number; end: number }

/** mulberry32: tiny deterministic PRNG. */
function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function simulate(n: number) {
  const lanes: Segment[][] = Array.from({ length: n }, () => [])
  const screen: { kind: 'click' | 'shot'; start: number; end: number }[] = []
  const rand = Array.from({ length: n }, (_, i) => rng(0x9e3779b1 + i * 7919))
  const between = (r: () => number, lo: number, hi: number) => lo + (hi - lo) * r()

  // Each agent starts thinking at t=0 (staggered slightly) and then asks for the screen.
  const pending = lanes.map((lane, i) => {
    const start = i * 0.35
    const end = start + between(rand[i]!, 3, 8)
    lane.push({ kind: 'think', start, end })
    return { at: end, op: 'click' as 'click' | 'shot' }
  })

  let screenFree = 0
  let steps = 0
  for (;;) {
    // Next request by arrival time (ties: lower agent index). That's completion order.
    let i = -1
    for (let j = 0; j < n; j++) if (i < 0 || pending[j]!.at < pending[i]!.at) i = j
    const req = pending[i]!
    if (req.at >= WINDOW_S) break

    const lane = lanes[i]!
    const start = Math.max(req.at, screenFree)
    if (start > req.at) lane.push({ kind: 'wait', start: req.at, end: start })
    const dur = req.op === 'click' ? 0.5 : 0.4
    const end = start + dur
    lane.push({ kind: req.op, start, end })
    screen.push({ kind: req.op, start, end })
    screenFree = end

    if (req.op === 'click') {
      // Settle off the screen, then ask for it again for the screenshot.
      const settled = end + between(rand[i]!, 0.5, 1.5)
      lane.push({ kind: 'settle', start: end, end: settled })
      pending[i] = { at: settled, op: 'shot' }
    } else {
      if (end <= WINDOW_S) steps++
      const thought = end + between(rand[i]!, 3, 8)
      lane.push({ kind: 'think', start: end, end: thought })
      pending[i] = { at: thought, op: 'click' }
    }
  }

  const busy = screen.reduce((sum, s) => sum + Math.max(0, Math.min(s.end, WINDOW_S) - s.start), 0)
  return { lanes, screen, steps, busy: busy / WINDOW_S }
}

const SEGMENT_CLASS: Record<Kind, string> = {
  think: 'bg-neutral-900/[0.07]',
  wait: 'border border-dashed border-neutral-900/30',
  click: 'bg-neutral-900',
  settle: 'bg-[rgb(196_162_122/0.5)]',
  shot: 'bg-[rgb(150_110_70)]',
}

const LEGEND: { kind: Kind; label: string }[] = [
  { kind: 'think', label: 'thinking' },
  { kind: 'wait', label: 'waiting for the screen' },
  { kind: 'click', label: 'click' },
  { kind: 'settle', label: 'page settling' },
  { kind: 'shot', label: 'screenshot' },
]

function Bar({ seg }: { seg: { kind: Kind; start: number; end: number } }) {
  const left = (seg.start / WINDOW_S) * 100
  const width = (Math.min(seg.end, WINDOW_S) - seg.start) / WINDOW_S * 100
  if (width <= 0) return null
  return (
    <div
      className={`absolute inset-y-0 rounded-[3px] ${SEGMENT_CLASS[seg.kind]}`}
      style={{ left: `${left}%`, width: `max(${width}%, 2px)` }}
    />
  )
}

function ThinkTimeline() {
  const [n, setN] = useState<(typeof COUNTS)[number]>(4)
  const run = useMemo(() => simulate(n), [n])
  const solo = useMemo(() => simulate(1), [])

  return (
    <div className="rounded-xl border border-neutral-900/10 bg-white/55 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span id="pcu-agent-count" className="text-sm text-neutral-600">
            Agents
          </span>
          <div
            role="radiogroup"
            aria-labelledby="pcu-agent-count"
            className="flex gap-1 rounded-lg bg-neutral-900/[0.05] p-1"
          >
            {COUNTS.map((count) => (
              <button
                key={count}
                type="button"
                role="radio"
                aria-checked={n === count}
                onClick={() => setN(count)}
                className={`min-w-9 rounded-md px-3 py-1 text-sm tabular-nums transition-colors ${
                  n === count ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>
        <p className="text-sm tabular-nums text-neutral-600" aria-live="polite">
          <span className="text-neutral-900">{run.steps}</span> steps in {WINDOW_S} s
          {n > 1 && <> ({(run.steps / Math.max(1, solo.steps)).toFixed(1)}x)</>} · screen busy{' '}
          <span className="text-neutral-900">{Math.round(run.busy * 100)}%</span>
        </p>
      </div>

      {/* key remounts the lanes so the sweep replays when N changes */}
      <div key={n} className="pcu-sweep mt-5 space-y-1.5">
        {run.lanes.map((lane, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="w-14 shrink-0 text-xs text-neutral-500">agent {i + 1}</span>
            <div className="relative h-4 flex-1">
              {lane.map((seg, j) => (
                <Bar key={j} seg={seg} />
              ))}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-3 pt-2">
          <span className="w-14 shrink-0 text-xs font-medium text-neutral-800">screen</span>
          <div className="relative h-4 flex-1 rounded-[3px] bg-neutral-900/[0.03]">
            {run.screen.map((seg, j) => (
              <Bar key={j} seg={seg} />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <span className="w-14 shrink-0" />
        <div className="flex flex-1 justify-between text-[11px] tabular-nums text-neutral-400">
          {[0, 6, 12, 18, 24].map((t) => (
            <span key={t}>{t}s</span>
          ))}
        </div>
      </div>

      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600">
        {LEGEND.map(({ kind, label }) => (
          <li key={kind} className="flex items-center gap-1.5">
            <span className={`inline-block h-2.5 w-4 rounded-[2px] ${SEGMENT_CLASS[kind]}`} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default ThinkTimeline

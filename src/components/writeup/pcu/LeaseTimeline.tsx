import { useState } from 'react'
import { Panel } from '../Prose'

/**
 * Figure: two agents taking turns for one window's active-tab slot, from the design doc's
 * worked example. Each step has two short exclusive sections (act, then observe) with the
 * page settling in between. While settling, the holder's lease is "relaxed": it keeps the slot
 * only until someone else asks for it. The agent rows show what each agent is doing (settling
 * holds nothing on its own); the slot row shows who holds the slot, firm or relaxed.
 */

const END_S = 2.5

type Mode = 'firm' | 'relaxed' | 'settle' | 'wait'
type Seg = { start: number; end: number; mode: Mode; who: 1 | 3; label?: string }

const ROWS: { name: string; segs: Seg[] }[] = [
  {
    name: 'agent 1',
    segs: [
      { start: 0, end: 0.5, mode: 'firm', who: 1, label: 'act' },
      { start: 0.5, end: 1.5, mode: 'settle', who: 1, label: 'settle' },
      { start: 1.5, end: 1.9, mode: 'firm', who: 1, label: 'look' },
    ],
  },
  {
    name: 'agent 3',
    segs: [
      { start: 0.2, end: 0.5, mode: 'wait', who: 3 },
      { start: 0.5, end: 1.0, mode: 'firm', who: 3, label: 'act' },
      { start: 1.0, end: 2.0, mode: 'settle', who: 3, label: 'settle' },
      { start: 2.0, end: 2.4, mode: 'firm', who: 3, label: 'look' },
    ],
  },
  {
    name: 'tab slot',
    segs: [
      { start: 0, end: 0.5, mode: 'firm', who: 1 },
      { start: 0.5, end: 1.0, mode: 'firm', who: 3 },
      { start: 1.0, end: 1.5, mode: 'relaxed', who: 3 },
      { start: 1.5, end: 1.9, mode: 'firm', who: 1 },
      { start: 2.0, end: 2.4, mode: 'firm', who: 3 },
    ],
  },
]

const COLOR = { 1: 'rgb(23 23 23)', 3: 'rgb(150 110 70)' } as const

const SETTLE_BG = 'rgb(23 23 23 / 0.06)'

/** Diagonal hatching in the holder's colour: the look of a relaxed hold. */
const relaxedFill = (c: string) => ({
  background: `repeating-linear-gradient(135deg, color-mix(in srgb, ${c} 22%, transparent) 0 4px, transparent 4px 8px)`,
  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${c} 35%, transparent)`,
})

function segStyle(seg: Seg) {
  const left = `${(seg.start / END_S) * 100}%`
  const width = `${((seg.end - seg.start) / END_S) * 100}%`
  const c = COLOR[seg.who]
  if (seg.mode === 'firm') return { left, width, background: c, color: 'white' }
  if (seg.mode === 'relaxed') return { left, width, color: c, ...relaxedFill(c) }
  // Settling: the page is loading; the agent holds nothing for it.
  if (seg.mode === 'settle') return { left, width, color: 'rgb(115 115 115)', background: SETTLE_BG }
  // Waiting: a dashed outline, nothing held.
  return { left, width, border: `1px dashed color-mix(in srgb, ${c} 40%, transparent)` }
}

const EVENTS: [number, string][] = [
  [0, 'Agent 1 finishes thinking. It gets the slot, the daemon checks the target and clicks.'],
  [0.2, "Agent 3 finishes thinking and waits. Agent 1's slot is firm."],
  [0.5, 'The click is sent. Agent 1 relaxes while its page settles, and agent 3 gets the slot right away.'],
  [1.0, 'Nobody is waiting, so agent 3 keeps the slot (relaxed) while its page settles.'],
  [1.5, "Agent 1's page has settled. It asks for the slot back, which evicts agent 3's relaxed hold, and takes the screenshot."],
  [2.0, "Agent 3's page has settled. It takes the slot back for its own screenshot. Both steps finish by 2.4 s."],
]

function LeaseTimeline() {
  const [at, setAt] = useState(0) // index into EVENTS
  const cursor = `${(EVENTS[at]![0] / END_S) * 100}%`
  return (
    <Panel>
      <div className="relative space-y-2">
        {ROWS.map((row) => (
          <div key={row.name} className="flex items-center gap-3">
            <span
              className={`w-14 shrink-0 text-xs ${row.name === 'tab slot' ? 'font-medium text-neutral-800' : 'text-neutral-500'}`}
            >
              {row.name}
            </span>
            <div className="relative h-6 flex-1">
              {row.segs.map((seg, i) => (
                <div
                  key={i}
                  className="absolute inset-y-0 flex items-center justify-center overflow-hidden rounded-[4px] text-[10px] leading-none sm:text-[11px]"
                  style={segStyle(seg)}
                >
                  {seg.label}
                </div>
              ))}
            </div>
          </div>
        ))}
        {/* The moment picked below, as a line across the lanes. */}
        <div aria-hidden className="pointer-events-none absolute inset-y-[-4px] right-0 left-[4.25rem]">
          <div
            className="absolute inset-y-0 w-px bg-[rgb(150_110_70)] transition-[left] duration-300 motion-reduce:transition-none"
            style={{ left: cursor }}
          />
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <span className="w-14 shrink-0" />
        <div className="relative h-4 flex-1 text-[11px] tabular-nums text-neutral-400">
          {[0, 0.5, 1, 1.5, 2, 2.5].map((t) => (
            <span
              key={t}
              className="absolute -translate-x-1/2 first:translate-x-0 last:-translate-x-full"
              style={{ left: `${(t / END_S) * 100}%` }}
            >
              {t}s
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-4 rounded-[2px]"
            style={{ background: `linear-gradient(90deg, ${COLOR[1]} 50%, ${COLOR[3]} 50%)` }}
          />{' '}
          firm (colour is the holder): exclusive, has a deadline
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px]" style={relaxedFill(COLOR[1])} /> relaxed: kept
          until someone else asks
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px]" style={{ background: SETTLE_BG }} /> page settling
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-4 rounded-[2px] border border-dashed border-neutral-900/40" />{' '}
          waiting
        </span>
      </div>

      <ol className="mt-4 space-y-0.5 border-t border-neutral-900/10 pt-3 text-[13px] leading-5">
        {EVENTS.map(([t, what], i) => (
          <li key={t}>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => setAt(i)}
              onMouseEnter={() => setAt(i)}
              className={`grid w-full grid-cols-[2.75rem_1fr] gap-2 rounded-md px-2 py-1.5 text-left transition-colors motion-reduce:transition-none ${
                i === at ? 'bg-[rgb(196_162_122/0.22)] text-neutral-900' : 'hover:bg-neutral-900/[0.03]'
              }`}
            >
              <span className="tabular-nums text-neutral-500">{t.toFixed(1)} s</span>
              <span>{what}</span>
            </button>
          </li>
        ))}
      </ol>
    </Panel>
  )
}

export default LeaseTimeline

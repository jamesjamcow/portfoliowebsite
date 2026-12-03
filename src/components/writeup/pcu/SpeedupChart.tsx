import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { Choice, Panel } from '../Prose'

/**
 * Interactive chart: simulated speedup over one agent as agents are added. The numbers are the
 * output of the repo's docs/research/throughput-sim.py (discrete event, settle 0.5–1.5 s), rounded
 * to one decimal, for its three thinking time ranges. The 3–8 s row is the table in the README
 * and design doc.
 *
 * Three series, told apart by line style and direct labels as well as colour (the site's palette
 * is mostly neutral, so colour alone isn't enough):
 *  - parallel: surfaces that never need the shared screen
 *  - split:    taking turns, releasing the screen while the page settles (the chosen design)
 *  - hold:     taking turns, holding the screen through the settle
 */

const AGENTS = [1, 2, 4, 6, 8, 12] as const

type Think = '2-4' | '3-8' | '6-10'
type Series = 'parallel' | 'split' | 'hold'

const DATA: Record<Think, Record<Series, number[]>> = {
  '2-4': {
    parallel: [1.0, 2.0, 4.0, 6.0, 8.1, 12.1],
    split: [1.0, 1.8, 3.4, 4.5, 4.8, 4.8],
    hold: [1.0, 1.9, 2.7, 2.7, 2.7, 2.7],
  },
  '3-8': {
    parallel: [1.0, 2.0, 4.0, 6.1, 8.1, 12.1],
    split: [1.0, 1.9, 3.7, 5.3, 6.6, 7.5],
    hold: [1.0, 1.9, 3.5, 4.3, 4.3, 4.3],
  },
  '6-10': {
    parallel: [1.0, 2.0, 4.0, 6.0, 8.1, 12.1],
    split: [1.0, 1.9, 3.8, 5.6, 7.2, 9.8],
    hold: [1.0, 2.0, 3.8, 5.3, 5.8, 5.8],
  },
}

const SERIES: { key: Series; label: string; short: string; color: string; dash?: string; width: number }[] = [
  { key: 'parallel', label: 'Fully parallel', short: 'parallel', color: 'rgb(163 163 163)', dash: '5 4', width: 2 },
  { key: 'split', label: 'Taking turns, this design', short: 'this design', color: 'rgb(150 110 70)', width: 2.5 },
  { key: 'hold', label: 'Taking turns, screen held while the page settles', short: 'held', color: 'rgb(38 38 38)', width: 2 },
]

// Chart geometry. The SVG is drawn at its container's pixel width (one unit = one CSS pixel), so
// labels stay 11px on a phone instead of shrinking with the drawing.
const PAD = { left: 34, right: 78, top: 14, bottom: 34 }
const X_MAX = 12
const Y_MAX = 13

function geometry(W: number) {
  const H = W < 480 ? 230 : 270
  return {
    W,
    H,
    x: (n: number) => PAD.left + (n / X_MAX) * (W - PAD.left - PAD.right),
    y: (v: number) => H - PAD.bottom - (v / Y_MAX) * (H - PAD.top - PAD.bottom),
  }
}

/** The width of an element, kept current as it resizes. */
function useWidth(initial: number) {
  const [width, setWidth] = useState(initial)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.round(entry.contentRect.width))
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

function SpeedupChart() {
  const [think, setThink] = useState<Think>('3-8')
  const [hover, setHover] = useState<number | null>(null) // index into AGENTS
  const data = DATA[think]
  const [box, width] = useWidth(560)
  const { W, H, x, y } = geometry(Math.max(280, width))

  /** The agent count nearest the pointer, as an index into AGENTS. */
  const nearest = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const n = ((e.clientX - rect.left) / rect.width) * W
    let best = 0
    AGENTS.forEach((a, i) => {
      if (Math.abs(x(a) - n) < Math.abs(x(AGENTS[best]) - n)) best = i
    })
    return best
  }
  const shown = hover ?? AGENTS.length - 1

  return (
    <Panel>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span id="pcu-think" className="text-sm text-neutral-600">
          Model thinks for
        </span>
        <Choice
          label="Model thinking time per step"
          value={think}
          onChange={setThink}
          options={[
            { value: '2-4', label: '2–4 s' },
            { value: '3-8', label: '3–8 s' },
            { value: '6-10', label: '6–10 s' },
          ]}
        />
      </div>

      <ul className="mt-4 flex flex-col gap-1.5 text-xs text-neutral-700 sm:flex-row sm:flex-wrap sm:gap-x-4">
        {SERIES.map((s) => (
          <li key={s.key} className="flex items-center gap-2">
            <svg width="22" height="8" aria-hidden>
              <line x1="1" x2="21" y1="4" y2="4" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash} strokeLinecap="round" />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>

      <div ref={box} className="relative mt-3">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full touch-pan-y touch-pinch-zoom"
          role="img"
          aria-label={`Speedup over one agent when the model thinks for ${think.replace('-', ' to ')} seconds. At 12 agents: fully parallel ${data.parallel[5]}x, this design ${data.split[5]}x, holding the screen through the settle ${data.hold[5]}x. The table below has every value.`}
          // A mouse reads values on hover; a tap picks the nearest count and keeps it.
          onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
          onPointerMove={(e) => e.pointerType === 'mouse' && setHover(nearest(e))}
          onPointerDown={(e) => setHover(nearest(e))}
        >
          {/* Grid and axes: recessive. */}
          {[0, 4, 8, 12].map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} stroke="rgb(0 0 0 / 0.07)" />
              <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" fontSize={11} className="fill-neutral-400">
                {v}x
              </text>
            </g>
          ))}
          {AGENTS.map((a) => (
            <text key={a} x={x(a)} y={H - PAD.bottom + 18} textAnchor="middle" fontSize={11} className="fill-neutral-400">
              {a}
            </text>
          ))}
          <text x={x(X_MAX)} y={H - 2} textAnchor="end" fontSize={11} className="fill-neutral-500">
            agents
          </text>

          {/* Crosshair at the hovered agent count. */}
          {hover !== null && (
            <line x1={x(AGENTS[hover])} x2={x(AGENTS[hover])} y1={PAD.top} y2={H - PAD.bottom} stroke="rgb(0 0 0 / 0.18)" />
          )}

          {SERIES.map((s) => (
            <g key={s.key}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                strokeLinejoin="round"
                strokeLinecap="round"
                points={data[s.key].map((v, i) => `${x(AGENTS[i])},${y(v)}`).join(' ')}
              />
              {data[s.key].map((v, i) => (
                <circle
                  key={i}
                  cx={x(AGENTS[i])}
                  cy={y(v)}
                  r={hover === i ? 4.5 : 3}
                  fill={s.color}
                  stroke="white"
                  strokeWidth={1.5}
                />
              ))}
              {/* Direct label at the line's end, so identity never rests on colour alone. */}
              <text x={x(X_MAX) + 9} y={y(data[s.key][AGENTS.length - 1]!) + 4} fontSize={11.5} className="fill-neutral-700">
                {s.short}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Readout for the hovered (or last) agent count: the values in text, not colour. */}
      <div className="mt-2 grid grid-cols-3 gap-2 border-t border-neutral-900/10 pt-3 text-xs" aria-live="polite">
        {SERIES.map((s) => (
          <div key={s.key}>
            <div className="flex items-center gap-1.5 text-neutral-500">
              <svg width="14" height="6" aria-hidden>
                <line x1="1" x2="13" y1="3" y2="3" stroke={s.color} strokeWidth={s.width} strokeDasharray={s.dash ? '3 2' : undefined} />
              </svg>
              <span className="truncate">{s.short}</span>
            </div>
            <div className="mt-0.5 font-serif text-lg text-neutral-900 tabular-nums">
              {data[s.key][shown].toFixed(1)}x
            </div>
          </div>
        ))}
      </div>
      <p className="mt-1 text-xs text-neutral-500">
        At {AGENTS[shown]} agent{AGENTS[shown] === 1 ? '' : 's'}. Hover or tap the chart to read other counts.
      </p>

      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-xs text-neutral-500 hover:text-neutral-800">Show as a table</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-xs tabular-nums">
            <thead>
              <tr className="border-b border-neutral-900/15 text-neutral-900">
                <th scope="col" className="py-1.5 pr-3 text-left font-medium">
                  Agents
                </th>
                {SERIES.map((s) => (
                  <th key={s.key} scope="col" className="py-1.5 pr-3 text-right font-medium last:pr-0">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AGENTS.map((a, i) => (
                <tr key={a} className="border-b border-neutral-900/[0.07]">
                  <th scope="row" className="py-1.5 pr-3 text-left font-normal">
                    {a}
                  </th>
                  {SERIES.map((s) => (
                    <td key={s.key} className="py-1.5 pr-3 text-right last:pr-0">
                      {data[s.key][i].toFixed(1)}x
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Panel>
  )
}

export default SpeedupChart

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { C } from './Writeup'

/**
 * HTML charts for the Tibby write-up. They're built from divs rather than SVG, so they reflow to
 * a phone's width without shrinking the text. Every mark takes keyboard focus and shows a
 * tooltip on hover or focus, and every chart has a table view with the same numbers.
 *
 * Colours: a warm tan for "before" and a deep brown for "after" (checked with the dataviz
 * palette validator: both pass the CVD and normal-vision checks; the tan is under 3:1 against
 * white, so every bar carries a visible value label and there's a table view).
 */
const BEFORE = '#d9a066'
const AFTER = '#9a4f1c'
// Pixels a tooltip needs above its anchor: three lines of text, padding and the gap.
const TIP_ROOM = 96

/**
 * One focusable chart mark with a tooltip, placed against the mark's nearest positioned
 * ancestor. The tooltip shows on hover or keyboard focus, tracked separately, and Escape closes
 * it until both end. Its transparent wrapper spans at least the anchor's full width and bridges
 * the gap to it, so the pointer can always move straight from the mark onto the tooltip. It opens
 * above the anchor, or below when the anchor is too close to the top of the window.
 */
function Mark({
  label,
  tip,
  className,
  style,
  children,
}: {
  label: string
  tip: ReactNode
  className: string
  style: CSSProperties
  children?: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  const [below, setBelow] = useState(false)
  const mark = useRef<HTMLSpanElement>(null)
  const open = (hovered || focused) && !dismissed

  // Decided as it opens, from where its anchor sits. Room for three lines of tooltip and the gap.
  const place = (mark: HTMLElement) => {
    const anchor = getComputedStyle(mark).position === 'static' ? mark.offsetParent : mark
    setBelow((anchor ?? mark).getBoundingClientRect().top < TIP_ROOM)
  }

  // A layout effect, so the listeners are in place before the page can paint or scroll.
  useLayoutEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDismissed(true)
    }
    // A tooltip held open by focus while the page scrolls flips sides as its anchor nears the top.
    const onScroll = () => {
      if (mark.current) place(mark.current)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [open])

  return (
    <span
      ref={mark}
      tabIndex={0}
      role="img"
      aria-label={label}
      className={className}
      style={style}
      // Escape lasts until the pointer and focus have both left, so the next visit shows it again.
      onMouseEnter={(event) => {
        place(event.currentTarget)
        setHovered(true)
      }}
      onMouseLeave={() => {
        setHovered(false)
        if (!focused) setDismissed(false)
      }}
      // Only keyboard focus opens it; a click's focus leaves the hover state in charge.
      onFocus={(event) => {
        place(event.currentTarget)
        setFocused(event.currentTarget.matches(':focus-visible'))
      }}
      onBlur={() => {
        setFocused(false)
        if (!hovered) setDismissed(false)
      }}
    >
      {children}
      {open && (
        <span className={`absolute left-0 z-10 min-w-full ${below ? 'top-full pt-2' : 'bottom-full pb-2'}`}>
          <span className="block w-max max-w-64 rounded-md bg-neutral-900 px-2.5 py-1.5 text-xs leading-5 font-normal text-white shadow-lg">
            {tip}
          </span>
        </span>
      )}
    </span>
  )
}

function TableView({ children }: { children: ReactNode }) {
  return (
    <details className="mt-4 text-sm text-neutral-600">
      <summary className="cursor-pointer transition-colors select-none hover:text-neutral-800">Show every number as a table</summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm leading-6 tabular-nums">{children}</table>
      </div>
    </details>
  )
}

function Swatch({ color, hollow = false }: { color: string; hollow?: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2.5 shrink-0 rounded-[3px]"
      style={hollow ? { boxShadow: `inset 0 0 0 1.5px ${color}` } : { background: color }}
    />
  )
}

type SpeedRow = {
  task: string
  before: { total: number; detail: string }
  after: { total: number; detail: string }
}

// mind/STATUS.md, "v2 rebuild on OpenAI" (PR #2): `npm run story:sim` on the fake phone.
const SPEED_ROWS: SpeedRow[] = [
  {
    task: 'Reply to Sarah’s email',
    before: { total: 25.8, detail: 'first action sent at 6.3 s · 9 model calls' },
    after: { total: 7.7, detail: 'first action sent at 0.7 s · 4 model calls · 6.9 s without the wait for your “yes”' },
  },
  {
    task: 'The same reply, asked again',
    before: { total: 25.8, detail: 'no memory of the last run · 9 model calls' },
    after: { total: 3.4, detail: 'replayed from a saved recipe · 1 model call' },
  },
  {
    task: 'Have the AI caller phone Alex',
    before: { total: 8.9, detail: 'first line at 4.4 s · 1 Mind model call' },
    after: { total: 5.4, detail: 'the Mind sent its first line at 3 ms, from a shortcut · 0 Mind model calls' },
  },
]
const SPEED_MAX = 28
const SPEED_TICKS = [0, 5, 10, 15, 20, 25]

function SpeedBar({ label, color, total, detail }: { label: string; color: string; total: number; detail: string }) {
  return (
    <div className="flex items-center gap-2">
      <Mark
        label={`${label}: ${total} seconds, ${detail}`}
        className="relative block h-3.5 shrink-0 rounded-r-[4px] outline-offset-2"
        style={{ width: `${(total / SPEED_MAX) * 100}%`, background: color }}
        tip={
          <>
            <span className="font-medium">
              {label}: {total} s
            </span>
            <br />
            {detail}
          </>
        }
      />
      <span className="text-xs whitespace-nowrap text-neutral-700 tabular-nums">{total} s</span>
    </div>
  )
}

/** Seconds from request to done, before and after the ladder, on the fake phone. */
export function SpeedChart() {
  return (
    <figure className="my-8">
      <p className="text-sm font-medium text-neutral-900">Seconds from request to done</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Swatch color={BEFORE} /> Before: Claude Opus, one call per tap
        </span>
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} /> After: the ladder
        </span>
      </div>

      {/* The right margin leaves room for the longest bar's value label. */}
      <div className="relative mt-5 mr-12">
        {/* Hairline gridlines behind the bars. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {SPEED_TICKS.map((tick) => (
            <span
              key={tick}
              className="absolute inset-y-0 w-px bg-neutral-900/[0.07]"
              style={{ left: `${(tick / SPEED_MAX) * 100}%` }}
            />
          ))}
        </div>
        <div className="relative space-y-5">
          {SPEED_ROWS.map((row) => (
            <div key={row.task}>
              <p className="mb-1.5 text-sm text-neutral-700">{row.task}</p>
              <div className="space-y-0.5">
                <SpeedBar label="Before" color={BEFORE} {...row.before} />
                <SpeedBar label="After" color={AFTER} {...row.after} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="relative mt-2 mr-12 h-4 text-[11px] text-neutral-600 tabular-nums">
        {SPEED_TICKS.map((tick) => (
          <span
            key={tick}
            className="absolute -translate-x-1/2 first:translate-x-0"
            style={{ left: `${(tick / SPEED_MAX) * 100}%` }}
          >
            {tick} s
          </span>
        ))}
      </div>

      <figcaption className="mt-4 text-sm leading-6 text-neutral-600">
        Simulated: the real Mind on a pretend phone that moves at real phone speed. “Before” is the
        first version with its model calls delayed to measured Claude Opus latencies (2.9 s to decide,
        1.9 s per step). “After” uses assumed OpenAI latencies (router 0.7 s, executor 0.9 s), not
        real calls. Hover or focus a bar for its details.
      </figcaption>

      <TableView>
        <thead className="text-neutral-600">
          <tr className="border-b border-neutral-900/15">
            <th scope="col" className="py-2 pr-4 font-normal">Task</th>
            <th scope="col" className="py-2 pr-4 text-right font-normal">Before</th>
            <th scope="col" className="py-2 text-right font-normal">After</th>
          </tr>
        </thead>
        <tbody>
          {SPEED_ROWS.map((row) => (
            <tr key={row.task} className="border-b border-neutral-900/10 align-top">
              <th scope="row" className="py-2 pr-4 font-normal text-neutral-700">{row.task}</th>
              <td className="py-2 pr-4 text-right">
                {row.before.total} s<span className="block text-xs text-neutral-600">{row.before.detail}</span>
              </td>
              <td className="py-2 text-right text-neutral-900">
                {row.after.total} s<span className="block text-xs text-neutral-600">{row.after.detail}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </TableView>
    </figure>
  )
}

// mind/TEACHING.md, "Four ways to do it, measured" (PR #4): `npm run teach:bench`.
const TEACH_CASES = [
  'Nothing changed',
  'Asked in other words',
  'Button renamed',
  'Layout moved',
  'App left on another screen',
  'A tip covers the app',
  'List grew, button below the fold',
  'A new step in the way',
]

type Result = { ok: true; s: number; calls: number } | { ok: false }
const ok = (s: number, calls: number): Result => ({ ok: true, s, calls })
const failed: Result = { ok: false }

const TEACH_STRATEGIES: { name: string; about: string; median: string; results: Result[]; built?: boolean }[] = [
  {
    name: 'Pixels',
    about: 'replay taps at the same spots on screen',
    median: '1.5 s',
    results: [ok(1.5, 0), ok(2.2, 1), ok(1.5, 0), failed, failed, failed, failed, failed],
  },
  {
    name: 'Script',
    about: 'find each button again in code, by id and label',
    median: '2.2 s',
    results: [ok(1.5, 0), ok(2.2, 1), ok(1.5, 0), ok(1.5, 0), ok(2.2, 0), ok(2.2, 0), ok(2.5, 0), failed],
  },
  {
    name: 'Guided',
    about: 'the model follows the lesson every time',
    median: '4.3 s',
    results: [ok(2.8, 1), ok(3.5, 2), ok(2.8, 1), ok(2.8, 1), ok(4.7, 2), ok(6.2, 3), ok(4.3, 2), ok(4.3, 2)],
  },
  {
    name: 'Hybrid',
    about: 'the script, and the model only when it’s stuck',
    median: '2.2 s',
    built: true,
    results: [ok(1.5, 0), ok(2.2, 1), ok(1.5, 0), ok(1.5, 0), ok(2.2, 0), ok(2.2, 0), ok(2.5, 0), ok(5.0, 2)],
  },
]

const describe = (result: Result) =>
  result.ok ? `passed in ${result.s} s, ${result.calls} model call${result.calls === 1 ? '' : 's'}` : 'failed'

/** Four ways to replay a lesson, against eight ways the app can drift after it. */
export function TeachChart() {
  return (
    <figure className="my-8">
      <p className="text-sm font-medium text-neutral-900">Replaying a lesson after the app changes</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} /> Passed
        </span>
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} hollow /> Failed (marked ×)
        </span>
      </div>

      <div className="mt-5 space-y-3">
        {TEACH_STRATEGIES.map((strategy) => {
          const passed = strategy.results.filter((result) => result.ok).length
          return (
            <div
              key={strategy.name}
              className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-lg px-3 py-2.5 sm:grid-cols-[11rem_auto_minmax(0,1fr)] ${
                strategy.built ? 'bg-[rgb(196_162_122/0.16)]' : ''
              }`}
            >
              <div className="min-w-0">
                <p className={`text-sm ${strategy.built ? 'font-medium text-neutral-900' : 'text-neutral-700'}`}>
                  {strategy.name}
                  {strategy.built && <span className="font-normal text-neutral-600"> · built</span>}
                </p>
                <p className="text-xs leading-5 text-neutral-600">{strategy.about}</p>
              </div>
              {/* The strip, not each square, anchors the tooltips, so they stay on a phone's screen. */}
              <div className="relative col-span-2 row-start-2 flex w-fit gap-1 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                {strategy.results.map((result, index) => (
                  <Mark
                    key={TEACH_CASES[index]}
                    label={`${strategy.name}, ${TEACH_CASES[index]}: ${describe(result)}`}
                    className="flex size-6 items-center justify-center rounded-[4px] text-[11px] leading-none outline-offset-2"
                    style={
                      result.ok
                        ? { background: AFTER, color: 'white' }
                        : { boxShadow: `inset 0 0 0 1.5px ${AFTER}`, color: AFTER }
                    }
                    tip={
                      <>
                        <span className="font-medium">
                          {index + 1}. {TEACH_CASES[index]}
                        </span>
                        <br />
                        {strategy.name}: {describe(result)}
                      </>
                    }
                  >
                    {result.ok ? index + 1 : '×'}
                  </Mark>
                ))}
              </div>
              <p className="col-start-2 row-start-1 text-right text-sm whitespace-nowrap text-neutral-900 tabular-nums sm:col-start-3">
                {passed}/8 <span className="text-neutral-600">· median {strategy.median}</span>
              </p>
            </div>
          )
        })}
      </div>

      <ol className="mt-4 grid list-decimal gap-x-6 pl-5 text-xs leading-5 text-neutral-600 sm:grid-cols-2">
        {TEACH_CASES.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ol>

      <figcaption className="mt-4 text-sm leading-6 text-neutral-600">
        Simulated: a pretend phone at real speed with simulated model latencies (router 0.7 s,
        executor 0.9 s). Teach “add a project” once, change the app as each row says, then ask for a
        new project. A pass means exactly one new project with the right name exists and Tibby said it
        was done. Guided is a best case, since the pretend model follows the demo perfectly. Medians
        are as the benchmark reports them, over passing runs only: with an even count, the upper of
        the two middle ones.
      </figcaption>

      <TableView>
        <thead className="text-neutral-600">
          <tr className="border-b border-neutral-900/15">
            <th scope="col" className="py-2 pr-4 font-normal">The app, after the lesson</th>
            {TEACH_STRATEGIES.map((strategy) => (
              <th key={strategy.name} scope="col" className="py-2 pr-4 text-right font-normal whitespace-nowrap">
                {strategy.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TEACH_CASES.map((name, index) => (
            <tr key={name} className="border-b border-neutral-900/10">
              <th scope="row" className="py-2 pr-4 font-normal text-neutral-700">{name}</th>
              {TEACH_STRATEGIES.map((strategy) => {
                const result = strategy.results[index]
                return (
                  <td key={strategy.name} className="py-2 pr-4 text-right whitespace-nowrap">
                    {result.ok ? `${result.s} s · ${result.calls} call${result.calls === 1 ? '' : 's'}` : 'failed'}
                  </td>
                )
              })}
            </tr>
          ))}
          <tr>
            <th scope="row" className="py-2 pr-4 font-medium text-neutral-900">All 8</th>
            {TEACH_STRATEGIES.map((strategy) => (
              <td key={strategy.name} className="py-2 pr-4 text-right whitespace-nowrap text-neutral-900">
                {strategy.results.filter((result) => result.ok).length}/8, {strategy.median}
              </td>
            ))}
          </tr>
        </tbody>
      </TableView>
    </figure>
  )
}

// mind/STATUS.md, "App or search", and PR #14: `npm run route:eval`, the real gpt-6-luna router
// at effort none, 23 requests against app lists with and without a weather, food and recorder app.
const ROUTER_RUNS: { label: string; detail: string; right: number; total: number }[] = [
  { label: 'First wording', detail: 'one run', right: 19, total: 23 },
  { label: 'After the fix', detail: 'two runs of each request', right: 46, total: 46 },
]

/** Router accuracy before and after it was told which apps are installed: one square per routing check. */
export function RouterChart() {
  return (
    <figure className="mt-6">
      <p className="text-sm font-medium text-neutral-900">Routing checks passed</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} /> Passed: right app, search or answer
        </span>
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} hollow /> Failed
        </span>
      </div>
      <div className="mt-4 space-y-4">
        {ROUTER_RUNS.map((run) => (
          <div key={run.label} className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <p className="text-sm text-neutral-700">
              {run.label}
              <span className="block text-xs text-neutral-600">{run.detail}</span>
            </p>
            <div className="flex items-center gap-3">
              <div
                role="img"
                aria-label={`${run.label}: ${run.right} of ${run.total} passed`}
                className="flex max-w-[342px] flex-wrap gap-[3px]"
              >
                {Array.from({ length: run.total }, (_, index) => (
                  <span
                    key={index}
                    className="size-3 rounded-[2px]"
                    style={index < run.right ? { background: AFTER } : { boxShadow: `inset 0 0 0 1.5px ${AFTER}` }}
                  />
                ))}
              </div>
              <span className="text-sm whitespace-nowrap text-neutral-900 tabular-nums">
                {run.right}/{run.total}
              </span>
            </div>
          </div>
        ))}
      </div>
      <figcaption className="mt-4 text-sm leading-6 text-neutral-600">
        Real model calls: <C>gpt-6-luna</C> routing 23 requests, on app lists with and without a
        weather app, a food app and a voice recorder. The median call took 2.6 to 3.0 s, depending on the run.
      </figcaption>
    </figure>
  )
}

// PR #11, on the Galaxy S21 with the app in the background. Before: the Mouth's 12 s mic limit and
// the Mind's idle sleep, reported together. After: the mic limit, three wakes in a row.
const TIMER_MAX = 50
const TIMER_ROWS = [
  { label: 'Before', from: 19, to: 47, text: '19 to 47 s late', color: BEFORE },
  { label: 'After', from: 0, to: 0.2, text: 'at most 0.2 s late', color: AFTER },
]

/** How late a 12 second timer fired on the S21, before and after the native tick. */
export function TimerChart() {
  return (
    <figure className="mt-6">
      <p className="text-sm font-medium text-neutral-900">How late timers fired in the background</p>
      <div className="relative mt-4">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-16 right-0">
          {[0, 10, 20, 30, 40, 50].map((tick) => (
            <span
              key={tick}
              className="absolute inset-y-0 w-px bg-neutral-900/[0.07]"
              style={{ left: `${(tick / TIMER_MAX) * 100}%` }}
            />
          ))}
        </div>
        <div className="relative space-y-2.5">
          {TIMER_ROWS.map((row) => (
            <div key={row.label} className="flex items-center">
              <span className="w-16 shrink-0 text-sm text-neutral-700">{row.label}</span>
              <div className="relative h-4 flex-1" role="img" aria-label={`${row.label}: ${row.text}`}>
                <span
                  className="absolute inset-y-0 rounded-[4px]"
                  style={{
                    left: `${(row.from / TIMER_MAX) * 100}%`,
                    width: `max(4px, ${((row.to - row.from) / TIMER_MAX) * 100}%)`,
                    background: row.color,
                  }}
                />
                {/* A wide bar gets its label on its left, a thin one to its right. */}
                <span
                  className={`absolute top-1/2 -translate-y-1/2 text-xs whitespace-nowrap text-neutral-700 ${row.from > 0 ? 'pr-2' : 'pl-2'}`}
                  style={
                    row.from > 0
                      ? { right: `${100 - (row.from / TIMER_MAX) * 100}%` }
                      : { left: `${(row.to / TIMER_MAX) * 100}%` }
                  }
                >
                  {row.text}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden className="relative mt-1.5 ml-16 h-4 text-[11px] text-neutral-600 tabular-nums">
        {[0, 10, 20, 30, 40, 50].map((tick) => (
          <span
            key={tick}
            className="absolute -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
            style={{ left: `${(tick / TIMER_MAX) * 100}%` }}
          >
            {tick} s
          </span>
        ))}
      </div>
      <figcaption className="mt-3 text-sm leading-6 text-neutral-600">
        On the Galaxy S21 with the app in the background. Before, the 12 second mic limit and the
        idle sleep both fired 19 to 47 s late. After, three wakes in a row closed the mic 12.0 to
        12.2 s after waking.
      </figcaption>
    </figure>
  )
}

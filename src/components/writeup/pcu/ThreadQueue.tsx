import { useId, useState } from 'react'
import { Panel } from '../Prose'

/**
 * Interactive figure: who gets the screen next when three threads wait for it. The sort is the
 * grant pass's own key from src/daemon/scheduler.ts (`order`): aged tickets (waited 5 s or
 * more) by arrival, then the rest newest thread first. The arrivals are an example, chosen so
 * the oldest thread asks first and the newest last. Drag the clock to watch aging take over.
 */

const AGING_S = 5

type Ticket = { thread: string; rank: number; arrivedAt: number; tone: string }

// rank: order of each thread's first call (higher = newer thread).
const TICKETS: Ticket[] = [
  { thread: 'Thread A', rank: 1, arrivedAt: 0, tone: 'bg-neutral-300' },
  { thread: 'Thread B', rank: 2, arrivedAt: 1, tone: 'bg-[rgb(196_162_122)]' },
  { thread: 'Thread C', rank: 3, arrivedAt: 2, tone: 'bg-neutral-800' },
]

/** Same shape as `order` in scheduler.ts, minus user tickets and ids. */
function sortKey(t: Ticket, now: number): number[] {
  const aged = now - t.arrivedAt >= AGING_S
  return aged ? [0, t.arrivedAt, 0] : [1, -t.rank, t.arrivedAt]
}

function byKey(now: number) {
  return (a: Ticket, b: Ticket) => {
    const ka = sortKey(a, now)
    const kb = sortKey(b, now)
    for (let i = 0; i < ka.length; i++) if (ka[i] !== kb[i]) return ka[i]! - kb[i]!
    return 0
  }
}

const ROW_H = 44 // px, one queue row including its gap

function ThreadQueue() {
  const [now, setNow] = useState(2)
  const sliderId = useId()
  const queue = [...TICKETS].sort(byKey(now))

  return (
    <Panel>
      <label htmlFor={sliderId} className="flex items-baseline justify-between text-sm">
        <span className="text-neutral-600">Clock</span>
        <span className="text-neutral-900 tabular-nums">{now.toFixed(1)} s</span>
      </label>
      <input
        id={sliderId}
        type="range"
        min={2}
        max={8}
        step={0.5}
        value={now}
        onChange={(e) => setNow(Number(e.target.value))}
        className="mt-2 w-full accent-[rgb(150_110_70)]"
      />
      <div className="mt-1 flex justify-between text-[11px] text-neutral-400 tabular-nums" aria-hidden>
        <span>2 s</span>
        <span>8 s</span>
      </div>

      <div className="mt-4 text-xs text-neutral-500">Queue for the screen, first in line at the top</div>
      {/* Rows are absolutely placed by queue position so they glide when the order changes. */}
      {/* Screen readers get the queue in order; the drawn rows below stay in a fixed DOM order. */}
      <ol className="sr-only">
        {queue.map((t) => (
          <li key={t.thread}>
            {t.thread}, waited {(now - t.arrivedAt).toFixed(1)} s, {now - t.arrivedAt >= AGING_S ? 'aged' : 'young'}
          </li>
        ))}
      </ol>
      <ol aria-hidden className="relative mt-2" style={{ height: TICKETS.length * ROW_H }}>
        {TICKETS.map((t) => {
          const pos = queue.indexOf(t)
          const waited = now - t.arrivedAt
          const aged = waited >= AGING_S
          return (
            <li
              key={t.thread}
              className="absolute inset-x-0 flex h-[38px] items-center gap-3 rounded-lg border border-neutral-900/10 bg-white/80 px-3 transition-transform duration-500 motion-reduce:transition-none"
              style={{ transform: `translateY(${pos * ROW_H}px)` }}
            >
              <span className="w-4 text-xs text-neutral-400 tabular-nums">{pos + 1}</span>
              <span aria-hidden className={`h-3 w-3 rounded-full ${t.tone}`} />
              <span className="text-sm text-neutral-900">{t.thread}</span>
              <span className="hidden text-xs text-neutral-500 sm:inline">
                {t.rank === 1 ? 'oldest' : t.rank === 3 ? 'newest' : 'middle'}
              </span>
              <span className="ml-auto flex items-center gap-2 text-xs tabular-nums">
                <span className="text-neutral-500">waited {waited.toFixed(1)} s</span>
                <span
                  className={`rounded-full px-2 py-0.5 ${
                    aged ? 'bg-[rgb(150_110_70)] text-white' : 'bg-neutral-900/[0.06] text-neutral-600'
                  }`}
                >
                  {aged ? 'aged' : 'young'}
                </span>
              </span>
            </li>
          )
        })}
      </ol>

      <p className="mt-3 border-t border-neutral-900/10 pt-3 text-sm leading-6 text-neutral-600" aria-live="polite">
        <span className="sr-only">Order: {queue.map((t) => t.thread).join(', ')}. </span>
        {queue.every((t) => now - t.arrivedAt < AGING_S)
          ? 'Nobody has waited 5 s yet, so the newest thread goes first.'
          : queue.every((t) => now - t.arrivedAt >= AGING_S)
            ? 'Everyone has waited 5 s, so it’s plain arrival order.'
            : 'Anyone who has waited 5 s jumps ahead, in arrival order. The rest stay newest first.'}
      </p>
    </Panel>
  )
}

export default ThreadQueue

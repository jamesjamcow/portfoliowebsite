import { useState } from 'react'
import { Panel } from '../Prose'

/**
 * Interactive figure: what an agent gets back from a look or an act. A view is a screenshot plus
 * an outline of elements it can target by ref. The text and boxes are the README's example
 * result; the page drawing places each element at its outline box ([x, y, width, height]).
 * Hover or tap a ref to see it on the page. The simulated page (a heading, a Details link, a
 * Message field, a Send button, at these boxes in src/backends/fake.ts) is the one phase 1 ships;
 * its real screenshot draws each element as a plain box, so this drawing is a friendlier stand in.
 */

type Ref = { ref: string; role: string; name: string; box: [number, number, number, number] }

const OUTLINE: Ref[] = [
  { ref: 'e4', role: 'link', name: 'Details', box: [10, 50, 100, 20] },
  { ref: 'e7', role: 'textbox', name: 'Message', box: [10, 80, 380, 120] },
  { ref: 'e9', role: 'button', name: 'Send', box: [300, 220, 90, 30] },
]

const PAGE_W = 400
const PAGE_H = 262

function AnnotatedView() {
  const [active, setActive] = useState<string | null>(null)

  return (
    <Panel>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        {/* The screenshot half: a drawing of the simulated page. */}
        <div>
          <div className="mb-1.5 text-xs text-neutral-500">The screenshot</div>
          <div className="overflow-hidden rounded-lg border border-neutral-900/15 bg-white shadow-[0_1px_2px_rgb(0_0_0/0.06)]">
            <div className="flex items-center gap-1.5 border-b border-neutral-900/10 bg-neutral-50 px-2.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-neutral-300" />
              <span className="h-2 w-2 rounded-full bg-neutral-300" />
              <span className="ml-1.5 truncate font-mono text-[10px] text-neutral-500">shop.example/orders/1042</span>
            </div>
            <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="block h-auto w-full" aria-hidden>
              {/* The heading: in the outline the agent gets, but not something to click. */}
              <rect x={10} y={14} width={150} height={20} rx={3} className="fill-neutral-200" />
              {/* e4: link */}
              <text x={10} y={65} fontSize={13} className="fill-[rgb(150_110_70)]" textDecoration="underline">
                Details
              </text>
              {/* e7: textbox */}
              <rect x={10} y={80} width={380} height={120} rx={4} className="fill-white stroke-neutral-300" />
              <text x={18} y={100} fontSize={12} className="fill-neutral-400">
                Message
              </text>
              {/* e9: button */}
              <rect x={300} y={220} width={90} height={30} rx={5} className="fill-neutral-900" />
              <text x={345} y={239.5} fontSize={12} textAnchor="middle" className="fill-white">
                Send
              </text>

              {/* Outline boxes, drawn over the page at their [x, y, w, h]. */}
              {OUTLINE.map((o) => {
                const [x, y, w, h] = o.box
                const on = active === o.ref
                return (
                  <g key={o.ref} className="transition-opacity duration-200 motion-reduce:transition-none" opacity={active && !on ? 0.25 : 1}>
                    <rect
                      x={x - 2}
                      y={y - 2}
                      width={w + 4}
                      height={h + 4}
                      rx={4}
                      fill={on ? 'rgb(196 162 122 / 0.18)' : 'none'}
                      stroke="rgb(150 110 70)"
                      strokeWidth={on ? 2 : 1.25}
                      strokeDasharray={on ? undefined : '4 3'}
                    />
                    <rect x={x + w - 22} y={y - 9} width={22} height={14} rx={3} fill="rgb(150 110 70)" />
                    <text x={x + w - 11} y={y + 1.5} fontSize={9.5} textAnchor="middle" className="fill-white font-mono">
                      {o.ref}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        {/* The text half: the outline the model reads. */}
        <div>
          <div className="mb-1.5 text-xs text-neutral-500">The text that comes with it</div>
          <div className="rounded-lg bg-neutral-900 p-3.5 font-mono text-[12px] leading-5 text-neutral-300">
            <div>status: ok</div>
            <div>
              view: <span className="text-white">8b84dcf2.1.2</span>
            </div>
            <div>title: Orders</div>
            <div className="truncate">url: https://shop.example/orders/1042</div>
            <div>focused: e4</div>
            <div>outline:</div>
            <ul>
              {OUTLINE.map((o) => (
                <li key={o.ref}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(o.ref)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(o.ref)}
                    onBlur={() => setActive(null)}
                    onClick={() => setActive(active === o.ref ? null : o.ref)}
                    aria-pressed={active === o.ref}
                    className={`-mx-1 block w-[calc(100%+0.5rem)] truncate rounded px-1 text-left transition-colors ${
                      active === o.ref ? 'bg-[rgb(196_162_122/0.35)] text-white' : 'hover:bg-white/10'
                    }`}
                  >
                    <span className="text-[rgb(222_190_150)]">{o.ref}</span> {o.role} "{o.name}" [{o.box.join(',')}]
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <ul className="mt-3 space-y-1.5 text-xs leading-5 text-neutral-600">
            <li>
              <span className="font-mono text-neutral-900">view</span> names this exact picture. The next act must
              cite it.
            </li>
            <li>
              <span className="font-mono text-neutral-900">e4</span>, <span className="font-mono text-neutral-900">e7</span>,{' '}
              <span className="font-mono text-neutral-900">e9</span> are refs the agent clicks by name instead of
              guessing pixels. Tap one to find it.
            </li>
          </ul>
        </div>
      </div>
    </Panel>
  )
}

export default AnnotatedView

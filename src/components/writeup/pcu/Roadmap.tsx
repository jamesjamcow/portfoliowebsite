import type { ReactNode } from 'react'

/** Figure: the README's roadmap as a vertical timeline. Done items are filled, the rest hollow. */

const ITEMS: { done: boolean; title: string; detail: ReactNode }[] = [
  {
    done: true,
    title: 'Phase 1',
    detail: 'Scheduler, step engine, daemon and the four tools, on simulated pages. Kits for both spikes.',
  },
  {
    done: false,
    title: 'Run spikes S1 and S2 on the real Mac',
    detail: 'About 30 minutes each. Both kits clean up after themselves.',
  },
  { done: false, title: 'Chrome backend', detail: 'Tab placement picked from the S1 report.' },
  { done: false, title: 'Mac window backend', detail: 'Routes picked from the S2 report.' },
  {
    done: false,
    title: 'Living alongside me',
    detail: 'Back off when I touch the keyboard or mouse, a pause, a menu bar status item.',
  },
]

function Roadmap() {
  return (
    <ol className="relative mt-8 space-y-5 pl-7">
      <span aria-hidden className="absolute top-2 bottom-2 left-[0.4375rem] w-px bg-neutral-900/15" />
      {ITEMS.map((item) => (
        <li key={item.title} className="relative">
          <span
            aria-hidden
            className={`absolute top-1.5 -left-7 h-3.5 w-3.5 rounded-full border-2 ${
              item.done ? 'border-neutral-900 bg-neutral-900' : 'border-neutral-900/30 bg-white'
            }`}
          />
          <div className="flex items-baseline gap-2">
            <span className="font-medium text-neutral-900">{item.title}</span>
            <span className={`text-xs ${item.done ? 'text-[rgb(150_110_70)]' : 'text-neutral-400'}`}>
              {item.done ? 'done' : 'to do'}
            </span>
          </div>
          <p className="mt-0.5 text-sm leading-6 text-neutral-600">{item.detail}</p>
        </li>
      ))}
    </ol>
  )
}

export default Roadmap

import { Panel } from '../Prose'

/**
 * Figure: where one computer use step spends its time, drawn to scale. Durations are the middle
 * of the ranges in the repo's README and design doc: thinking 3–8 s, click about 0.5 s, page
 * settling 0.5–1.5 s, screenshot about 0.4 s. Only the click and the screenshot need the screen.
 */

type Part = { name: string; seconds: number; range: string; screen: boolean; fill: string }

const PARTS: Part[] = [
  { name: 'Model thinks', seconds: 5.5, range: '3–8 s', screen: false, fill: 'bg-neutral-900/[0.09]' },
  { name: 'Click', seconds: 0.5, range: '~0.5 s', screen: true, fill: 'bg-neutral-900' },
  { name: 'Page settles', seconds: 1, range: '0.5–1.5 s', screen: false, fill: 'bg-[rgb(196_162_122/0.5)]' },
  { name: 'Screenshot', seconds: 0.4, range: '~0.4 s', screen: true, fill: 'bg-[rgb(150_110_70)]' },
]

const TOTAL = PARTS.reduce((sum, p) => sum + p.seconds, 0)
const ON_SCREEN = PARTS.filter((p) => p.screen).reduce((sum, p) => sum + p.seconds, 0)

function StepAnatomy() {
  return (
    <Panel>
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-neutral-900">One step, to scale</span>
        <span className="text-neutral-500 tabular-nums">about {TOTAL.toFixed(1)} s</span>
      </div>

      <div className="mt-3 flex h-9 gap-[2px]" aria-hidden>
        {PARTS.map((p) => (
          <div
            key={p.name}
            className={`h-full rounded-[4px] ${p.fill}`}
            style={{ flexGrow: p.seconds, flexBasis: 0, minWidth: 3 }}
          />
        ))}
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
        {PARTS.map((p) => (
          <li key={p.name} className="flex gap-2">
            <span aria-hidden className={`mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] ${p.fill}`} />
            <span>
              <span className="block leading-5 text-neutral-900">{p.name}</span>
              <span className="block text-xs leading-5 text-neutral-500 tabular-nums">
                {p.range} · {p.screen ? 'needs the screen' : 'screen free'}
              </span>
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-4 border-t border-neutral-900/10 pt-3 text-sm text-neutral-600">
        The screen is needed for about{' '}
        <span className="text-neutral-900 tabular-nums">{ON_SCREEN.toFixed(1)} s</span> of every{' '}
        <span className="tabular-nums">{TOTAL.toFixed(1)} s</span>, roughly{' '}
        <span className="text-neutral-900 tabular-nums">{Math.round((ON_SCREEN / TOTAL) * 100)}%</span>.
      </p>
    </Panel>
  )
}

export default StepAnatomy

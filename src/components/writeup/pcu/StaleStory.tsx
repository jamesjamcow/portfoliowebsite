import { Panel } from '../Prose'

/**
 * Figure: the failure that time sharing adds, in two frames. The model decided to click Details
 * from a screenshot; by the time its turn comes, a banner covers the link. The live hit test
 * catches it, so nothing is sent (design.md decision 4, "Staleness is two checks"). Had the
 * link merely moved, the check would follow it to its new spot; only something on top stops it.
 * A drawing, not a capture: the page is the simulated one from phase 1.
 */

function Screen({ banner }: { banner: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-neutral-900/15 bg-white">
      <div className="flex items-center gap-1 border-b border-neutral-900/10 bg-neutral-50 px-2 py-1">
        <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
        <span className="h-1.5 w-1.5 rounded-full bg-neutral-300" />
      </div>
      <div className="space-y-2 p-3">
        <div className="h-3 w-1/3 rounded-sm bg-neutral-200" />
        <div className="text-[11px] leading-4 text-[rgb(150_110_70)] underline">Details</div>
        <div className="h-10 rounded-sm border border-neutral-300" />
        <div className="flex justify-end">
          <span className="rounded bg-neutral-900 px-3 py-1 text-[11px] text-white">Send</span>
        </div>
      </div>
      {banner && (
        <div className="absolute inset-x-2 top-8 rounded-md bg-neutral-800 px-2.5 py-1.5 text-[11px] leading-4 text-white shadow-md">
          A banner slides in
        </div>
      )}
    </div>
  )
}

function StaleStory() {
  return (
    <Panel className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
      <div>
        <div className="mb-1.5 flex items-baseline justify-between text-xs">
          <span className="text-neutral-900">What the model saw</span>
          <span className="font-mono text-neutral-500">view …1.2</span>
        </div>
        <Screen banner={false} />
        <p className="mt-2 text-xs leading-5 text-neutral-500">It decides: click Details.</p>
      </div>

      <div className="text-center text-xs leading-5 text-neutral-500">
        <div>a few seconds of thinking</div>
        <div aria-hidden className="text-neutral-400">
          <span className="sm:hidden">↓</span>
          <span className="hidden sm:inline">→</span>
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-baseline justify-between text-xs">
          <span className="text-neutral-900">The screen when its turn comes</span>
        </div>
        <Screen banner />
        <p className="mt-2 text-xs leading-5 text-neutral-500">
          The banner now sits on top of Details. A click there would hit the banner.
        </p>
      </div>
    </Panel>
  )
}

export default StaleStory

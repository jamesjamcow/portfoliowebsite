import { Panel } from '../Prose'

/**
 * Figure: the four tools as an agent uses them (README "The four tools"). Open once, then loop
 * act → next view, then close. The model's thinking happens between calls, outside every tool.
 */

const TOOLS: { name: string; does: string; returns: string }[] = [
  { name: 'surface_open', does: 'Claim a tab or a Mac window', returns: 'a surface and its first view' },
  { name: 'surface_look', does: 'Look again without acting', returns: 'a fresh view' },
  { name: 'surface_act', does: 'Click, type, key, scroll, drag, navigate or wait', returns: 'ok and the next view, or stale, held, gone' },
  { name: 'surface_close', does: 'Let the surface go', returns: 'a confirmation' },
]

function ToolLoop() {
  return (
    <Panel>
      <ul className="grid gap-2 sm:grid-cols-2">
        {TOOLS.map((t) => (
          <li key={t.name} className="rounded-lg border border-neutral-900/10 bg-white/70 px-3 py-2.5">
            <div className="font-mono text-[13px] text-neutral-900">{t.name}</div>
            <div className="mt-0.5 text-sm leading-5 text-neutral-700">{t.does}</div>
            <div className="mt-1 text-xs leading-5 text-neutral-500">→ {t.returns}</div>
          </li>
        ))}
      </ul>

      {/* The loop an agent runs. */}
      <div className="mt-5 border-t border-neutral-900/10 pt-4">
        <div className="text-xs tracking-wide text-neutral-500 uppercase">One agent’s whole job</div>
        <ol className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm">
          <li className="rounded-md bg-neutral-900/[0.06] px-2 py-1 font-mono text-[12.5px] text-neutral-800">open</li>
          <li aria-hidden className="text-neutral-400">→</li>
          <li className="flex items-center gap-2 rounded-lg border border-dashed border-[rgb(150_110_70/0.5)] px-2 py-1.5">
            <span className="rounded-md bg-[rgb(196_162_122/0.3)] px-2 py-0.5 text-neutral-800">model decides</span>
            <span aria-hidden className="text-neutral-400">→</span>
            <span className="rounded-md bg-neutral-900/[0.06] px-2 py-0.5 font-mono text-[12.5px] text-neutral-800">act</span>
            <span aria-hidden className="text-neutral-400">↺</span>
            <span className="text-xs text-neutral-500">repeat</span>
          </li>
          <li aria-hidden className="text-neutral-400">→</li>
          <li className="rounded-md bg-neutral-900/[0.06] px-2 py-1 font-mono text-[12.5px] text-neutral-800">close</li>
        </ol>
        <p className="mt-3 text-xs leading-5 text-neutral-500">
          Each <span className="font-mono">act</span> returns the next view, so one step is one call. The thinking
          happens between calls, where it holds nothing.
        </p>
      </div>
    </Panel>
  )
}

export default ToolLoop

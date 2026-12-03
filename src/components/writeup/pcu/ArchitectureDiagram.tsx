import type { ReactNode } from 'react'
import { Panel } from '../Prose'

/**
 * Figure: how the processes connect (README "How it works", design.md "Processes"). Agent
 * sessions on the left each start their own MCP shim; every shim talks to the one daemon; the
 * daemon is the only thing that touches Chrome and the Mac. Plain HTML so it reflows: three
 * columns on wide screens, stacked on phones.
 */

function Box({ title, sub, strong = false }: { title: string; sub?: ReactNode; strong?: boolean }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2 text-sm leading-5 ${
        strong ? 'border-neutral-900/25 bg-white/90' : 'border-neutral-900/10 bg-white/60'
      }`}
    >
      <div className="text-neutral-900">{title}</div>
      {sub && <div className="mt-0.5 text-xs leading-4 text-neutral-500">{sub}</div>}
    </div>
  )
}

/** A column label: how many of this thing there are. */
function Count({ children }: { children: ReactNode }) {
  return <div className="mb-2 text-[11px] tracking-wide text-neutral-500 uppercase">{children}</div>
}

/** A connector: a right arrow on wide screens, a down arrow on phones, with a small label. */
function Wire({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-1 py-2 text-[11px] text-neutral-500 sm:px-1 sm:py-0 sm:pt-6">
      <span>{label}</span>
      <span aria-hidden className="text-neutral-400">
        <span className="sm:hidden">↓</span>
        <span className="hidden sm:inline">→</span>
      </span>
    </div>
  )
}

const MODULES: [string, string][] = [
  ['scheduler', 'who gets the screen next'],
  ['steps', 'open, look, act, close'],
  ['registry', 'who owns which surface; 8 at most'],
  ['policy', 'held sends, allowed sites'],
]

function ArchitectureDiagram() {
  return (
    <Panel>
      <div
        role="img"
        aria-label="Three agent sessions each run an MCP shim. All shims connect over a Unix socket to one daemon, which contains the scheduler, steps, registry and policy modules. The daemon alone drives the Chrome extension and the Swift Mac helper."
        className="grid sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.35fr)_auto_minmax(0,1fr)]"
      >
        <div>
          <Count>One per agent session</Count>
          <div className="space-y-2">
            <Box title="Claude Code session" sub="+ its MCP shim" />
            <Box title="T3 thread" sub="+ its MCP shim" />
            <Box title="claude -p worker" sub="+ its MCP shim" />
          </div>
        </div>

        <Wire label="Unix socket" />

        <div>
          <Count>One per Mac</Count>
          <div className="rounded-xl border border-neutral-900/25 bg-[rgb(196_162_122/0.18)] p-3">
            <div className="text-sm font-medium text-neutral-900">daemon</div>
            <div className="text-xs leading-4 text-neutral-500">never calls a model</div>
            <ul className="mt-3 grid grid-cols-2 gap-1.5">
              {MODULES.map(([name, what]) => (
                <li key={name} className="rounded-md bg-white/80 px-2 py-1.5">
                  <div className="font-mono text-xs text-neutral-900">{name}</div>
                  <div className="text-[11px] leading-4 text-neutral-500">{what}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Wire label="drives" />

        <div>
          <Count>The real machine</Count>
          <div className="space-y-2">
            <Box strong title="Chrome extension" sub="my real profile · only tabs it opened" />
            <Box strong title="mac-helper (Swift)" sub="Accessibility · ScreenCaptureKit" />
          </div>
        </div>
      </div>
    </Panel>
  )
}

export default ArchitectureDiagram

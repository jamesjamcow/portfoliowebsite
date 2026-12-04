import type { ReactNode } from 'react'

/**
 * Figure: the four facts that shaped the design, each with the decision it forced. From the
 * "Problem" section of docs/design.md and docs/research/grounding.md.
 */

const FACTS: { fact: string; detail: ReactNode; so: ReactNode }[] = [
  {
    fact: 'Every session runs its own copy of the tools',
    detail:
      'An MCP server (the plugin that gives Claude Code new tools) starts once per session. Four sessions means four copies, but still one cursor.',
    so: 'One long lived background program, the daemon, owns the screen. Each copy just forwards to it.',
  },
  {
    fact: 'Nobody knows if background tabs take clicks',
    detail:
      'A 2018 Chrome DevTools issue says input waits until a tab is active. Playwright gets around it with launch flags I can’t count on in the Chrome I already have open.',
    so: 'The design has to work either way, without changing what agents call.',
  },
  {
    fact: 'The shared part can’t think',
    detail: 'The agents run inside Claude Code on my subscription. The daemon never calls a model.',
    so: 'All it can do is make each look and click safe and well timed.',
  },
  {
    fact: 'It’s my real, signed in browser',
    detail: 'I’m logged in to everything there. A misplaced click is a real click.',
    so: 'Every click is checked right before it happens, and anything that sends waits for me.',
  },
]

function Constraints() {
  return (
    <ol className="mt-8 grid gap-3 sm:grid-cols-2">
      {FACTS.map((f, i) => (
        <li key={f.fact} className="flex flex-col rounded-xl border border-neutral-900/10 bg-white/55 p-4">
          <span className="text-xs text-[rgb(150_110_70)] tabular-nums">{i + 1}</span>
          <span className="mt-1 font-medium leading-6 text-neutral-900">{f.fact}</span>
          <span className="mt-1.5 text-sm leading-6 text-neutral-600">{f.detail}</span>
          <span className="mt-auto pt-3">
            <span className="block border-t border-neutral-900/10 pt-3 text-sm leading-6 text-neutral-800">
              <span className="text-neutral-500">So: </span>
              {f.so}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}

export default Constraints

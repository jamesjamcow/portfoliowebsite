import { Panel } from '../Prose'

/**
 * Figure: what happens to a click on something that sends (design.md "Safety", README "Safety").
 * Five steps from the agent's click to the daemon's own click, with the two ways it ends early.
 * Below, the commit words from DEFAULT_POLICY in src/daemon/policy.ts.
 */

const STEPS: { who: string; what: string }[] = [
  { who: 'Agent', what: 'Asks to click “Send”.' },
  { who: 'Daemon', what: 'Sees a commit word. Saves the exact click with the view and screenshot it came from. Sends nothing.' },
  { who: 'Agent', what: 'Gets held: needs_approval and stops.' },
  { who: 'Me', what: 'A macOS dialog asks. Only Approve counts.' },
  { who: 'Daemon', what: 'Checks the screen again, then makes the saved click itself.' },
]

const ENDINGS = [
  'I dismiss it, or it times out: rejected, nothing clicked.',
  'The target no longer passes the live check, something else was sent to that surface, or 10 minutes passed: the approval goes stale, nothing clicked.',
]

// src/daemon/policy.ts, DEFAULT_POLICY.commitVocabulary
const WORDS = [
  'send',
  'submit',
  'post',
  'publish',
  'pay',
  'buy',
  'purchase',
  'place order',
  'order now',
  'checkout',
  'check out',
  'confirm',
  'delete',
  'trash',
  'transfer',
  'donate',
  'subscribe',
  'book now',
]

const WHO_STYLE: Record<string, string> = {
  Agent: 'bg-neutral-900/[0.07] text-neutral-700',
  Daemon: 'bg-[rgb(196_162_122/0.35)] text-neutral-900',
  Me: 'bg-neutral-900 text-white',
}

function ApprovalFlow() {
  return (
    <Panel>
      <ol className="relative space-y-3">
        {/* The spine joining the steps. */}
        <span aria-hidden className="absolute top-3 bottom-3 left-[1.875rem] w-px bg-neutral-900/10" />
        {STEPS.map((s, i) => (
          <li key={i} className="relative grid grid-cols-[3.75rem_1fr] items-start gap-3">
            <span className={`relative z-10 rounded-full px-2 py-0.5 text-center text-[11px] ${WHO_STYLE[s.who]}`}>
              {s.who}
            </span>
            <span className="text-sm leading-6 text-neutral-800">{s.what}</span>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {ENDINGS.map((e) => (
          <div key={e} className="rounded-lg border border-dashed border-neutral-900/20 px-3 py-2 text-xs leading-5 text-neutral-600">
            {e}
          </div>
        ))}
      </div>

      <div className="mt-5 border-t border-neutral-900/10 pt-4">
        <div className="text-xs text-neutral-500">Words that make a click wait for me</div>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {WORDS.map((w) => (
            <li key={w} className="rounded-full border border-neutral-900/10 bg-white/80 px-2.5 py-0.5 font-mono text-[11.5px] text-neutral-700">
              {w}
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

export default ApprovalFlow

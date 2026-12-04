import { useState, type ReactNode } from 'react'
import { Panel } from './TibbyPanel'

/**
 * Interactive figures for the Tibby write-up: a step by step walk through one request, and a
 * picker that shows which rung of the Mind's ladder handles each example request.
 *
 * Both are plain HTML so they reflow to a phone's width. State changes swap content instantly;
 * the only animation is a colour transition, and it's off under reduced motion.
 */

/** A JSON frame as it crosses the hub, with who sent it and who gets it. */
function Frame({ from, to, children }: { from: string; to: string; children: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-xs text-neutral-500">
        {from} <span aria-hidden>→</span>
        <span className="sr-only">to</span> {to}
      </p>
      {/* Frames are broken to fit a phone; the rare longer line wraps instead of scrolling. */}
      <pre className="overflow-x-auto rounded-md bg-[rgb(250_247_242)] px-3 py-2 font-mono text-[11.5px] leading-[1.6] whitespace-pre-wrap text-neutral-800 ring-1 ring-neutral-900/[0.08] [overflow-wrap:anywhere] sm:whitespace-pre">
        <code>{children}</code>
      </pre>
    </div>
  )
}

type Part = 'you' | 'mouth' | 'mind' | 'hands' | 'realtime' | 'responses'

type Step = {
  title: string
  active: Part[]
  body: ReactNode
  frames?: { from: string; to: string; json: string }[]
  aside?: ReactNode
}

// Frame shapes come from CONTRACT.md and mind/PROTOCOL-V2.md. The screen and tap frames are
// CONTRACT.md's own Gmail examples; the rest carry this request's words. The plan is the last
// three steps of the one Stage's dashboard shows, without the first version's walk to Gmail
// through the home screens.
const STEPS: Step[] = [
  {
    title: 'You ask',
    active: ['you', 'mouth', 'realtime', 'mind'],
    body: (
      <>
        You double press the side button and talk. The Mouth streams your voice to OpenAI Realtime,
        which writes down what you said and hands it over as a request. The Mouth is a receptionist:
        it passes messages on and never decides what happens on the phone.
      </>
    ),
    frames: [
      {
        from: 'Mouth',
        to: 'Mind',
        json: '{"type":"request",\n "text":\n  "Reply to Sarah and tell her 3 works",\n "heard":\n  "reply to sarah and tell her 3 works"}',
      },
    ],
  },
  {
    title: 'The Mind plans',
    active: ['mind', 'responses'],
    body: (
      <>
        No shortcut in code fits a reply in an email thread, so the Mind makes one call to the
        router model. It turns the request into a short plan. Each step comes with a check written
        before anything happens, so “done” has to be proven later.
      </>
    ),
    aside: (
      <ol className="space-y-1.5 text-sm">
        {[
          ['Open Sarah’s email', 'to reply in the same thread'],
          ['Write the reply', 'tell her 3 works'],
          ['Send it', 'marked as something you can’t take back'],
        ].map(([goal, why], index) => (
          <li key={goal} className="flex gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral-900/[0.07] text-[11px] text-neutral-600 tabular-nums">
              {index + 1}
            </span>
            <span>
              <span className="text-neutral-900">{goal}</span>
              <span className="text-neutral-500"> · {why}</span>
            </span>
          </li>
        ))}
      </ol>
    ),
  },
  {
    title: 'Hands reads the screen',
    active: ['mind', 'hands'],
    body: (
      <>
        The Mind asks Hands what’s on the screen. Hands doesn’t send a picture. It sends the list of
        buttons and labels that Android already keeps for screen readers: what each thing says,
        where it is, and whether it can be tapped.
      </>
    ),
    frames: [
      { from: 'Mind', to: 'Hands', json: '{"type":"screen","to":"hands",\n "id":"m1"}' },
      {
        from: 'Hands',
        to: 'Mind',
        json: '{"type":"screen_result","re":"m1",\n "app":"com.google.android.gm",\n "nodes":[{"n":0,"text":"Reply",\n   "cls":"Button","tap":true,\n   "bounds":[840,2100,1040,2220]}, …]}',
      },
    ],
  },
  {
    title: 'A small model picks the taps',
    active: ['mind', 'responses', 'hands'],
    body: (
      <>
        That text goes to a small, fast model, the executor. It plans up to four actions at once and
        says what each one should lead to. (If the screen hasn’t changed since the last read, Hands
        just says so instead of sending the whole list again.)
      </>
    ),
    frames: [
      {
        from: 'Mind',
        to: 'Hands',
        json: '{"type":"act","to":"hands","id":"m2",\n "do":"tap","on":{"text":"Reply"},\n "then_screen":true}',
      },
    ],
  },
  {
    title: 'The cursor moves, Tibby talks',
    active: ['hands', 'mind', 'mouth', 'you', 'realtime'],
    body: (
      <>
        Hands glides a cursor to Reply before it taps, so you can see what’s about to happen. At the
        same moment the Mind sends the Mouth a short line to say in your earbuds. Hands answers each
        action with the screen that followed it.
      </>
    ),
    frames: [
      { from: 'Hands', to: 'Mind', json: '{"type":"act_result","re":"m2",\n "ok":true,"screen":{…}}' },
      {
        from: 'Mind',
        to: 'Mouth',
        json: '{"type":"progress","to":"mouth",\n "task":"t1",\n "text":"Writing the reply.",\n "priority":"when_idle"}',
      },
    ],
  },
  {
    title: 'Code checks the work',
    active: ['mind', 'responses'],
    body: (
      <>
        After each step, plain code compares the screen with the check from the plan: which app is in
        front, whether a label is showing, what a field holds. Code decides on its own only when its
        check really proves the step. When a check is weak (say it only shows that Gmail is open, or
        the planner model wrote it, as for this reply), a quick model check looks at the screen
        instead. A model just saying “done” isn’t evidence.
      </>
    ),
  },
  {
    title: 'It asks before sending',
    active: ['mind', 'mouth', 'you', 'realtime'],
    body: (
      <>
        Sending can’t be undone, so the Mind stops and asks. The Mouth reads out the summary and
        listens. The Mind goes ahead only if the voice model says yes <em>and</em> your own words are a
        yes with no “wait” or “don’t” in them.
      </>
    ),
    frames: [
      {
        from: 'Mind',
        to: 'Mouth',
        json: '{"type":"confirm_request",\n "to":"mouth","id":"m7",\n "summary":\n  "Reply to Sarah: \\"3 works\\"",\n "risk":"irreversible"}',
      },
      { from: 'Mouth', to: 'Mind', json: '{"type":"confirm_reply","re":"m7",\n "ok":true,"heard":"yeah go ahead"}' },
    ],
  },
  {
    title: 'Sent',
    active: ['hands', 'mind', 'responses', 'mouth', 'you', 'realtime'],
    body: (
      <>
        Hands taps Send, a quick model check confirms on screen that it went (the planner wrote this
        step’s check, so code alone doesn’t count it), and Tibby tells you. In the simulated run
        charted below, recorded before that model check was added, the whole reply took 7.7 s and
        four model calls (one to plan, three to pick taps), and the Mind sent its first action 0.7 s
        after the request.
      </>
    ),
  },
]

const PARTS: { id: Part; name: string; note: string }[] = [
  { id: 'you', name: 'You', note: 'earbuds' },
  { id: 'mouth', name: 'Mouth', note: 'the voice' },
  { id: 'mind', name: 'Mind', note: 'the brain' },
  { id: 'hands', name: 'Hands', note: 'reads, taps' },
]

const CLOUD: { id: Part; name: string; under: Part }[] = [
  { id: 'realtime', name: 'OpenAI Realtime', under: 'mouth' },
  { id: 'responses', name: 'OpenAI Responses', under: 'mind' },
]

const PARTS_AND_CLOUD: { id: Part; name: string }[] = [...PARTS, ...CLOUD]

const activeBox = 'border-[rgb(154_79_28/0.55)] bg-[rgb(196_162_122/0.28)] text-neutral-900'
const idleBox = 'border-neutral-900/10 bg-white/70 text-neutral-500'

/** A small map of the parts, lighting up the ones the current step uses. */
function PartsMap({ active }: { active: Part[] }) {
  const on = (part: Part) => active.includes(part)
  return (
    <div aria-hidden className="text-center text-xs leading-4">
      <div className="grid grid-cols-4 gap-2">
        {PARTS.map((part) => {
          const cloud = CLOUD.find((entry) => entry.under === part.id)
          return (
            <div key={part.id} className="flex min-h-9 items-end justify-center">
              {cloud && (
                <div
                  className={`w-full rounded-md border border-dashed px-1 py-1.5 motion-safe:transition-colors ${
                    on(cloud.id) ? activeBox : idleBox
                  }`}
                >
                  {cloud.name}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {PARTS.map((part) => (
          <div
            key={part.id}
            className={`rounded-lg border px-1 py-2 motion-safe:transition-colors ${on(part.id) ? activeBox : idleBox}`}
          >
            <span className={`block text-[13px] font-medium ${on(part.id) ? 'text-neutral-900' : 'text-neutral-500'}`}>
              {part.name}
            </span>
            <span className="block">{part.note}</span>
          </div>
        ))}
      </div>
      {/* The hub runs under the three parts on the phone; You aren't connected to it. */}
      <div className="mt-2 grid grid-cols-4 gap-2">
        <div />
        <div className="col-span-3 rounded-md bg-neutral-900/[0.05] px-2 py-1 font-mono text-[10.5px] text-neutral-600">
          hub on the phone · ws://127.0.0.1:8765
        </div>
      </div>
    </div>
  )
}

/** One request, “reply to Sarah and tell her 3 works”, step by step through the parts. */
export function RequestWalkthrough() {
  const [index, setIndex] = useState(0)
  const step = STEPS[index]
  const last = STEPS.length - 1

  return (
    <Panel
      wide
      caption="The frames are the real message shapes from the project’s contract, trimmed to the fields that matter here; the screen and tap frames are its own Gmail examples. Tibby’s parts never call each other directly. Everything goes through the hub as JSON."
    >
      <p className="text-sm font-medium text-neutral-900">“Reply to Sarah and tell her 3 works”</p>
      <p className="mt-0.5 text-xs text-neutral-500">Step through one request. The parts it uses light up.</p>

      <div className="mt-5">
        <PartsMap active={step.active} />
        <p className="sr-only">
          Parts used in this step: {PARTS_AND_CLOUD.filter((part) => step.active.includes(part.id))
            .map((part) => part.name)
            .join(', ')}
          .
        </p>
      </div>

      {/* The controls sit above the step, so they stay put while its height changes. */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Steps">
          {STEPS.map((entry, stepIndex) => (
            <button
              key={entry.title}
              type="button"
              onClick={() => setIndex(stepIndex)}
              aria-label={`Step ${stepIndex + 1}: ${entry.title}`}
              aria-current={stepIndex === index ? 'step' : undefined}
              className={`flex size-7 items-center justify-center rounded-full text-xs tabular-nums outline-offset-2 motion-safe:transition-colors ${
                stepIndex === index
                  ? 'bg-neutral-900 text-white'
                  : stepIndex < index
                    ? 'bg-[rgb(196_162_122/0.35)] text-neutral-800 hover:bg-[rgb(196_162_122/0.5)]'
                    : 'bg-neutral-900/[0.06] text-neutral-600 hover:bg-neutral-900/10'
              }`}
            >
              {stepIndex + 1}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => setIndex(index - 1)}
            disabled={index === 0}
            className="rounded-md px-2 py-1 text-neutral-600 outline-offset-2 hover:text-neutral-900 disabled:opacity-35 disabled:hover:text-neutral-600"
          >
            ← Back
          </button>
          <button
            type="button"
            onClick={() => setIndex(index === last ? 0 : index + 1)}
            className="rounded-md bg-neutral-900 px-3 py-1 text-white outline-offset-2 hover:bg-neutral-700"
          >
            {index === last ? 'Start over' : 'Next →'}
          </button>
        </div>
      </div>

      <div className="mt-5 border-t border-neutral-900/10 pt-5">
        {/* Only the title is announced; the step's text and frames are there to read. */}
        <p aria-live="polite" className="font-serif text-lg font-medium text-neutral-900">
          <span className="sr-only">
            Step {index + 1} of {STEPS.length}:{' '}
          </span>
          {step.title}
        </p>
        <p className="mt-1.5 text-[15px] leading-6.5">{step.body}</p>
        {step.aside && <div className="mt-4">{step.aside}</div>}
        {step.frames && (
          <div className="mt-4 space-y-3">
            {step.frames.map((frame) => (
              <Frame key={frame.json} from={frame.from} to={frame.to}>
                {frame.json}
              </Frame>
            ))}
          </div>
        )}
      </div>
    </Panel>
  )
}

type Station = 'match' | 'router' | 'recipe' | 'executor' | 'escalation'
type Outcome = 'handled' | 'passed' | 'skipped'

const STATIONS: { id: Station; name: string; what: string; cost: string }[] = [
  {
    id: 'match',
    name: 'Shortcut, matched in code',
    what: 'Android already knows how to open a drafted email (mailto:), a text, an alarm or a map route.',
    cost: 'no model call',
  },
  {
    id: 'router',
    name: 'Router',
    what: 'A small model turns the request into tasks and steps, each with a check.',
    cost: '1 small model call',
  },
  {
    id: 'recipe',
    name: 'Saved recipe',
    what: 'A step that worked before, saved with how to find each control again and replayed in code, each action checked.',
    cost: 'no executor call',
  },
  {
    id: 'executor',
    name: 'Executor',
    what: 'The same small model reads the screen as text and plans up to four actions at a time.',
    cost: '1 small call per batch',
  },
  {
    id: 'escalation',
    name: 'Escalation',
    what: 'After two misses in a row, or a screen the text can’t describe, a larger model gets a screenshot.',
    cost: '1 large call, at most 2 per task',
  },
]

type Example = {
  ask: string
  path: Record<Station, Outcome>
  total: string
  /** When the Mind sent its first action. */
  first: string
  calls: string
  note: string
}

// mind/STATUS.md, "v2 rebuild on OpenAI": `npm run story:sim`, the real Mind on a pretend phone
// at real speed with assumed model latencies. Totals include 0.8 s per spoken "yes".
const EXAMPLES: Example[] = [
  {
    ask: 'Send an email to Hamza saying I’m running late',
    path: { match: 'handled', router: 'skipped', recipe: 'skipped', executor: 'skipped', escalation: 'skipped' },
    total: '1.8 s',
    first: '3 ms',
    calls: '0',
    note: 'Matched in code. Android opens a drafted email, and Tibby asks before sending. The first version took about ten model calls for this.',
  },
  {
    ask: 'Open Spotify, then text Alex I’m late, then call Mom',
    path: { match: 'handled', router: 'skipped', recipe: 'skipped', executor: 'skipped', escalation: 'skipped' },
    total: '4.4 s',
    first: '3 ms',
    calls: '0',
    note: 'Split into three tasks, each matched to a shortcut and run in order. The first version had one task slot and couldn’t do this at all.',
  },
  {
    ask: 'Reply to Sarah and tell her 3 works',
    path: { match: 'passed', router: 'handled', recipe: 'passed', executor: 'handled', escalation: 'skipped' },
    total: '7.7 s',
    first: '0.7 s',
    calls: '4',
    note: 'No shortcut fits and nothing is saved yet, so the router plans it and the executor drives Gmail. One router call and three executor calls.',
  },
  {
    ask: 'The same reply, asked again',
    path: { match: 'passed', router: 'handled', recipe: 'handled', executor: 'skipped', escalation: 'skipped' },
    total: '3.4 s',
    first: '0.7 s',
    calls: '1',
    note: 'The router still plans it, but the steps that worked last time are saved as a recipe and replayed in code.',
  },
]

const OUTCOME_LABEL: Record<Outcome, string> = {
  handled: 'does the work',
  passed: 'checked, nothing here',
  skipped: 'not needed',
}

/** Pick a request and see which rungs of the ladder it touches. */
export function LadderExplorer() {
  const [index, setIndex] = useState(2)
  const example = EXAMPLES[index]
  const working = STATIONS.filter((station) => example.path[station.id] === 'handled')

  return (
    <Panel caption="Simulated: the real Mind on a pretend phone that moves at real phone speed, with assumed model latencies (router 0.7 s, executor 0.9 s). Totals include 0.8 s for each spoken yes before a send or a call. “First action” is when the Mind sent it, before the cursor glides. Model calls are the Mind’s, recorded before the planner’s own checks started getting a model check, so a replayed recipe could now add one. None of these needed the last rung; the real weather run at the top of this page used it once.">
      <p className="text-sm font-medium text-neutral-900">Try a request</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Example requests">
        {EXAMPLES.map((entry, entryIndex) => (
          <button
            key={entry.ask}
            type="button"
            onClick={() => setIndex(entryIndex)}
            aria-pressed={entryIndex === index}
            className={`rounded-full border px-3 py-1 text-left text-[13px] leading-5 outline-offset-2 motion-safe:transition-colors ${
              entryIndex === index
                ? 'border-neutral-900 bg-neutral-900 text-white'
                : 'border-neutral-900/15 bg-white/70 text-neutral-700 hover:border-neutral-900/35'
            }`}
          >
            “{entry.ask}”
          </button>
        ))}
      </div>

      <p aria-live="polite" className="sr-only">
        {working.map((station) => station.name).join(' and ')} {working.length === 1 ? 'does' : 'do'} the
        work. Done in {example.total}, {example.calls} model {example.calls === '1' ? 'call' : 'calls'}.
      </p>

      <ol className="mt-6 space-y-2">
        {STATIONS.map((station, stationIndex) => {
          const outcome = example.path[station.id]
          return (
            <li
              key={station.id}
              className={`grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 rounded-lg border px-3 py-2.5 motion-safe:transition-colors sm:grid-cols-[1.75rem_minmax(0,1fr)_9.5rem] ${
                outcome === 'handled'
                  ? 'border-[rgb(154_79_28/0.45)] bg-[rgb(196_162_122/0.22)]'
                  : outcome === 'passed'
                    ? 'border-neutral-900/15 bg-white/70'
                    : 'border-dashed border-neutral-900/15 bg-white/40'
              }`}
            >
              <span
                className={`mt-0.5 flex size-6 items-center justify-center rounded-full text-xs tabular-nums ${
                  outcome === 'handled' ? 'bg-[#9a4f1c] text-white' : 'bg-neutral-900/[0.07] text-neutral-600'
                }`}
              >
                {stationIndex + 1}
              </span>
              <div className="min-w-0">
                <p className={`text-sm font-medium ${outcome === 'skipped' ? 'text-neutral-600' : 'text-neutral-900'}`}>
                  {station.name}
                </p>
                <p className="text-[13px] leading-5 text-neutral-600">{station.what}</p>
              </div>
              <div className="col-start-2 mt-1.5 text-xs leading-5 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:text-right">
                <p className={outcome === 'handled' ? 'font-medium text-[#7a3d14]' : 'text-neutral-600'}>
                  {OUTCOME_LABEL[outcome]}
                </p>
                <p className="text-neutral-600">{station.cost}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        {[
          ['Done in', example.total],
          ['First action', example.first],
          ['Model calls', example.calls],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg bg-neutral-900/[0.04] px-2 py-2.5">
            <p className="font-serif text-xl font-medium text-neutral-900 tabular-nums">{value}</p>
            <p className="text-xs text-neutral-600">{label}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-neutral-600">{example.note}</p>
    </Panel>
  )
}

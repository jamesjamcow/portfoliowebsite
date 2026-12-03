import { useEffect } from 'react'
import showcase800Avif from '../assets/parallel-computer-use/showcase-800.avif'
import showcase800Webp from '../assets/parallel-computer-use/showcase-800.webp'
import showcase1400Avif from '../assets/parallel-computer-use/showcase-1400.avif'
import showcase1400Webp from '../assets/parallel-computer-use/showcase-1400.webp'
import Link from '../components/Link'
import { C, Callout, Figure, H2, H3, Lead, Meta, Prose, ShowCode, Stats, Strong, Table } from '../components/writeup/Prose'
import ActPipeline from '../components/writeup/pcu/ActPipeline'
import AnnotatedView from '../components/writeup/pcu/AnnotatedView'
import ApprovalFlow from '../components/writeup/pcu/ApprovalFlow'
import ArchitectureDiagram from '../components/writeup/pcu/ArchitectureDiagram'
import Constraints from '../components/writeup/pcu/Constraints'
import LeaseTimeline from '../components/writeup/pcu/LeaseTimeline'
import LockVsLease from '../components/writeup/pcu/LockVsLease'
import PlacementExplorer from '../components/writeup/pcu/PlacementExplorer'
import Roadmap from '../components/writeup/pcu/Roadmap'
import SlotTakeover from '../components/writeup/pcu/SlotTakeover'
import SpeedupChart from '../components/writeup/pcu/SpeedupChart'
import StaleStory from '../components/writeup/pcu/StaleStory'
import StepAnatomy from '../components/writeup/pcu/StepAnatomy'
import ThinkTimeline from '../components/writeup/pcu/ThinkTimeline'
import ThreadQueue from '../components/writeup/pcu/ThreadQueue'
import ToolLoop from '../components/writeup/pcu/ToolLoop'

/**
 * Write-up for Parallel Computer Use. Facts and numbers come from the project's repo
 * (README, docs/design.md, docs/build-plan.md, docs/research/, PR #1) as of 2026-11-28. Code
 * samples are quoted from src/core/contracts.ts and src/daemon/scheduler.ts; the speedup chart
 * is the output of docs/research/throughput-sim.py; the commit words are DEFAULT_POLICY in
 * src/daemon/policy.ts.
 */

const SECTIONS: { id: string; label: string }[] = [
  { id: 'idle-screen', label: 'The screen is idle most of the time' },
  { id: 'why-not-a-queue', label: 'Why it isn’t just a queue' },
  { id: 'architecture', label: 'How the pieces fit' },
  { id: 'never-holds-the-screen', label: 'The model never holds the screen' },
  { id: 'declaring-exclusivity', label: 'Saying what has to be exclusive' },
  { id: 'staleness', label: 'Never click on a screen the model didn’t see' },
  { id: 'safety', label: 'Send waits for me' },
  { id: 'threads', label: 'Sharing between threads' },
  { id: 'testing', label: 'Testing without a screen' },
  { id: 'where-it-stands', label: 'Where it stands' },
  { id: 'takeaways', label: 'Takeaways' },
]

const n = (id: string) => SECTIONS.findIndex((s) => s.id === id) + 1
const title = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? id

/** A numbered section heading, its text taken from SECTIONS so the contents list can't drift. */
function Section({ id }: { id: string }) {
  return (
    <H2 id={id} n={n(id)}>
      {title(id)}
    </H2>
  )
}

const TOOLS = `
surface_open  { target, group?, label?, allowed_origins? }
              -> surface + first view
surface_look  { surface, after_ms? }
              -> fresh view
surface_act   { surface, seen, action, note? }
              -> ok + next view | stale | held | gone | error
surface_close { surface, leave_open? }
`

const KEYS = `
/**
 * "foreground" = the Mac's real cursor and frontmost window.
 * \`window:<id>\` = the active-tab slot of one agent Chrome window.
 * \`app:<pid>\`  = keyboard focus inside one native app.
 * "*"          = everything (pause). Conflicts with every key set, including the empty one.
 */
export type Key = "foreground" | \`window:\${number}\` | \`app:\${number}\` | "*";

/** Empty set = fully parallel; the scheduler grants it immediately. */
export type Need = ReadonlySet<Key>;
`

const VERIFIED = `
/** Only SurfaceBackend.verify can construct one. Input requires it. */
export interface VerifiedTarget {
  readonly __brand: "VerifiedTarget";
  readonly leaseGen: number;   // 0 when need() was empty and no lease was taken
  readonly planned: Planned;
  readonly resolved: Point[];  // live input points, possibly re-aimed if the element moved
}

export interface SurfaceBackend {
  /** Live check inside the act section. Sends no input. */
  verify(planned: Planned, lease: Lease | null): Promise<VerifiedTarget | Stale>;
  /** Send the input. At most once: never retried, never re-routed after a partial send. */
  deliver(target: VerifiedTarget, lease: Lease | null): Promise<void>;
  // ...need, plan, present, settle, snapshot, dispose
}
`

const ORDER = `
function order(t: Ticket, now: number, agingMs: number) {
  if (t.priority === "user") return [0, 0, 0, t.arrivedAt, t.id];
  const aged = now - t.arrivedAt >= agingMs;
  return aged ? [1, 0, t.arrivedAt, 0, t.id] : [1, 1, -(t.rank ?? 0), t.arrivedAt, t.id];
}
`

function ParallelComputerUsePage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Parallel Computer Use · James Cao'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <article className="mt-11">
      <Link to="/projects" className="text-sm text-neutral-500 transition-colors hover:text-neutral-900">
        ← Projects
      </Link>

      <header className="mt-6">
        <h1 className="font-serif text-4xl font-medium text-neutral-900">Parallel Computer Use</h1>
        <p className="mt-2 text-lg text-neutral-600">Several AI agents sharing one Mac, one screen and one cursor, at the same time.</p>
        <Meta
          items={[
            { label: 'Timeline', value: 'Nov 26 – 28, 2026' },
            { label: 'Tools', value: 'TypeScript, Node, MCP, Chrome extensions (MV3), Swift, Vitest' },
            {
              label: 'Status',
              value: 'Phase 1 of 2. Works end to end on simulated pages; the real Chrome and Mac backends come next.',
            },
          ]}
        />
      </header>

      <figure className="mt-10 lg:-mx-12">
        <picture>
          <source
            type="image/avif"
            srcSet={`${showcase800Avif} 800w, ${showcase1400Avif} 1400w`}
            sizes="(min-width: 64rem) 52rem, 100vw"
          />
          <img
            src={showcase1400Webp}
            srcSet={`${showcase800Webp} 800w, ${showcase1400Webp} 1400w`}
            sizes="(min-width: 64rem) 52rem, 100vw"
            alt="Four Chrome tabs tiled on one screen, each with its own amber agent cursor"
            width={1400}
            height={788}
            decoding="async"
            className="h-auto w-full rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.12),0_12px_32px_-14px_rgb(0_0_0/0.35)]"
          />
        </picture>
        <figcaption className="mt-3 text-sm leading-6 text-neutral-500 lg:px-12">
          The goal: four tabs, four agents, one screen. This is an illustration. Phase 1 runs on simulated pages
          and doesn’t drive a real browser yet.
        </figcaption>
      </figure>

      <Lead>
        Computer use is slow, but the computer isn’t what’s slow. Most of every step is the model looking at a
        screenshot and deciding what to do. So the screen sits idle, and several agents could share it.
      </Lead>
      <Prose>
        <p>
          This write up covers phase 1: a background program that owns the screen, a scheduler that decides who
          uses it next, and the four tools agents call. It all runs end to end against simulated pages, with 266
          tests. Nothing drives my real Chrome yet. That needs two experiments on the machine first, which I cover
          at the end.
        </p>
      </Prose>

      <Stats
        items={[
          { value: '4', label: 'tools an agent sees' },
          { value: '3.7x', label: 'four agents vs one, simulated' },
          { value: '0.9 s', label: 'of a ~7 s step needs the screen' },
          { value: '266', label: 'tests, about 2 s to run' },
        ]}
      />

      <nav aria-label="Contents" className="mt-10 rounded-xl border border-neutral-900/10 bg-white/40 px-5 py-4">
        <div className="text-xs tracking-wide text-neutral-500 uppercase">Contents</div>
        <ol className="mt-2 grid gap-x-6 gap-y-1 text-sm leading-6 sm:grid-cols-2">
          {SECTIONS.map((s, i) => (
            <li key={s.id} className="flex gap-2">
              <span className="w-5 shrink-0 text-neutral-400 tabular-nums">{i + 1}</span>
              <a href={`#${s.id}`} className="text-neutral-700 transition-colors hover:text-neutral-900">
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {/* 1 */}
      <Section id="idle-screen" />
      <Prose>
        <p>
          A computer use step goes: take a screenshot, have the model decide, click, wait for the page to settle,
          take the next screenshot. Drawn to scale, the step is mostly thinking, and the screen is almost always
          free.
        </p>
      </Prose>

      <Figure caption="One step with the middle of each range from the design doc. Only the click and the screenshot touch the screen.">
        <StepAnatomy />
      </Figure>

      <Prose>
        <p>
          I wanted several agents working in my own signed in browser and Mac apps at once. Sometimes that’s the
          same job fanned out over many items, like opening four invoices and reading each total. Sometimes it’s
          unrelated tasks side by side.
        </p>
        <p>
          My first idea: each agent gets its own tab. While agent 1 waits on the model, switch the screen to tab 2,
          capture it and send it off, and so on. Whenever any agent’s answer comes back, switch to its tab and click
          right away. The screen is handed out in the order agents finish thinking, not round robin.
        </p>
      </Prose>

      <Callout label="Analogy">
        A kitchen with one stove and several cooks. Each cook spends most of their time chopping, and only needs
        the stove for a moment. One stove goes a long way, as long as nobody stands at it while they chop.
      </Callout>

      <Figure
        wide
        caption={
          <>
            Agents taking turns for one screen over a short 24 s sample, with the timings above. Pick a number of
            agents. Each agent draws the same think times at every count, so the differences come only from waiting
            for the screen. A sample this short gives rough ratios; the chart further down is the long run.
          </>
        }
      >
        <ThinkTimeline />
      </Figure>

      <Prose>
        <p>
          The premise held up: the screen really is free most of the time. The interesting part was everything
          the one sentence version leaves out.
        </p>
      </Prose>

      {/* 2 */}
      <Section id="why-not-a-queue" />
      <Prose>
        <p>Four facts made the shape less obvious than “put the agents in a line”.</p>
      </Prose>
      <Constraints />

      {/* 3 */}
      <Section id="architecture" />
      <Prose>
        <p>
          Each agent session starts its own small MCP shim, a thin stand in that only forwards calls. Every shim
          connects to one <Strong>daemon</Strong>, a program that runs in the background for as long as any agent
          needs it. The first shim to run starts it.
        </p>
        <p>
          The daemon owns everything the machine has only one of: the cursor, the front window, the Chrome
          connection. Today it drives simulated pages. In phase 2 it reaches Chrome through my own extension and
          Mac apps through a small Swift helper built on Accessibility (the macOS API screen readers use) and
          ScreenCaptureKit. Both already exist as test kits.
        </p>
      </Prose>

      <Figure wide caption="Three kinds of agent session, one daemon. The daemon is the only thing that changes shared state; the shims just parse and forward.">
        <ArchitectureDiagram />
      </Figure>

      <H3>What agents see</H3>
      <Prose>
        <p>
          An agent opens a <Strong>surface</Strong> (a tab or a Mac window) and loops: read the view, decide, act.
          That’s the whole interface.
        </p>
      </Prose>
      <Figure caption="The four tools. Each act returns the next view, so one step is one call.">
        <ToolLoop />
      </Figure>
      <ShowCode summary="The exact tool signatures" file="README.md">
        {TOOLS}
      </ShowCode>

      <Prose>
        <p>
          A <Strong>view</Strong> is a screenshot plus an outline of the things on screen the agent can target,
          each with a short ref like <C>e9</C>. The agent says “click e9” instead of guessing pixels.
        </p>
      </Prose>
      <Figure wide caption="A view, as the agent gets it. Hover or tap a line of the outline to find it on the page. The text is the README’s example; the drawing places each element at its outline box.">
        <AnnotatedView />
      </Figure>

      <Prose>
        <p>
          To fan out, an agent spawns several subagents and each opens its own surface. None of them knows the
          others exist. Locks, queues, focus and tab switching appear nowhere in the interface. Keeping them out
          was the first real decision.
        </p>
      </Prose>

      {/* 4 */}
      <Section id="never-holds-the-screen" />
      <Prose>
        <p>
          The literal version of my idea hands the agent a lock: grab the screen, look, decide, act, let go. It’s
          the smallest thing to build, and it puts the model’s thinking inside the part where nobody else can use
          the screen. A slow agent blocks everyone, and a crashed one blocks them forever.
        </p>
        <p>
          Instead, only the daemon ever reserves the screen, and only for one click or one screenshot. Each
          reservation, called a <Strong>lease</Strong>, has a hard deadline: 3 s for a click and 2 s for a
          screenshot. No tool takes or returns one, so an agent that dies mid thought holds nothing.
        </p>
      </Prose>

      <Figure caption="How long one step keeps the screen to itself, at the same scale as above. Switch to a crash to see why the lock never made it past the design doc.">
        <LockVsLease />
      </Figure>

      <Prose>
        <p>
          When an agent’s answer arrives, its act call becomes a <Strong>ticket</Strong> in the scheduler. A
          ticket arrives the moment its agent stops thinking, so serving tickets in arrival order hands out the
          screen in completion order: the idea I started with. That was the whole rule at first; section 8 adds a
          preference for newer threads.
        </p>
        <p>
          One small trick matters a lot. After a click, the agent’s lease <Strong>relaxes</Strong>: it keeps the
          screen only until someone else needs it. If nobody does, the page settles in place and the screenshot
          needs no tab switch. As soon as another request that needs the same screen is next in line, the relaxed
          lease gives way and that request runs.
        </p>
      </Prose>

      <Figure wide caption="Two agents sharing one Chrome window’s active tab slot, from the worked example in the design doc. Pick a moment to follow it. The slot is held for tenths of a second, never for the thinking.">
        <LeaseTimeline />
      </Figure>

      <Prose>
        <p>
          Is releasing the screen during the settle worth the extra rule? I simulated it before building anything.
          With 3–8 s of thinking, holding the screen while the page settles caps out at 4.3x no matter how many
          agents you add. Releasing it keeps climbing, to 7.5x at 12 agents.
        </p>
      </Prose>

      <Figure
        wide
        caption={
          <>
            Simulated speedup over one agent (the repo’s <C>throughput-sim.py</C>, page settling 0.5–1.5 s). The
            faster the model thinks, the sooner the shared screen becomes the bottleneck; the slower it thinks,
            the more agents fit.
          </>
        }
      >
        <SpeedupChart />
      </Figure>

      {/* 5 */}
      <Section id="declaring-exclusivity" />
      <Prose>
        <p>
          Remember the open question: do background Chrome tabs take clicks? The scheduler is built so it doesn’t
          have to know. It never sees a tab or a window. It only sees <Strong>keys</Strong>: short names for things
          that can only do one job at a time, like “the front window” or “the active tab slot of window 3”.
        </p>
      </Prose>

      <Callout label="Think of it as">
        Booking rooms. Before every click or screenshot, the surface lists the rooms it needs. Two bookings clash
        only if they share a room, and a booking that needs no room never waits.
      </Callout>

      <Prose>
        <p>
          A ticket can jump ahead of one in front of it in the queue only if they don’t clash. (How the queue
          is ordered is section 8.) That shrinks the whole Chrome question to one function: whatever the experiment finds, the only thing that changes is what the Chrome backend’s{' '}
          <C>need()</C> returns.
        </p>
      </Prose>

      <Figure caption="The four ways spike S1 could come out, from the design doc’s placement table. Tools, scheduler and step logic are identical in all four.">
        <PlacementExplorer />
      </Figure>

      <ShowCode summary="The key type the scheduler schedules" file="src/core/contracts.ts">
        {KEYS}
      </ShowCode>

      <H3>Mac apps choose per action</H3>
      <Prose>
        <p>
          Native windows work the same way, but the choice is made for each action. A button press through
          Accessibility needs nothing and runs alongside every tab. A drag needs the real cursor, so it waits its
          turn, and the daemon puts the previous app back afterwards. The agent’s calls look the same either way.
        </p>
      </Prose>
      <Table
        head={['Action', 'How it’s done', 'Needs']}
        rows={[
          ['Look', 'Window capture and the Accessibility tree', <C key="n">{'{}'}</C>],
          ['Press a normal button', 'Accessibility press', <C key="n">{'{}'}</C>],
          ['Type into a text field', 'Set the field’s value, read it back', <C key="n">{'{}'}</C>],
          ['Key chord, other typing', 'Keyboard events sent to that one app', <C key="n">{'{app:pid}'}</C>],
          ['Drag, menus, canvas apps', 'The real cursor, after raising the window', <C key="n">{'{foreground}'}</C>],
        ]}
        caption={
          <>
            From the design doc’s route table. <C>{'{app:pid}'}</C> keeps two agents in two windows of the same
            app from typing into each other. Every row waits on spike S2.
          </>
        }
      />

      {/* 6 */}
      <Section id="staleness" />
      <Prose>
        <p>
          Taking turns adds a new way to fail. The model decided from a screenshot that’s now a few seconds old, and
          in that time the page may have changed.
        </p>
      </Prose>

      <Figure caption="A drawing of the problem. Clicking where Details used to be would now hit whatever slid on top of it.">
        <StaleStory />
      </Figure>

      <Prose>
        <p>
          So every view has an id, and every act names the view it was decided from, in <C>seen</C>. Then two
          checks run:
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            <Strong>Is this the latest view?</Strong> A plain text comparison: <C>seen</C> must match the newest
            view the daemon gave out for this surface.
          </li>
          <li>
            <Strong>Is the target still there?</Strong> Right before the click, with the screen reserved, find the
            element the agent named. It must still exist with the same role and name, and nothing may sit on top of
            its centre where it is now. If it only moved, the click follows it. If the agent clicked a raw pixel instead of
            a ref, whatever is at that pixel must still be the same element.
          </li>
        </ol>
        <p>
          If either check fails, nothing is sent, and the agent gets <C>stale</C> along with a fresh view to
          decide from. (If the daemon can’t even capture one, the call ends as held or an error instead.) A view
          is also stale once the page has navigated away. But a ticking clock elsewhere on the page doesn’t make
          it stale: past the first check, only the target matters.
        </p>
      </Prose>

      <Figure wide caption="What one click goes through, in order. Pick a scenario to see where the call stops and what the agent gets back.">
        <ActPipeline />
      </Figure>

      <Prose>
        <p>
          The check is built into the types and checked again at run time. A backend’s <C>deliver</C> only
          accepts a <C>VerifiedTarget</C>, which only <C>verify</C> is meant to make, and right before sending the
          daemon confirms the target came from this exact plan and the lease it holds right now.
          Input is sent at most once and never retried. When the daemon can’t tell whether a click landed, it says
          so (<C>delivered: "unknown"</C>) and the agent has to look again before acting.
        </p>
        <p>
          The price is one wasted model call on every <C>stale</C>. I’ll pay that to never click something the
          model didn’t see.
        </p>
      </Prose>
      <ShowCode summary="The types behind verify before input" file="src/core/contracts.ts">
        {VERIFIED}
      </ShowCode>

      {/* 7 */}
      <Section id="safety" />
      <Prose>
        <p>
          My agents follow a standing rule: draft, never send. The daemon backs it up with a plain word list, no
          model involved. A <Strong>matching control</Strong> is anything on screen that isn’t a text field and
          whose name contains one of the words below as a whole word. Clicking one, or pressing Enter or Space on
          it, counts as a <Strong>commit</Strong>. So does pressing Enter or typing a new line in a text field
          (other than a search box) while a matching control is in view, since the daemon can’t tell which form a
          field belongs to. The daemon doesn’t perform a commit. It stages it and asks me.
        </p>
      </Prose>

      <Figure caption="What happens to a click on Send. No agent tool can approve anything, so no model sits between my approval and the click.">
        <ApprovalFlow />
      </Figure>

      <Prose>
        <p>
          It’s a rough net on purpose. It will sometimes stop a harmless click, and it can miss an icon button with
          no label. I took that over a gate with a model in it.
        </p>
      </Prose>

      <Prose>
        <p>The rest keeps the blast radius small:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Strong>My tabs stay mine.</Strong> The extension only touches tabs it created, kept in its own window
            and a named tab group. It passes through a short allowlist of DevTools commands and can’t reach
            cookies, storage or the network, or run scripts on real pages.
          </li>
          <li>
            <Strong>Each surface stays on its site.</Strong> By default a surface is limited to the site it
            started on. Browser internal pages are denied, and so are apps like System Settings, Keychain Access
            and password managers.
          </li>
          <li>
            <Strong>Everything is written down.</Strong> Each action goes into a journal with the agent’s one line
            note, the outcome, and the view ids before and after.
          </li>
        </ul>
        <p>
          This guards against agent mistakes. It isn’t a sandbox: an agent that also has a shell can do worse
          elsewhere.
        </p>
      </Prose>

      {/* 8 */}
      <Section id="threads" />
      <Prose>
        <p>
          The first version served the screen in plain arrival order, and opening a surface failed when all 8
          slots were taken. Once several threads were running, I wanted the newest one, usually the one I’m
          watching, to feel responsive. The project’s first pull request changed three things.
        </p>
      </Prose>

      <H3>Newer threads first, with aging</H3>
      <Prose>
        <p>
          Each agent session counts as a thread, ranked by when it first called a tool. Among waiting tickets, the
          newest thread goes first. But once a ticket has waited 5 s, it’s served in arrival order ahead of every
          younger one, so no thread waits forever. My own keyboard and mouse would come before all of it.
        </p>
      </Prose>
      <Figure caption="Three threads waiting for the screen, sorted by the scheduler’s own rule. The arrival times are an example. Drag the clock.">
        <ThreadQueue />
      </Figure>
      <ShowCode summary="The sort key for the grant pass" file="src/daemon/scheduler.ts">
        {ORDER}
      </ShowCode>

      <H3>Taking a slot when all 8 are full</H3>
      <Prose>
        <p>
          When every slot is taken, a newer thread’s open takes the least recently used idle surface from the
          oldest older thread. That surface’s next call returns <C>held: preempted</C>. Nothing was sent, and the
          thread can reopen it later. An older thread never takes a newer thread’s slot. If there’s nothing to
          take, the open waits in line for up to 30 s for a slot to free, instead of failing.
        </p>
        <p>
          The takeover had the subtlest bug in the project. The first version closed the victim before opening the
          new tab, so if that open failed or was cancelled, the victim died for nothing. The fix{' '}
          <Strong>pledges</Strong> the victim’s slot instead: no other open can pick it, its calls wait, and the
          swap happens only once the new tab has opened.
        </p>
      </Prose>
      <Figure wide caption="The takeover, before and after the fix. Try the first version with a failed open.">
        <SlotTakeover />
      </Figure>
      <Prose>
        <p>
          Review caught two more holes in the same area. A replacement could itself be taken while the victim was
          still being closed, and the idle cleanup could collect a pledged victim. Each of these cases, plus a
          cancelled open whose tab finished opening anyway, has a test that fails against the old code and passes
          now.
        </p>
      </Prose>

      {/* 9 */}
      <Section id="testing" />
      <Prose>
        <p>
          With nothing real attached yet, the tests carry phase 1. All time goes through an injected clock, and
          the scheduler and step tests use a virtual one they can fast forward, so timing can’t make them flaky.
          The 266 tests across 23 files finish in about 2 s.
        </p>
      </Prose>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {[
          ['Scheduler properties', 'Random arrivals with 1–16 agents: no two firm leases share a key, no ticket jumps a clashing one ahead of it in the queue, every lease ends by its deadline.'],
          ['Staleness', 'The simulated screen changes at random moments between view and act. Input may never land on anything but the element the agent cited.'],
          ['Parallel vs taking turns', 'One scenario, run with fully parallel surfaces and with turn taking ones, must give the agent identical results, differing only in timing. This is what keeps the Chrome question a one function change.'],
          ['End to end', 'Four MCP sessions over real sockets share one daemon.'],
          ['Throughput', 'A regression test reruns the scheduler under simulated load and must land within 10% of the design’s speedups at four and eight agents (3.7x and 6.6x).'],
        ].map(([name, what]) => (
          <li key={name} className="rounded-xl border border-neutral-900/10 bg-white/55 p-4 last:sm:col-span-2">
            <div className="font-medium text-neutral-900">{name}</div>
            <p className="mt-1 text-sm leading-6 text-neutral-600">{what}</p>
          </li>
        ))}
      </ul>

      {/* 10 */}
      <Section id="where-it-stands" />
      <Prose>
        <p>
          Phase 1 is done. Any Claude Code session can add the tools today and drive simulated pages (a heading, a
          Details link, a Message field and a Send button), including stale views, held sends and preemption.
        </p>
        <p>
          What’s left depends on two facts that can only be measured on the real machine. Phase 1 built a test kit
          for each:
        </p>
      </Prose>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-neutral-900/10 bg-white/55 p-4">
          <div className="text-xs text-[rgb(150_110_70)]">Spike S1 · Chrome</div>
          <p className="mt-1 text-sm leading-6 text-neutral-800">
            Do synthetic clicks and screenshots work on a background tab, on the active tab of a covered window,
            or only in the front window?
          </p>
          <p className="mt-2 text-xs leading-5 text-neutral-500">
            An extension, a native messaging relay and a probe page that counts clicks, run 200 times per placement.
          </p>
        </div>
        <div className="rounded-xl border border-neutral-900/10 bg-white/55 p-4">
          <div className="text-xs text-[rgb(150_110_70)]">Spike S2 · Mac</div>
          <p className="mt-1 text-sm leading-6 text-neutral-800">
            In Notes, Finder, Numbers, Mail and an Electron app, do Accessibility presses, value setting, per app
            key events and window capture work while the app is in the background?
          </p>
          <p className="mt-2 text-xs leading-5 text-neutral-500">
            The Swift helper runs the matrix and never sends a mouse event, so the cursor never moves.
          </p>
        </div>
      </div>
      <Roadmap />

      {/* 11 */}
      <Section id="takeaways" />
      <ol className="mt-6 space-y-4">
        {[
          [
            'Keep the model out of the critical section.',
            'Taking the lock off the tool interface was the most important decision. Short exclusive sections, crash safety and completion order all follow from it.',
          ],
          [
            'Make the unknown a parameter.',
            'I didn’t know whether background tabs take input, so tabs became a set of keys a backend returns. The experiment decides one function, not the architecture.',
          ],
          [
            'Turn rules into types.',
            '“Verify before input” is a type that sending input demands, backed by a run time check, not a comment. The repo’s invariants are written so that weakening one counts as a design change, not a fix.',
          ],
          [
            'Simulate before building.',
            'The throughput simulation showed releasing the screen during the settle was worth doing before any of it existed.',
          ],
        ].map(([head, body], i) => (
          <li key={head} className="grid grid-cols-[2rem_1fr] gap-3">
            <span className="font-serif text-2xl leading-7 text-[rgb(150_110_70)] tabular-nums">{i + 1}</span>
            <div>
              <div className="font-medium leading-7 text-neutral-900">{head}</div>
              <p className="mt-0.5 leading-7">{body}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  )
}

export default ParallelComputerUsePage

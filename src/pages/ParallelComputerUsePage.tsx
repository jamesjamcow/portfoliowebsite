import { useEffect } from 'react'
import Link from '../components/Link'
import { C, CodeBlock, Figure, H2, H3, Meta, Prose, Strong, Table } from '../components/writeup/Prose'
import ActPipeline from '../components/writeup/pcu/ActPipeline'
import ArchitectureDiagram from '../components/writeup/pcu/ArchitectureDiagram'
import LeaseTimeline from '../components/writeup/pcu/LeaseTimeline'
import ThinkTimeline from '../components/writeup/pcu/ThinkTimeline'

/**
 * Write-up for Parallel Computer Use. Facts and numbers come from the project's repo
 * (README, docs/design.md, docs/build-plan.md, PR #1) as of 2026-11-28; code samples are
 * quoted from src/core/contracts.ts and src/daemon/scheduler.ts.
 */

const TOOLS = `
surface_open  { target, group?, label?, allowed_origins? }
              -> surface + first view
surface_look  { surface, after_ms? }
              -> fresh view
surface_act   { surface, seen, action, note? }
              -> ok + next view | stale | held | gone | error
surface_close { surface, leave_open? }
`

const RESULT = `
status: ok
view: 8b84dcf2.1.2
title: Orders
url: https://shop.example/orders/1042
focused: e4
outline:
e4 link "Details" [10,50,100,20]
e7 textbox "Message" [10,80,380,120]
e9 button "Send" [300,220,90,30]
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
      <Link
        to="/projects"
        className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
      >
        ← Projects
      </Link>

      <header className="mt-6">
        <h1 className="font-serif text-3xl font-medium text-neutral-900">Parallel Computer Use</h1>
        <p className="mt-1 text-neutral-500">Project, 2026</p>
        <Meta
          items={[
            { label: 'Timeline', value: 'Nov 26 – 28, 2026' },
            { label: 'Tools', value: 'TypeScript, Node, MCP, Chrome extensions (MV3), Swift, Vitest' },
            {
              label: 'Status',
              value: 'Phase 1 of 2. Works end to end on simulated pages; the real Chrome and Mac backends come next.',
            },
            {
              label: 'Overview',
              value:
                'A local daemon and four MCP tools that let several Claude Code agents do computer use on one Mac at the same time, sharing one screen and one cursor without stepping on each other.',
            },
          ]}
        />
      </header>

      <Prose>
        <p>
          Computer use is slow, but the computer isn't what's slow. Most of every step is the model
          looking at a screenshot and deciding what to do. This is the write-up of phase 1: the
          scheduler, the daemon and the tools agents call. All of it runs end to end, with 266
          tests, against simulated pages. Nothing drives my real Chrome yet. That needs two
          experiments on the machine first, which I cover at the end.
        </p>
      </Prose>

      <H2 id="background">Background</H2>
      <Prose>
        <p>
          A computer-use step goes: take a screenshot, have the model decide (3–8 s), click (well
          under a second), wait for the page to settle. With one agent, the screen sits idle almost
          the whole time. I wanted several agents working in my own signed-in browser and Mac apps
          at once. Sometimes that's the same job fanned out over many items, like opening four
          invoices and reading each total. Sometimes it's unrelated tasks side by side.
        </p>
        <p>
          My first idea: each thread gets its own tab. While thread 1 waits on the model, switch
          the screen to tab 2, capture it and send it off, and so on. When any thread's answer comes
          back, switch to its tab and click right away. That's completion order, not round-robin.
        </p>
      </Prose>

      <Figure
        caption={
          <>
            Agents taking turns for one screen, simulated with the timings above (each run uses the
            same random think times, so agent 1's lane never changes). The repo's longer simulation
            puts four agents at 3.7x a single agent and eight at 6.6x.
          </>
        }
      >
        <ThinkTimeline />
      </Figure>

      <Prose>
        <p>
          The premise held up: the screen really is free most of the time. The interesting part was
          everything the one-sentence version leaves out.
        </p>
      </Prose>

      <H2 id="why-not-a-queue">Why it isn't just a queue</H2>
      <Prose>
        <p>Three facts made the shape less obvious than it sounds.</p>
        <p>
          <Strong>MCP servers aren't shared.</Strong> A stdio MCP server is one process per agent
          session, so four Claude Code sessions run four copies. There's still only one cursor and
          one Chrome. Whatever owns the screen has to be a separate, long-lived daemon. The MCP
          server each session starts becomes a thin shim that forwards to it.
        </p>
        <p>
          <Strong>Nobody knows whether background tabs take input.</Strong> Chrome might accept
          synthetic clicks and screenshots on a tab that isn't active, or it might not. A 2018
          DevTools issue says input waits until the tab is active. Playwright works around this with
          launch flags I can't assume on the Chrome I already have open. If background tabs work,
          tabs run fully in parallel. If they don't, tabs take turns. The design had to be correct
          either way, without changing what agents call.
        </p>
        <p>
          <Strong>The daemon can't think.</Strong> The agents run inside Claude Code on my
          subscription. The shared piece never calls a model. All it can do is make each agent's
          look and act calls safe.
        </p>
        <p>
          One more mattered most to me: it works in my real Chrome profile, where I'm signed in to
          everything. A misplaced click there is a real click.
        </p>
      </Prose>

      <H2 id="architecture">Architecture</H2>
      <Prose>
        <p>
          Each agent session starts its own small MCP shim. Every shim connects over a Unix socket
          to one daemon, and the first shim to run starts it. The daemon owns everything the
          machine has only one of: the cursor, the frontmost window, the Chrome connection. It
          reaches Chrome through my own extension, via a native-messaging host, and reaches Mac
          apps through a small Swift helper built on Accessibility and ScreenCaptureKit.
        </p>
      </Prose>

      <Figure caption="Three kinds of agent session, one daemon. The daemon is the only writer of shared state; the shims parse and forward.">
        <ArchitectureDiagram />
      </Figure>

      <Prose>
        <p>Agents see four tools:</p>
      </Prose>
      <CodeBlock label="the whole agent interface">{TOOLS}</CodeBlock>
      <Prose>
        <p>
          An agent opens a surface (a tab or a native window) and loops: read the view, decide, act.{' '}
          <C>surface_act</C> returns the next view, so one step is one call. A view is a screenshot
          plus an outline of the elements the agent can target by ref:
        </p>
      </Prose>
      <CodeBlock label="a typical result (the image is attached separately)">{RESULT}</CodeBlock>
      <Prose>
        <p>
          To fan out, the agent spawns several subagents, and each opens its own surface. None of
          them knows the others exist. Leases, queues, focus and tab switching appear nowhere in
          the interface, and keeping them out was the first real decision.
        </p>
      </Prose>

      <H2 id="never-holds-the-screen">The model never holds the screen</H2>
      <Prose>
        <p>
          The literal version of my idea hands the agent a lock: acquire the screen, look, decide,
          act, release. It's the smallest thing to build, and it puts the model inside the critical
          section. The screen stays held for the whole 3–8 s of thinking, and a slow or crashed
          agent holds it indefinitely.
        </p>
        <p>
          Instead, only the daemon ever reserves the screen, for one click or one screenshot, with
          a hard deadline: 3 s for an act and 2 s for a screenshot. These reservations are called
          leases. No tool takes or returns one, so an agent that dies mid-thought holds nothing.
          When an agent's answer arrives, its act call becomes a ticket in the scheduler. Tickets
          are granted in arrival order. A ticket arrives the moment its agent stops thinking, so
          arrival order is completion order, the idea I started with.
        </p>
        <p>
          Each step has two short exclusive sections, the act and the screenshot. The page settles
          between them, and settling holds nothing.
        </p>
      </Prose>

      <Figure caption="Two agents sharing one Chrome window's active-tab slot, from the worked example in the design doc. The slot is held for tenths of a second, not for the thinking.">
        <LeaseTimeline />
      </Figure>

      <Prose>
        <p>
          The relaxed state is the small trick that matters. After a click, the holder's lease
          relaxes: it keeps the slot only until someone else asks for it. If nobody is waiting, the
          page settles in place and the screenshot needs no tab switch. If someone is waiting, they
          get the slot at once. Compare that with holding the slot through the settle:
        </p>
      </Prose>

      <Table
        head={['Agents', 'Fully parallel', 'Taking turns', 'Turns, held through settle']}
        numeric={[0, 1, 2, 3]}
        rows={[
          ['2', '2.0x', '1.9x', '1.9x'],
          ['4', '4.0x', '3.7x', '3.5x'],
          ['6', '6.1x', '5.3x', '4.3x'],
          ['8', '8.1x', '6.6x', '4.3x'],
          ['12', '12.1x', '7.5x', '4.3x'],
        ]}
        caption="Simulated speedup over one agent (discrete-event, inference 3–8 s, settle 0.5–1.5 s). Holding the screen while the page settles flattens at 4.3x; releasing it nearly doubles the ceiling at 12 agents."
      />

      <H2 id="declaring-exclusivity">Declaring what has to be exclusive</H2>
      <Prose>
        <p>
          To survive the background-tab question, the scheduler doesn't know what a tab or a window
          is. It schedules sets of opaque keys:
        </p>
      </Prose>
      <CodeBlock label="src/core/contracts.ts">{KEYS}</CodeBlock>
      <Prose>
        <p>
          Before every operation, a surface backend says which keys it needs. Two tickets conflict
          only if their key sets overlap. A ticket may overtake an earlier one only if they don't
          conflict, and an empty set is granted at once. That shrinks the Chrome question to one
          function. Whatever the experiment finds, the only thing that changes is what the Chrome
          backend's <C>need()</C> returns:
        </p>
      </Prose>
      <Table
        head={['If the probe finds…', 'Placement', 'need()']}
        rows={[
          ['Hidden tabs accept input and capture', 'All tabs in one agent window', <C key="need">{'{}'}</C>],
          ['Only the active tab of a window, even when covered', 'One agent window per tab', <C key="need">{'{}'}</C>],
          ['Same, but the window count is capped', 'Several tabs per window', <C key="need">{'{window:W}'}</C>],
          ['The window must be frontmost', 'One agent window', <C key="need">{'{foreground, window:W}'}</C>],
        ]}
      />
      <Prose>
        <p>
          Native windows work the same way, chosen per action. An Accessibility press on a normal
          button needs nothing and runs alongside every tab. Key events sent to one app need{' '}
          <C>app:pid</C>, so two agents in two windows of the same app don't type into each other. A
          drag needs the real cursor. It waits its turn, and waits for me to stop using the mouse,
          then the daemon puts the previous app back. The agent's calls look the same in every case.
        </p>
      </Prose>

      <H2 id="staleness">Never click on a screen the model didn't see</H2>
      <Prose>
        <p>
          Time-sharing adds a new failure. The model decided from a screenshot that's now five
          seconds old, and in that time a toast may have slid over the button or the list may have
          re-sorted. So every view has an id, and every act cites the view it was decided from, in{' '}
          <C>seen</C>. Then two checks run:
        </p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            A string comparison: <C>seen</C> must be the latest view the daemon issued for this
            surface.
          </li>
          <li>
            Just before input, under the live lease, a hit test on the target: same element, same
            role and name, still on top at its centre.
          </li>
        </ol>
        <p>
          If either check fails, nothing is sent, and the agent gets <C>stale</C> with a fresh view
          to decide from. A ticking clock elsewhere on the page doesn't make a view stale. Only a
          changed target does.
        </p>
      </Prose>

      <Figure caption="Every surface_act goes through these steps in order. Pick a scenario to see where the call stops and what the agent gets back.">
        <ActPipeline />
      </Figure>

      <Prose>
        <p>
          The verify step is enforced by the types, not by convention. A backend can only send
          input with a <C>VerifiedTarget</C>, and only <C>verify</C> can make one, tied to the lease
          it was checked under:
        </p>
      </Prose>
      <CodeBlock label="src/core/contracts.ts">{VERIFIED}</CodeBlock>
      <Prose>
        <p>
          Input is sent at most once and never retried. When the daemon can't tell whether a click
          landed, it returns <C>delivered: "unknown"</C>, and the agent has to look again before
          acting. The price is one wasted inference on every <C>stale</C>. I'll pay that to never
          click something the model didn't see.
        </p>
      </Prose>

      <H2 id="safety">Send waits for me</H2>
      <Prose>
        <p>
          My agents follow a standing rule: draft, never send. The daemon enforces it. A
          deterministic classifier, with no model in it, marks an action as a commit when its
          target's accessible name contains a word like send, submit, pay, buy, delete or transfer,
          or when it's Enter inside a form that has such a button. The daemon doesn't perform a
          commit. It stages the exact action together with the view and screenshot it came from,
          returns <C>held: needs_approval</C> and shows a native macOS dialog.
        </p>
        <p>
          Only an explicit Approve counts. A timeout or dismissal is a reject. On approval, the
          daemon performs the staged click itself, through the same verify path. If the screen
          changed while the dialog was up, the approval goes stale and nothing is clicked. No agent
          tool can approve anything, so no model sits between my approval and the click.
        </p>
        <p>The rest keeps the blast radius small:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            The extension only touches tabs it created, kept in its own window and a named tab
            group, so my tabs stay mine. It passes through a short allowlist of DevTools methods and
            can't reach cookies, storage, the network or script evaluation.
          </li>
          <li>
            Each surface is limited to the site it started on. Browser-internal pages are denied,
            and so are apps like System Settings, Keychain Access and password managers.
          </li>
          <li>
            Every action goes into a journal with the agent's one-line note, the outcome, and the
            view ids before and after.
          </li>
        </ul>
        <p>
          This guards against agent mistakes. It isn't a sandbox: an agent that also has a shell
          can do worse elsewhere.
        </p>
      </Prose>

      <H2 id="threads">Sharing between threads</H2>
      <Prose>
        <p>
          The first version served the screen in plain arrival order, and an open failed when all 8
          surface slots were taken. Once several threads were running, I wanted the newest one,
          usually the one I'm watching, to feel responsive. The project's first pull request
          changed three things.
        </p>
      </Prose>
      <H3>Newer threads first, with aging</H3>
      <Prose>
        <p>
          Each shim connection is a thread, ranked by its first call. Among waiting tickets, the
          newest thread goes first. Once a ticket has waited 5 s, it's served in arrival order ahead
          of every younger one, so no thread starves. User input comes before all of it.
        </p>
      </Prose>
      <CodeBlock label="src/daemon/scheduler.ts: sort key for the grant pass">{ORDER}</CodeBlock>
      <H3>Taking a slot at the cap</H3>
      <Prose>
        <p>
          When all 8 slots are taken, a newer thread's open takes the least recently used idle
          surface from the oldest older thread. The next call on that surface returns{' '}
          <C>held: preempted</C>. Nothing was sent, and the thread can reopen it later. An older
          thread never takes a newer thread's slot. If there's nothing to take, the open waits in
          arrival order for up to 30 s for a slot to free, instead of failing.
        </p>
        <p>
          The takeover had the subtlest bug in the project. The first version disposed of the
          victim before opening the new backend, so if that open failed or was cancelled, the
          victim died for nothing. The fix pledges the victim's slot instead. No other open can pick
          it, its pending calls wait, and the swap commits only once the new backend has opened. A
          failed open drops the pledge and leaves the victim untouched. Review caught two more holes
          in the same area. A replacement could itself be taken while the victim was still being
          disposed of, and the idle reaper could collect a pledged victim. All five cases have tests
          that fail against the old code and pass now.
        </p>
      </Prose>

      <H2 id="testing">Testing without a screen</H2>
      <Prose>
        <p>
          With nothing real attached yet, the tests carry phase 1. All time goes through an
          injected clock, and the tests use a virtual one. The 266 tests across 23 files finish in
          about 2.4 s and never flake on timing. The ones I lean on most:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Strong>Scheduler properties</Strong> under random arrivals with 1–16 agents: no two
            firm leases share a key, no conflicting ticket overtakes, every lease ends by its
            deadline.
          </li>
          <li>
            <Strong>Staleness:</Strong> the simulated screen changes at random moments between view
            and act, and input may never land on anything but the element the agent cited.
          </li>
          <li>
            <Strong>Parallel vs taking turns:</Strong> one scenario, run with fully parallel
            surfaces and with take-turns surfaces, must give the agent identical results that differ
            only in timing. That test is what keeps the Chrome question a one-function change.
          </li>
          <li>
            <Strong>End to end:</Strong> four MCP sessions over real sockets share one daemon.
          </li>
          <li>
            <Strong>Throughput:</Strong> the simulation behind the table above is a regression test
            that has to stay within 10% of it at four and eight agents.
          </li>
        </ul>
      </Prose>

      <H2 id="where-it-stands">Where it stands</H2>
      <Prose>
        <p>
          Phase 1 is done. The scheduler, the step engine, the daemon and the four tools run end to
          end. Any Claude Code session can add the tools today and drive simulated pages (a heading,
          a Details link, a Message field and a Send button), including stale views, held sends and
          preemption.
        </p>
        <p>
          What's left depends on two facts that can only be measured on the real machine. Phase 1
          also built a test kit for each:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <Strong>S1, Chrome:</Strong> do synthetic clicks and screenshots work on a background
            tab, on the active tab of a covered window, or only in the frontmost window? The kit is
            an extension, a native-messaging relay and a probe page that counts clicks, run 200
            times per placement.
          </li>
          <li>
            <Strong>S2, Mac:</Strong> in Notes, Finder, Numbers, Mail and an Electron app, do
            Accessibility presses, value setting, per-app key events and window capture work while
            the app is in the background? The Swift helper runs the matrix and never sends a mouse
            event, so the cursor never moves.
          </li>
        </ul>
        <p>
          Then comes phase 2: the real Chrome backend, with its placement picked from S1's report,
          and the Mac window backend, with routes picked from S2's. After that, the daemon backs off
          when I touch the keyboard or mouse, and there's a pause and a menu-bar status item.
        </p>
      </Prose>

      <H2 id="takeaways">Takeaways</H2>
      <Prose>
        <ul className="list-disc space-y-3 pl-5">
          <li>
            <Strong>Keep the model out of the critical section.</Strong> Taking the lock off the
            tool interface was the most important decision. Short exclusive sections, crash
            safety and completion order all follow from it.
          </li>
          <li>
            <Strong>Make the unknown a parameter.</Strong> I didn't know whether background tabs
            take input, so tabs became a set of keys a backend returns. The experiment decides one
            function, not the architecture.
          </li>
          <li>
            <Strong>Turn rules into types.</Strong> "Verify before input" is a type that can't be
            built any other way, not a comment. The repo's invariants are written so that weakening
            one counts as a design change, not a fix.
          </li>
          <li>
            <Strong>Simulate before building.</Strong> The throughput simulation showed releasing
            the screen during the settle was worth doing before any of it existed.
          </li>
        </ul>
      </Prose>
    </article>
  )
}

export default ParallelComputerUsePage

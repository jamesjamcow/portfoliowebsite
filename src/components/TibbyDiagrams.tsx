import type { ReactNode } from 'react'
import { Panel } from './TibbyPanel'

/**
 * Static figures for the Tibby write-up. They're HTML rather than fixed SVG canvases, so they
 * stack on a phone instead of scrolling sideways, and their text stays at reading size.
 */

const BROWN = '#9a4f1c'

/** Three headline numbers under the opening clips. */
export function AtAGlance() {
  const stats: { value: string; label: ReactNode; source: string }[] = [
    {
      value: '0.7 s',
      label: 'until the Mind sends its first action on an email reply, down from 6.3 s',
      source: 'simulated',
    },
    {
      value: '0 calls',
      label: 'to any AI model in five replays of a skill shown once, asked the same way with a new name',
      source: 'Android emulator',
    },
    {
      value: '46 / 46',
      label: 'routing checks passed (23 requests, run twice), up from 19 of 23',
      source: 'real model',
    },
  ]
  return (
    <dl className="my-10 grid gap-3 sm:grid-cols-3">
      {stats.map((stat) => (
        <div key={stat.value} className="rounded-xl border border-neutral-900/10 bg-white/60 px-4 py-4">
          <dt className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">{stat.value}</dt>
          <dd className="mt-1 text-sm leading-5 text-neutral-600">{stat.label}</dd>
          <dd className="mt-2 text-[11px] tracking-wide text-neutral-500 uppercase">{stat.source}</dd>
        </div>
      ))}
    </dl>
  )
}

const BUILDERS = [
  { part: 'Hands', who: 'Hamza', does: 'Kotlin: reads the screen, taps, draws the cursor, runs the hub' },
  { part: 'Mind', who: 'James C (me)', does: 'TypeScript: understands requests and drives the phone' },
  { part: 'Mouth', who: 'Wajeeh', does: 'TypeScript: Tibby’s voice and the AI phone caller' },
  { part: 'Stage', who: 'James H', does: 'A live dashboard, the cursor art, the app icon' },
]

/** Four people, four agents, one contract in the middle. */
export function BuildSetup() {
  return (
    <Panel caption="Only Hamza’s part, Hands, was tested on the real phone during the build.">
      <div className="grid gap-3 sm:grid-cols-2">
        {BUILDERS.map((builder) => (
          <div key={builder.part} className="rounded-lg border border-neutral-900/10 bg-white/80 px-3.5 py-3">
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-medium text-neutral-900">{builder.part}</span>
              <span className="text-xs text-neutral-500">{builder.who} + an agent</span>
            </p>
            <p className="mt-1 text-[13px] leading-5 text-neutral-500">{builder.does}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 rounded-lg bg-[rgb(196_162_122/0.22)] px-4 py-3 text-center">
        <p className="font-mono text-sm text-neutral-900">CONTRACT.md</p>
        <p className="mt-0.5 text-[13px] leading-5 text-neutral-600">
          every message the parts may send each other, with examples tests can parse
        </p>
      </div>
    </Panel>
  )
}

// CONTRACT.md's own screen_result example: Gmail on a 1080 × 2400 screen, one Reply button.
const SCREEN = { w: 1080, h: 2400 }
const REPLY = { left: 840, top: 2100, right: 1040, bottom: 2220 }
const pct = (value: number, of: number) => `${(value / of) * 100}%`

/** What Tibby “sees”: not pixels, but Android's list of what's on screen. */
export function ScreenReading() {
  return (
    <Panel caption="The node is CONTRACT.md’s own example. Its bounds are pixels on a 1080 × 2400 screen, and the box on the phone is drawn at exactly those coordinates. The executor model gets a compact text version of this list and never sees the pixel numbers.">
      <div className="grid items-center gap-6 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-8">
        <div
          aria-hidden
          className="relative mx-auto w-36 rounded-[1.4rem] border-[5px] border-neutral-800 bg-white shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)]"
          style={{ aspectRatio: `${SCREEN.w} / ${SCREEN.h}` }}
        >
          {/* Placeholder rows: the shape of an open email, not real content. */}
          <div className="absolute inset-x-3 top-5 space-y-2">
            <div className="h-2 w-2/3 rounded-full bg-neutral-200" />
            <div className="h-1.5 w-1/2 rounded-full bg-neutral-100" />
            <div className="mt-4 h-1.5 w-full rounded-full bg-neutral-100" />
            <div className="h-1.5 w-11/12 rounded-full bg-neutral-100" />
            <div className="h-1.5 w-4/5 rounded-full bg-neutral-100" />
          </div>
          <div
            className="absolute flex items-center justify-center rounded-[3px] text-[8px] font-medium text-white"
            style={{
              left: pct(REPLY.left, SCREEN.w),
              top: pct(REPLY.top, SCREEN.h),
              width: pct(REPLY.right - REPLY.left, SCREEN.w),
              height: pct(REPLY.bottom - REPLY.top, SCREEN.h),
              background: BROWN,
              boxShadow: `0 0 0 3px rgb(154 79 28 / 0.25)`,
            }}
          >
            0
          </div>
        </div>
        <div className="min-w-0 space-y-3 text-sm">
          <pre className="overflow-x-auto rounded-md bg-[rgb(250_247_242)] px-3 py-2 font-mono text-[11.5px] leading-[1.6] text-neutral-800 ring-1 ring-neutral-900/[0.08]">
            <code>{`{"n":0, "text":"Reply", "cls":"Button",
 "bounds":[840,2100,1040,2220],
 "tap":true, "edit":false,
 "scroll":false}`}</code>
          </pre>
          <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-[13px] leading-5">
            <dt className="font-mono text-neutral-900">n</dt>
            <dd className="text-neutral-600">a number to point at, good until the next read</dd>
            <dt className="font-mono text-neutral-900">text, cls</dt>
            <dd className="text-neutral-600">what it says, and what kind of control it is</dd>
            <dt className="font-mono text-neutral-900">bounds</dt>
            <dd className="text-neutral-600">where it is, in pixels: left, top, right, bottom</dd>
            <dt className="font-mono text-neutral-900">tap, edit</dt>
            <dd className="text-neutral-600">whether it can be tapped, or typed into</dd>
          </dl>
        </div>
      </div>
    </Panel>
  )
}

/** One lesson, from what you did to what Tibby replays later. */
export function TeachSteps() {
  const did = ['Tap “Create contact”', 'Type “Testy” into First name', 'Tap Save']
  const saved: { step: ReactNode; check?: ReactNode }[] = [
    { step: 'Open Contacts' },
    { step: 'Tap Create contact', check: 'found again by its id and its label' },
    {
      step: (
        <>
          Type <Slot>name</Slot> into First name
        </>
      ),
    },
    {
      step: 'Tap Save',
      check: (
        <>
          check: <Slot>name</Slot> now shows on screen
        </>
      ),
    },
  ]
  return (
    <Panel
      wide
      caption="The lesson Tibby learned on the Android emulator, with real touches in Google Contacts. Code turns the recording into steps. Naming the skill and spotting that “Testy” was only an example takes one model call; in these runs that call was scripted, so no real model was involved at all."
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] sm:gap-3">
        <Column n={1} title="You show it once">
          <ol className="space-y-1.5">
            {did.map((item) => (
              <li key={item} className="rounded-md bg-white/80 px-2.5 py-1.5 ring-1 ring-neutral-900/[0.08]">
                {item}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-neutral-600">then say “done”</p>
        </Column>
        <Column n={2} title="It writes a skill: “Add a contact”">
          <ol className="space-y-1.5">
            {saved.map((item, index) => (
              <li key={index} className="rounded-md bg-white/80 px-2.5 py-1.5 ring-1 ring-neutral-900/[0.08]">
                <span className="text-neutral-900">{item.step}</span>
                {item.check && <span className="block text-xs text-neutral-600">{item.check}</span>}
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-neutral-600">every step gets a way to find its control again, and a check wherever the screen allows one</p>
        </Column>
        <Column n={3} title="Later: same request, new name">
          <p className="rounded-md bg-white/80 px-2.5 py-1.5 ring-1 ring-neutral-900/[0.08]">
            “Add a contact called <span className="font-medium text-[#7a3d14]">Zed</span>”
          </p>
          <dl className="mt-3 space-y-2">
            {[
              ['0', 'model calls'],
              ['4.6 to 6.4 s', 'per run'],
              ['5 of 5', 'runs saved exactly one new contact'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="font-serif text-lg font-medium text-neutral-900 tabular-nums">{value}</dt>
                <dd className="text-xs text-neutral-600">{label}</dd>
              </div>
            ))}
          </dl>
        </Column>
      </div>
    </Panel>
  )
}

function Slot({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-[rgb(196_162_122/0.35)] px-1 font-mono text-[0.85em] text-[#7a3d14]">
      {'{{'}
      {children}
      {'}}'}
    </span>
  )
}

function Column({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-lg bg-neutral-900/[0.03] p-3 text-[13px] leading-5">
      <p className="mb-2.5 flex items-start gap-2 text-sm font-medium text-neutral-900">
        <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[11px] text-white">
          {n}
        </span>
        {title}
      </p>
      {children}
    </div>
  )
}

/** What leaves the phone when you text someone from your address book. */
export function ContactsPrivacy() {
  return (
    <Panel caption="The address book entry is the example from the project’s protocol notes. A plain “text Priya I’m late” is matched in code and needs no Mind model call. When a request does go to the router, it gets the names of people mentioned in what you said or the last few lines of conversation, each marked with whether they have a number or an email, but never the number or email itself. What’s on screen during a task is still sent as usual, so a number showing there is too.">
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)]">
        <div className="rounded-lg bg-white/80 p-3.5 text-sm ring-1 ring-neutral-900/[0.08]">
          <p className="text-xs tracking-wide text-neutral-500 uppercase">On the phone</p>
          <p className="mt-2 font-medium text-neutral-900">Priya Shah</p>
          <p className="mt-0.5 font-mono text-[12px] text-neutral-600">+14165550101</p>
          <p className="font-mono text-[12px] text-neutral-600">priya@example.com</p>
        </div>
        <span aria-hidden className="text-center text-neutral-500">
          <span className="sm:hidden">↓</span>
          <span className="hidden sm:inline">→</span>
        </span>
        <div className="rounded-lg bg-[rgb(196_162_122/0.18)] p-3.5 text-sm ring-1 ring-[rgb(154_79_28/0.2)]">
          <p className="text-xs tracking-wide text-neutral-600 uppercase">If the router is asked</p>
          <p className="mt-2 font-medium text-neutral-900">
            Priya Shah <span className="font-mono text-[12px] font-normal text-neutral-600">(phone) (email)</span>
          </p>
          <p className="mt-0.5 font-mono text-[12px] text-neutral-500 line-through">
            <span className="sr-only">not sent: </span>+14165550101
          </p>
          <p className="font-mono text-[12px] text-neutral-500 line-through">
            <span className="sr-only">not sent: </span>priya@example.com
          </p>
        </div>
      </div>
    </Panel>
  )
}

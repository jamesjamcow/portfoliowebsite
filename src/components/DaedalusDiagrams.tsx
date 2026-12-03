import { Fragment, type ReactNode } from 'react'
import { BROWN, FEATURES, PANEL, PHASES, TAN } from './DaedalusData'
import { Pr } from './DaedalusKit'

/**
 * Static diagrams and charts for the Daedalus write-up. All of them are HTML and CSS rather than
 * fixed size SVG, so they reflow to a phone's width instead of scrolling sideways. Numbers come
 * from the Hack-Canada/daedalus repo (main as of December 2, 2026) unless a caption says otherwise.
 */

/* Who wrote the code ------------------------------------------------------------------------ */

// `git shortlog -sn --all` on December 2, 2026. My row adds the 10 commits made with my email
// under a placeholder git name to the 7 under my own.
const COMMITS = [
  { who: 'Sohel Shekh', n: 244, color: BROWN },
  { who: 'Eason Huang', n: 22, color: TAN },
  { who: 'Me', n: 17, color: 'rgb(38 38 38)' },
  { who: 'Five others', n: 10, color: 'rgb(212 212 212)' },
]
const COMMIT_TOTAL = COMMITS.reduce((sum, row) => sum + row.n, 0)

/** One stacked bar: share of the repo's commits by person. */
export function CommitShare() {
  return (
    <div className={PANEL}>
      <div className="flex items-baseline justify-between text-xs text-neutral-500">
        <span>Commits on every branch</span>
        <span className="tabular-nums">{COMMIT_TOTAL}</span>
      </div>
      <div
        role="img"
        aria-label={COMMITS.map((row) => `${row.who}: ${row.n}`).join(', ')}
        className="mt-2 flex h-4 overflow-hidden rounded-full"
      >
        {COMMITS.map((row) => (
          <span key={row.who} style={{ width: `${(row.n / COMMIT_TOTAL) * 100}%`, background: row.color }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {COMMITS.map((row) => (
          <li key={row.who} className="flex items-center gap-2">
            <span aria-hidden className="inline-block size-2.5 rounded-[3px]" style={{ background: row.color }} />
            <span className="text-neutral-700">{row.who}</span>
            <span className="text-neutral-500 tabular-nums">{row.n}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* A hacker's path ---------------------------------------------------------------------------- */

type Step = { title: string; detail: string; key?: boolean }

const BEFORE: Step[] = [
  { title: 'Account', detail: 'email, password and a code, or Google or GitHub' },
  { title: 'Application', detail: 'Quick, Normal or Team; résumé to S3' },
  { title: 'Decision', detail: 'accepted, waitlisted or rejected' },
  { title: 'RSVP', detail: 'accepted hackers only: emergency contact, dietary needs' },
  { title: 'QR code', detail: 'on the portal and by email', key: true },
]

const POINTS: Step[] = [
  { title: 'Challenges', detail: 'finish one, get it scanned, earn points' },
  { title: 'Profiles', detail: 'every 4 hackers you visit earns 1 point' },
  { title: 'Shop', detail: 'show a prize’s code, spend points' },
]

function StepCard({ step, dashed = false }: { step: Step; dashed?: boolean }) {
  return (
    <div
      className={`rounded-lg border px-3 py-2.5 ${dashed ? 'border-dashed' : ''}`}
      style={{
        borderColor: step.key ? BROWN : 'rgb(120 92 66 / 0.3)',
        background: step.key ? 'rgb(196 162 122 / 0.22)' : 'rgb(255 255 255 / 0.85)',
      }}
    >
      <p className="text-sm font-medium text-neutral-900">{step.title}</p>
      <p className="mt-0.5 text-xs leading-5 text-neutral-500">{step.detail}</p>
    </div>
  )
}

/**
 * Arrow between steps: points down on phones and right from `sm` up. Inside a list it renders as
 * a hidden <li>, so the list holds only list items.
 */
function Arrow({ li = false }: { li?: boolean }) {
  const Tag = li ? 'li' : 'span'
  return (
    <Tag aria-hidden className="flex items-center justify-center self-center text-neutral-500 sm:px-0.5">
      <span className="sm:hidden">↓</span>
      <span className="hidden sm:inline">→</span>
    </Tag>
  )
}

function Lane({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl p-3 sm:p-4" style={{ background: 'rgb(196 162 122 / 0.12)' }}>
      <p className="mb-3 text-[11px] font-medium tracking-wider text-neutral-500 uppercase">{label}</p>
      {children}
    </div>
  )
}

/** A hacker's path through the portal, from making an account to spending points. */
export function JourneyDiagram() {
  return (
    <div
      role="group"
      aria-label="A hacker's path. Before the event: account, application, decision, then an RSVP for accepted hackers, then a QR code. On the weekend: the door check in comes first for meals, snacks and the two extra scans. Challenges, profile visits and the shop are optional and don't need it."
      className="space-y-3"
    >
      <Lane label="Before the event">
        <ol className="grid gap-1.5 sm:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] sm:gap-1">
          {BEFORE.map((step, i) => (
            <Fragment key={step.title}>
              {i > 0 && <Arrow li />}
              <li>
                <StepCard step={step} />
              </li>
            </Fragment>
          ))}
        </ol>
      </Lane>
      <Lane label="Event weekend">
        <div className="grid gap-4 md:grid-cols-[2fr_3fr] md:gap-5">
          <div>
            <p className="mb-1.5 text-xs text-neutral-500">door check in comes first:</p>
            <ol className="grid gap-1.5 sm:grid-cols-[1fr_auto_1fr] sm:gap-1">
              <li>
                <StepCard step={{ title: 'Check in', detail: 'the first scan at the door', key: true }} />
              </li>
              <Arrow li />
              <li>
                <StepCard step={{ title: 'Meals, snacks and extras', detail: '13 scan types; refused without a check in' }} />
              </li>
            </ol>
          </div>
          <div>
            <p className="mb-1.5 text-xs text-neutral-500">optional, no door check in needed:</p>
            <ul className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
              {POINTS.map((step) => (
                <li key={step.title}>
                  <StepCard step={step} dashed />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Lane>
    </div>
  )
}

/* How it's put together ---------------------------------------------------------------------- */

function Box({ title, lines, strong = false }: { title: string; lines: string[]; strong?: boolean }) {
  return (
    <div
      className="rounded-lg border px-3 py-2.5"
      style={{
        borderColor: strong ? BROWN : 'rgb(120 92 66 / 0.3)',
        background: strong ? 'rgb(196 162 122 / 0.18)' : 'rgb(255 255 255 / 0.85)',
      }}
    >
      <p className="text-sm font-medium text-neutral-900">{title}</p>
      {lines.map((line) => (
        <p key={line} className="text-xs leading-5 text-neutral-500">
          {line}
        </p>
      ))}
    </div>
  )
}

function Column({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">{label}</p>
      {children}
    </div>
  )
}

/** Who talks to what: people's devices, the one Next.js app, and the services behind it. */
export function ArchitectureDiagram() {
  return (
    <div
      role="group"
      aria-label="Hackers' browsers and volunteers' phones talk to one Next.js app on Vercel. The app stores everything in Neon Postgres, puts résumés in S3 and sends email through SES."
      className={`${PANEL} grid gap-3 sm:grid-cols-[1fr_auto_1.2fr_auto_1fr] sm:items-start`}
    >
      <Column label="People">
        <Box title="Hackers" lines={['any browser']} />
        <Box title="Volunteers" lines={['a phone camera on the', 'scanner page']} />
      </Column>
      <Arrow />
      <Column label="One app">
        <Box
          strong
          title="Next.js on Vercel"
          lines={['the pages people see', '42 API routes', 'Auth.js for sign in']}
        />
      </Column>
      <Arrow />
      <Column label="Services">
        <Box title="Neon Postgres" lines={['every account, scan and', 'point, through Drizzle']} />
        <Box title="AWS S3" lines={['résumés']} />
        <Box title="AWS SES" lines={['codes, QR codes, reminders']} />
      </Column>
    </div>
  )
}

/* Phases ------------------------------------------------------------------------------------- */

/** Every phase at once, as a grid of dots (the table view of the phase explorer). */
export function PhaseMatrix() {
  return (
    <div className="pb-2">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm leading-6">
          <thead className="text-xs text-neutral-500">
            <tr className="border-b border-neutral-900/15">
              <th scope="col" className="py-2 pr-2 text-left font-normal">
                Feature
              </th>
              {PHASES.map((phase) => (
                <th key={phase.id} scope="col" className="px-1 py-2 text-center font-normal">
                  {phase.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FEATURES.map((row) => (
              <tr key={row.label} className="border-b border-neutral-900/[0.07]">
                <th scope="row" className="py-1.5 pr-2 text-left font-normal text-neutral-700">
                  {row.label}
                  {row.changed && <span className="text-neutral-500"> *</span>}
                </th>
                {row.on.map((on, i) => (
                  <td key={i} className="text-center">
                    <span
                      role="img"
                      aria-label={on ? 'on' : 'off'}
                      className="inline-block size-2.5 rounded-full"
                      style={on ? { background: BROWN } : { boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.2)' }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-neutral-500">* turned on for the event phase while the event was running</p>
    </div>
  )
}

/** The daylight saving slip: what the file says, what the clocks did, when the switch really happened. */
export function DaylightSaving() {
  const cells: { label: string; value: ReactNode; note: string }[] = [
    {
      label: 'The file says',
      value: <code className="font-mono text-[13px]">16:00 -05:00</code>,
      note: '4 pm Eastern standard time',
    },
    {
      label: 'March 8, 2 am',
      value: 'Clocks spring forward',
      note: 'Eastern time moves an hour ahead',
    },
    {
      label: 'What happened',
      value: '5 pm local',
      note: 'the portal switched to post event an hour late',
    },
  ]
  return (
    <ol className="grid gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr] sm:items-stretch">
      {cells.map((cell, i) => (
        <Fragment key={cell.label}>
          {i > 0 && <Arrow li />}
          <li
            className="rounded-lg border px-3 py-2.5"
            style={{
              borderColor: i === 2 ? BROWN : 'rgb(120 92 66 / 0.3)',
              background: i === 2 ? 'rgb(196 162 122 / 0.18)' : 'rgb(255 255 255 / 0.85)',
            }}
          >
            <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">{cell.label}</p>
            <p className="mt-1 text-sm font-medium text-neutral-900">{cell.value}</p>
            <p className="mt-0.5 text-xs leading-5 text-neutral-500">{cell.note}</p>
          </li>
        </Fragment>
      ))}
    </ol>
  )
}

/* Launch month and the weekend --------------------------------------------------------------- */

// When each feature reached main (Eastern), not when it was committed on a branch. March 1's
// staging merges (#47 to #49) changed nothing on main; the 10:45 pm hotfix b0e71a4 is what opened
// the schedule to hackers.
const LAUNCHES = [
  { date: 'Feb 5', what: 'Applications open', detail: 'the commit at 2:21 pm is titled “APPS ARE LIVE”' },
  { date: 'Mar 1', what: 'Schedule open to hackers', detail: 'a 10:45 pm hotfix straight to main removed its “Will be live soon” screen' },
  { date: 'Mar 2', what: 'Schedule public', detail: 'anyone with the link can open it' },
  { date: 'Mar 5', what: 'QR codes and profiles', detail: 'email yourself a copy; skills and conversation starters' },
]

export function LaunchMonth() {
  return (
    <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {LAUNCHES.map((launch) => (
        <li key={launch.date} className="rounded-lg border border-neutral-900/10 bg-white/70 px-3 py-2.5">
          <p className="text-xs text-neutral-500 tabular-nums">{launch.date}</p>
          <p className="mt-0.5 text-sm font-medium text-neutral-900">{launch.what}</p>
          <p className="mt-0.5 text-xs leading-5 text-neutral-500">{launch.detail}</p>
        </li>
      ))}
    </ol>
  )
}

// Merge times on main (Eastern). `h` is real elapsed hours after Friday noon. The event ran from
// h = 4 to Sunday 4 pm, which is h = 51 because clocks sprang forward an hour at 2 am Sunday.
// Every change lands before that, so wall clock and elapsed hours agree for the markers.
type Change = { h: number; when: string; what: string; pr?: number; row?: number }
const CHANGES: Change[] = [
  { h: 0.27, when: 'Fri 12:16 pm', what: 'The shop, points history, profile visit rewards, and a scanner that asks what you’re scanning for.', pr: 57 },
  { h: 4.82, when: 'Fri 4:49 pm', what: 'Sign ups allowed during the event. The phase table had closed them when doors opened.', pr: 58 },
  { h: 5.38, when: 'Fri 5:23 pm', what: 'RSVP reopened during the event too.', pr: 59, row: 1 },
  { h: 11.87, when: 'Fri 11:52 pm', what: 'Every challenge now pays up to 5 points, and only while your balance is under 250. A Devpost card on the dashboard.', pr: 61, row: 1 },
  { h: 23.68, when: 'Sat 11:41 am', what: 'Points manager: organizers find a hacker and add or remove up to 500 points, with an optional reason.', pr: 62 },
  { h: 28.42, when: 'Sat 4:25 pm', what: 'Shop taken out of the navigation.' },
]
const SPAN_H = 51
const pct = (h: number) => `${(h / SPAN_H) * 100}%`

/** Production changes over the event weekend, placed on a real time axis, then listed. */
export function WeekendTimeline() {
  return (
    <div className={PANEL}>
      <div aria-hidden className="relative h-20">
        {/* The event itself, Fri 4 pm to Sun 4 pm. */}
        <div
          className="absolute top-7 h-2 rounded-full"
          style={{ left: pct(4), right: 0, background: 'rgb(196 162 122 / 0.45)' }}
        />
        <div className="absolute top-7 h-2 rounded-full bg-neutral-900/10" style={{ left: 0, width: pct(4) }} />
        <span className="absolute top-0 text-[11px] whitespace-nowrap text-neutral-500" style={{ left: pct(4) }}>
          doors open
        </span>
        {/* Midnights. */}
        {[12, 36].map((h) => (
          <span key={h} className="absolute top-5 h-6 border-l border-dashed border-neutral-900/25" style={{ left: pct(h) }} />
        ))}
        {CHANGES.map((change, i) => (
          <span
            key={change.when}
            className="absolute flex size-5 -translate-x-1/2 items-center justify-center rounded-full text-[10px] font-medium text-white ring-2 ring-white"
            style={{ left: pct(change.h), top: change.row ? 44 : 22, background: BROWN }}
          >
            {i + 1}
          </span>
        ))}
        <div className="absolute inset-x-0 bottom-0 text-[11px] text-neutral-500 tabular-nums">
          <span className="absolute left-0">Fri noon</span>
          <span className="absolute -translate-x-1/2" style={{ left: pct(12) }}>
            Sat
          </span>
          <span className="absolute -translate-x-1/2" style={{ left: pct(36) }}>
            Sun
          </span>
          <span className="absolute right-0">Sun 4 pm</span>
        </div>
      </div>

      <ol className="mt-4 space-y-2.5 border-t border-neutral-900/10 pt-4 text-sm leading-6">
        {CHANGES.map((change, i) => (
          <li key={change.when} className="grid grid-cols-[1.25rem_1fr] gap-x-3 sm:grid-cols-[1.25rem_6.5rem_1fr]">
            <span
              className="mt-0.5 flex size-5 items-center justify-center rounded-full text-[10px] font-medium text-white"
              style={{ background: BROWN }}
            >
              {i + 1}
            </span>
            <span className="text-neutral-500 tabular-nums sm:whitespace-nowrap">{change.when}</span>
            <span className="col-start-2 text-neutral-700 sm:col-start-3">
              {change.what} {change.pr && <Pr n={change.pr} />}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/* The 2027 rebuild --------------------------------------------------------------------------- */

// drizzle/ on main.
const MIGRATIONS = [
  '0000_baseline',
  '0001_auth-keys',
  '0002_event-config',
  '0003_tan_klaw',
  '0004_team-requests',
  '0005_drop-join-code',
  '0006_team-answers-lock',
  '0007_drop-unused-application-columns',
  '0008_travel-decision',
]

const DROPPED = ['pronouns', 'phone number', 'gender', 'race', 'major', 'graduation year']

/** Before and after for schema changes, plus the personal data columns #66 dropped. */
export function MigrationsDiagram() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 sm:items-start">
      <div className={PANEL}>
        <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">2026: drizzle-kit push</p>
        <div className="mt-3 flex items-center gap-2 text-sm text-neutral-700">
          <span className="rounded-md border border-neutral-900/15 bg-white px-2 py-1">schema in code</span>
          <span aria-hidden className="text-neutral-500">→</span>
          <span className="rounded-md border border-neutral-900/15 bg-white px-2 py-1">live database</span>
        </div>
        <p className="mt-3 text-sm leading-6 text-neutral-600">
          The database is changed to match the code directly. Nothing is left behind saying what changed or why.
        </p>
      </div>
      <div className={PANEL}>
        <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">2027: migration files</p>
        <ul className="mt-3 space-y-0.5 font-mono text-[12px] leading-5 text-neutral-700">
          {MIGRATIONS.map((name) => (
            <li key={name} className="[overflow-wrap:anywhere]">
              drizzle/{name}.sql
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-6 text-neutral-600">Each change is a SQL file in the repo, read in review like any other code.</p>
      </div>
      <div className={`${PANEL} sm:col-span-2`}>
        <p className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">
          Personal data columns dropped in <Pr n={66} />
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {DROPPED.map((column) => (
            <li
              key={column}
              className="rounded-full border border-neutral-900/10 bg-white/80 px-2.5 py-0.5 text-sm text-neutral-500 line-through decoration-neutral-400"
            >
              {column}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// config/apply.ts on main: the sections each track asks for and the card copy.
const TRACKS = [
  {
    name: 'Quick Apps',
    asks: ['Your basics', 'Your links'],
    pitch: 'The fastest way to apply, but also the most competitive.',
  },
  {
    name: 'Normal Apps',
    asks: ['Your basics', 'Your links', 'Two short answers'],
    pitch: 'Two short answers take a little more time, but give you a better chance of getting in.',
  },
  {
    name: 'Team Apps',
    asks: ['Your basics', 'Your links', 'One question each', 'One shared answer'],
    pitch: 'Show us a cohesive team that works well together for the best chance of getting in.',
  },
]

/** The three application tracks side by side: what each one asks for, and its card's own pitch. */
export function TrackCompare() {
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {TRACKS.map((track) => (
        <li key={track.name} className={PANEL}>
          <p className="font-serif text-base font-medium text-neutral-900">{track.name}</p>
          <ul className="mt-2 space-y-1 text-sm text-neutral-700">
            {track.asks.map((ask, j) => (
              <li key={ask} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="inline-block size-1.5 rounded-full"
                  style={{ background: j >= 2 ? BROWN : 'rgb(0 0 0 / 0.25)' }}
                />
                {ask}
              </li>
            ))}
          </ul>
          <p className="mt-3 border-t border-neutral-900/10 pt-2 text-xs leading-5 text-neutral-500">“{track.pitch}”</p>
        </li>
      ))}
    </ol>
  )
}

// config/apply.ts and lib/db/schema.ts on main.
const TEAM_RULES: { big: string; label: string; how: string }[] = [
  { big: '4', label: 'people per team at most', how: 'checked under a lock on the team’s row' },
  { big: '1', label: 'team per person', how: 'a unique rule on the members table' },
  { big: '5', label: 'open requests per person', how: 'checked before a new request is saved' },
  { big: '24 h', label: 'wait after a decline', how: 'before you can ask that team again' },
]

export function TeamRules() {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {TEAM_RULES.map((rule) => (
        <li key={rule.label} className="rounded-lg border border-neutral-900/10 bg-white/70 px-3 py-3">
          <p className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">{rule.big}</p>
          <p className="text-sm leading-5 text-neutral-700">{rule.label}</p>
          <p className="mt-1 text-xs leading-5 text-neutral-500">{rule.how}</p>
        </li>
      ))}
    </ul>
  )
}

/* My part ------------------------------------------------------------------------------------ */

/** The sign in page's height against the window it had to fit, before and after #76. */
export function SignInFit() {
  const max = 936
  const rows = [
    { label: 'Window', px: 862, note: 'the screen it had to fit', color: 'rgb(0 0 0 / 0.12)' },
    { label: 'Sign in, before', px: 936, note: 'taller than the window, so it scrolled', color: TAN },
    { label: 'Sign in, after', px: 862, note: 'fits; no reserved height for the sign up form', color: BROWN, fit: true },
  ]
  return (
    <div className={PANEL}>
      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-neutral-700">{row.label}</span>
              <span className="text-neutral-500 tabular-nums">{row.fit ? 'fits' : `${row.px} px`}</span>
            </div>
            <div className="relative mt-1 h-2.5 rounded-full bg-neutral-900/[0.04]">
              <span
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ width: `${(row.px / max) * 100}%`, background: row.color }}
              />
              <span
                aria-hidden
                className="absolute -inset-y-1 border-l border-dashed border-neutral-900/40"
                style={{ left: `${(862 / max) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-neutral-500">{row.note}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

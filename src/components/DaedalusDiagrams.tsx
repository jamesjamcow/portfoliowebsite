/**
 * Diagrams for the Daedalus write-up. The journey is an inline SVG on a fixed canvas (Writeup's
 * <Diagram> scrolls it sideways on phones); the phase matrix and the weekend log are plain
 * markup so they reflow instead.
 */

const INK = 'rgb(38 38 38)'
const MUTED = 'rgb(115 115 115)'
const LINE = 'rgb(120 92 66 / 0.55)'
const BOX = 'rgb(255 255 255 / 0.85)'
const BOX_STROKE = 'rgb(120 92 66 / 0.35)'
const LANE = 'rgb(196 162 122 / 0.12)'
const ACCENT = 'rgb(196 162 122 / 0.32)'

function Node({
  x,
  y,
  w,
  h = 62,
  title,
  lines = [],
  accent = false,
}: {
  x: number
  y: number
  w: number
  h?: number
  title: string
  lines?: string[]
  accent?: boolean
}) {
  const top = y + h / 2 - (lines.length * 15) / 2 - 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={accent ? ACCENT : BOX} stroke={BOX_STROKE} />
      <text x={x + w / 2} y={top + 4} textAnchor="middle" fontSize={12.5} fontWeight={500} fill={INK}>
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x={x + w / 2} y={top + 21 + index * 15} textAnchor="middle" fontSize={11} fill={MUTED}>
          {line}
        </text>
      ))}
    </g>
  )
}

function Arrow({ points, dashed = false }: { points: [number, number][]; dashed?: boolean }) {
  const d = points.map(([px, py], index) => `${index ? 'L' : 'M'}${px} ${py}`).join(' ')
  return (
    <path
      d={d}
      fill="none"
      stroke={LINE}
      strokeWidth={1.4}
      strokeDasharray={dashed ? '4 4' : undefined}
      markerEnd="url(#daedalus-arrow)"
    />
  )
}

function Lane({ y, h, label }: { y: number; h: number; label: string }) {
  return (
    <g>
      <rect x={0} y={y} width={790} height={h} rx={10} fill={LANE} />
      <text x={14} y={y + 20} fontSize={11} fill={MUTED} letterSpacing={0.4}>
        {label}
      </text>
    </g>
  )
}

/** A hacker's path through the portal, from sign-up to spending points at the shop. */
export function JourneyDiagram() {
  const top = 40
  const bottom = 178
  const w = 138
  const gap = 18
  const xs = [0, 1, 2, 3, 4].map((i) => 12 + i * (w + gap))
  return (
    <svg viewBox="0 0 790 270" width={790} height={270} className="block max-w-none" fontFamily="inherit">
      <defs>
        <marker id="daedalus-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill={LINE} />
        </marker>
      </defs>

      <Lane y={8} h={118} label="BEFORE THE EVENT" />
      <Lane y={144} h={118} label="EVENT WEEKEND" />

      <Node x={xs[0]} y={top} w={w} title="Account" lines={['email + code, or', 'Google / GitHub']} />
      <Node x={xs[1]} y={top} w={w} title="Application" lines={['Quick, Normal or Team', 'résumé to S3']} />
      <Node x={xs[2]} y={top} w={w} title="Decision" lines={['accepted, waitlisted', 'or rejected']} />
      <Node x={xs[3]} y={top} w={w} title="RSVP" lines={['emergency contact,', 'dietary needs']} />
      <Node x={xs[4]} y={top} w={w} title="QR code" lines={['on the portal and', 'emailed through SES']} accent />
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={i} points={[[xs[i] + w, top + 31], [xs[i + 1] - 2, top + 31]]} />
      ))}

      <Node x={xs[4]} y={bottom} w={w} title="Check-in" lines={['first scan at the door', 'unlocks every other']} accent />
      <Node x={xs[3]} y={bottom} w={w} title="Meals & snacks" lines={['11 scan events,', 'one scan each']} />
      <Node x={xs[2]} y={bottom} w={w} title="Challenges" lines={['scan its own code,', '+5 points']} />
      <Node x={xs[1]} y={bottom} w={w} title="Profiles" lines={['visit 4 hackers,', '+1 point']} />
      <Node x={xs[0]} y={bottom} w={w} title="Shop" lines={['scan the prize’s code,', 'spend points']} />
      <Arrow points={[[xs[4] + w / 2, top + 62], [xs[4] + w / 2, bottom - 2]]} />
      {[4, 3, 2, 1].map((i) => (
        <Arrow key={i} points={[[xs[i], bottom + 31], [xs[i - 1] + w + 2, bottom + 31]]} dashed={i < 3} />
      ))}
    </svg>
  )
}

const PHASES = ['Pre-registration', 'Applications open', 'Pre-event', 'During event', 'Post-event'] as const

// Copied from config/phases.ts on main (a subset of its 18 flags). One column per phase above.
const PHASE_ROWS: { label: string; on: boolean[]; note?: string }[] = [
  { label: 'Create an account', on: [false, true, true, true, false], note: 'during the event: turned on at 4:49 pm Friday' },
  { label: 'Save and submit an application', on: [false, true, false, false, false] },
  { label: 'RSVP', on: [false, true, true, true, false], note: 'during the event: turned on at 5:23 pm Friday' },
  { label: 'Show your QR code', on: [false, false, true, true, false] },
  { label: 'Scan QR codes', on: [false, false, false, true, false] },
  { label: 'Hacker package', on: [false, false, true, true, false] },
  { label: 'Edit your profile', on: [false, true, true, true, false] },
  { label: 'Countdown', on: [true, true, true, false, false] },
  { label: 'Projects and wrap-up', on: [false, false, false, false, true] },
]

/** The phase feature matrix as a grid of dots. */
export function PhaseMatrix() {
  return (
    <div className="min-w-[38rem] text-sm leading-6">
      <div className="grid grid-cols-[13rem_repeat(5,1fr)] items-end gap-x-2 border-b border-neutral-900/15 pb-2 text-xs text-neutral-500">
        <span />
        {PHASES.map((phase) => (
          <span key={phase} className="text-center">
            {phase}
          </span>
        ))}
      </div>
      {PHASE_ROWS.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[13rem_repeat(5,1fr)] items-center gap-x-2 border-b border-neutral-900/[0.07] py-1.5"
        >
          <span className="text-neutral-700">
            {row.label}
            {row.note && <span className="block text-xs leading-5 text-neutral-400">{row.note}</span>}
          </span>
          {row.on.map((on, index) => (
            <span key={index} className="flex justify-center">
              <span
                aria-label={on ? 'on' : 'off'}
                className={`h-2.5 w-2.5 rounded-full ${
                  on ? 'bg-[rgb(150_110_72)]' : 'border border-neutral-900/20 bg-transparent'
                }`}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

type LogEntry = { when: string; what: string; pr?: number; during?: boolean }

// Merge times from main's history (Eastern time). The event ran Fri 4 pm to Sun 4 pm.
const WEEKEND: LogEntry[] = [
  { when: 'Fri 12:16 pm', what: 'Shop, points history, profile-visit rewards, and a scanner that asks which event you’re scanning for', pr: 57 },
  { when: 'Fri 4:00 pm', what: 'Doors open', during: true },
  { when: 'Fri 4:49 pm', what: 'Sign-ups allowed during the event. The phase table had them closing when doors opened', pr: 58, during: true },
  { when: 'Fri 5:23 pm', what: 'RSVP and application status turned on during the event too', pr: 59, during: true },
  { when: 'Fri 11:52 pm', what: 'Every challenge flattened to 5 points, paid only while your balance is under 250. Devpost card on the dashboard', pr: 61, during: true },
  { when: 'Sat 11:41 am', what: 'Points manager: organizers search for a hacker and add or remove up to 500 points, with an optional reason', pr: 62, during: true },
  { when: 'Sat 4:25 pm', what: 'Shop taken out of the navigation', during: true },
  { when: 'Sun 4:00 pm', what: 'Event ends', during: true },
]

/** What shipped to production during Hack Canada 2026, in order. */
export function WeekendLog({ prHref }: { prHref: (n: number) => string }) {
  return (
    <ol className="text-sm leading-6">
      {WEEKEND.map((entry) => (
        <li
          key={entry.when}
          className={`grid grid-cols-[6.5rem_1fr] gap-x-4 border-l-2 py-2 pl-4 ${
            entry.during ? 'border-[rgb(196_162_122)]' : 'border-neutral-900/10'
          }`}
        >
          <span className="whitespace-nowrap text-neutral-500 tabular-nums">{entry.when}</span>
          <span className="text-neutral-700">
            {entry.what}
            {entry.pr && (
              <>
                {' '}
                <a
                  href={prHref(entry.pr)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700"
                >
                  #{entry.pr}
                </a>
              </>
            )}
          </span>
        </li>
      ))}
    </ol>
  )
}

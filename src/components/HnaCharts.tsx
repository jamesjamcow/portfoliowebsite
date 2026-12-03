import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * HTML charts and small interactive figures for the HNA write-up. They're built from divs
 * rather than SVG so they reflow to a phone's width without shrinking the text. Numbers come
 * from the haethon and hackathonCrawler repos; each figure's source is noted above its data.
 *
 * Colours follow the Tibby charts: a warm tan for "before" and a deep brown for "after". The
 * tan is under 3:1 against white, so every bar also carries a visible value label.
 */
const BEFORE = '#d9a066'
const AFTER = '#9a4f1c'
const CARD = 'rounded-xl border border-neutral-900/10 bg-white/60'
const CAPTION = 'mt-3 text-sm leading-6 text-neutral-500'

/** The figure frame every chart here shares: an optional title, the chart, a caption. */
function Frame({
  title,
  caption,
  wide = false,
  children,
}: {
  title?: ReactNode
  caption?: ReactNode
  wide?: boolean
  children: ReactNode
}) {
  return (
    <figure className={`my-8 ${wide ? 'lg:-mx-12' : ''}`}>
      {title && <p className="mb-3 text-sm font-medium text-neutral-900">{title}</p>}
      {children}
      {caption && <figcaption className={CAPTION}>{caption}</figcaption>}
    </figure>
  )
}

/** A filled pass or fail mark, drawn as SVG so it stays crisp at small sizes. */
function Mark({ result }: { result: 'pass' | 'fail' | 'skip' }) {
  if (result === 'skip') return <span aria-hidden className="mt-1 block size-4 shrink-0 rounded-full border border-neutral-300" />
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="mt-1 size-4 shrink-0">
      <circle cx="8" cy="8" r="8" fill={result === 'pass' ? 'rgb(96 122 76)' : 'rgb(176 80 60)'} />
      <path
        d={result === 'pass' ? 'M4.6 8.3 7 10.6l4.4-4.9' : 'M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2'}
        fill="none"
        stroke="white"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const RESULT_LABEL: Record<'pass' | 'fail' | 'skip', string> = { pass: 'Passes:', fail: 'Fails:', skip: 'Not reached:' }

/**
 * A row of pill buttons where one is pressed: the picker the interactive figures share. Each
 * pill is a toggle button (aria-pressed), so it works with Tab and Enter like any button.
 */
export function PillGroup({
  label,
  options,
  value,
  onChange,
  className = '',
}: {
  label: string
  options: { key: string; label: string }[]
  value: string
  onChange: (key: string) => void
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-1.5 ${className}`}>
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          aria-pressed={option.key === value}
          onClick={() => onChange(option.key)}
          className={`rounded-full border px-2.5 py-1 text-xs transition-colors ${
            option.key === value
              ? 'border-neutral-900 bg-neutral-900 text-white'
              : 'border-neutral-900/15 text-neutral-600 hover:border-neutral-900/40'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function Swatch({ color }: { color: string }) {
  return <span aria-hidden className="inline-block size-2.5 shrink-0 rounded-[3px]" style={{ background: color }} />
}

/* ------------------------------------------------------------------------------------------ */
/* At a glance                                                                                 */
/* ------------------------------------------------------------------------------------------ */

const PARTS = [
  {
    name: 'hackathonCrawler',
    kind: 'Python, once a day',
    job: 'Reads five public listing sites, merges repeats, fills in missing deadlines and prizes, and sends the website only what changed.',
  },
  {
    name: 'Haethon (hna.dev)',
    kind: 'Next.js website',
    job: 'Shows every event in one searchable catalog, tracks what you applied to, and builds a profile of what you attended.',
  },
  {
    name: 'Discord',
    kind: 'The community',
    job: 'Every event I mark HNA approved gets its own channel, opened, archived and reused by the website. Moderators review new events with buttons.',
  },
]

/** The three parts of the project, left to right on wide screens and stacked on phones. */
export function SystemOverview() {
  return (
    <Frame
      wide
      caption="The three parts. Data flows left to right: the crawler feeds the website, and the website runs the Discord server."
    >
      <ol className="grid gap-3 md:grid-cols-3 md:gap-8">
        {PARTS.map((part, index) => (
          <li key={part.name} className={`relative ${CARD} px-4 py-4`}>
            <p className="font-mono text-xs text-neutral-400">0{index + 1}</p>
            <p className="mt-1 font-serif text-lg font-medium text-neutral-900">{part.name}</p>
            <p className="text-xs tracking-wide text-neutral-500 uppercase">{part.kind}</p>
            <p className="mt-3 text-sm leading-6">{part.job}</p>
            {index < PARTS.length - 1 && (
              <span
                aria-hidden
                className="absolute top-1/2 -right-6 hidden -translate-y-1/2 text-lg text-neutral-400 md:block"
              >
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Commit history                                                                              */
/* ------------------------------------------------------------------------------------------ */

// `git log --date=short` on haethon's main branch, bucketed into weeks starting Monday.
// The last week is partial: the newest commit is from December 2.
const WEEKS: { start: string; commits: number; back?: true }[] = [
  { start: 'Jun 29', commits: 9 },
  { start: 'Jul 6', commits: 33 },
  { start: 'Jul 13', commits: 30 },
  { start: 'Jul 20', commits: 13 },
  { start: 'Jul 27', commits: 13 },
  { start: 'Aug 3', commits: 5 },
  { start: 'Aug 10', commits: 0 },
  { start: 'Aug 17', commits: 0 },
  { start: 'Aug 24', commits: 0 },
  { start: 'Aug 31', commits: 0 },
  { start: 'Sep 7', commits: 0 },
  { start: 'Sep 14', commits: 0 },
  { start: 'Sep 21', commits: 0 },
  { start: 'Sep 28', commits: 0 },
  { start: 'Oct 5', commits: 0 },
  { start: 'Oct 12', commits: 0 },
  { start: 'Oct 19', commits: 0 },
  { start: 'Oct 26', commits: 0 },
  { start: 'Nov 2', commits: 0 },
  { start: 'Nov 9', commits: 0 },
  { start: 'Nov 16', commits: 14, back: true },
  { start: 'Nov 23', commits: 106, back: true },
  { start: 'Nov 30', commits: 17, back: true },
]
const WEEK_MAX = Math.max(...WEEKS.map((week) => week.commits))

/** Commits per week, with the three phases of the project labelled underneath. */
export function CommitChart() {
  const [active, setActive] = useState<number | null>(null)
  const shown = active === null ? null : WEEKS[active]
  return (
    <Frame
      wide
      title="Commits to the website per week"
      caption={
        <>
          From the repo's history, weeks starting Monday. The last week runs to December 2. Tap, hover or tab
          through the bars for each week's count.
        </>
      }
    >
      <div className={`${CARD} px-4 pt-4 pb-3`}>
        {/* Visual readout only: each bar already carries its count as its accessible name. */}
        <p aria-hidden className="h-5 text-xs text-neutral-500 tabular-nums">
          {shown ? (
            <>
              Week of {shown.start}: <span className="text-neutral-900">{shown.commits} commits</span>
            </>
          ) : (
            'Peak: 106 commits in the week of November 23'
          )}
        </p>
        <div className="mt-2 flex h-36 items-end gap-[3px] sm:gap-1">
          {WEEKS.map((week, index) => (
            <button
              key={week.start}
              type="button"
              aria-label={`Week of ${week.start}: ${week.commits} commits`}
              onMouseEnter={() => setActive(index)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              onClick={() => setActive(index)}
              className="group flex h-full min-w-0 flex-1 cursor-default items-end outline-offset-2"
            >
              <span
                className={`block w-full rounded-t-[3px] transition-colors ${
                  week.commits === 0 ? 'h-px bg-neutral-900/15' : ''
                }`}
                style={
                  week.commits
                    ? {
                        height: `${Math.max(3, (week.commits / WEEK_MAX) * 100)}%`,
                        background: week.back ? AFTER : BEFORE,
                        opacity: active === null || active === index ? 1 : 0.55,
                      }
                    : undefined
                }
              />
            </button>
          ))}
        </div>
        {/* Phase bands under the bars, spanning the same weeks. */}
        <div aria-hidden className="mt-2 grid grid-cols-[repeat(23,minmax(0,1fr))] gap-[3px] text-[11px] leading-4 sm:gap-1">
          <span className="col-span-6 border-t-2 pt-1 text-neutral-700" style={{ borderColor: BEFORE }}>
            July: build
          </span>
          <span className="col-span-14 border-t-2 border-dashed border-neutral-300 pt-1 text-center text-neutral-500">
            15 weeks between commits
          </span>
          <span className="col-span-3 border-t-2 pt-1 text-right text-neutral-700" style={{ borderColor: AFTER }}>
            Cut
          </span>
        </div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Same event or not?                                                                          */
/* ------------------------------------------------------------------------------------------ */

// A TypeScript copy of name_tokens() in hackathonCrawler/scraper/dedupe.py, used only to show
// which words of a name count. Words of two letters or fewer, bare numbers and the generic
// words below carry no identity.
const GENERIC = new Set(['hackathon', 'hackathons', 'hack', 'hacks'])

function words(name: string) {
  const parts = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
  return parts.map((word) => ({ word, counts: word.length > 2 && !GENERIC.has(word) && !/^\d+$/.test(word) }))
}

type Listing = { feed: string; name: string; date: string; place: string }
type Verdict = 'pass' | 'fail' | 'skip'
type Check = { label: string; result: Verdict; note: string }
type Pair = { key: string; a: Listing; b: Listing; checks: Check[]; same: boolean; result: string; note?: string }

// Every pair is an in person case from hackathonCrawler/tests/test_dedupe.py (dates and places
// are the tests' sample values). Checks are listed in the order dedupe() runs them: the date
// gate first, then the name, then the place. The distance is the haversine distance between
// the test's coordinates.
const PAIRS: Pair[] = [
  {
    key: 'spartahack',
    a: { feed: 'MLH', name: 'SpartaHack', date: 'Sep 12', place: 'East Lansing' },
    b: { feed: 'Devpost', name: 'SpartaHack 12', date: 'Sep 12', place: 'East Lansing' },
    checks: [
      { label: 'Date', result: 'pass', note: 'Same start day.' },
      { label: 'Name', result: 'pass', note: 'Both reduce to the single word “spartahack”. The edition number is ignored.' },
      { label: 'Place', result: 'pass', note: 'Same city.' },
    ],
    same: true,
    result: 'Merged. MLH’s record wins, and Devpost’s fills in what MLH left blank: a $5,000 prize and a one line description.',
  },
  {
    key: 'festiverse',
    a: { feed: 'Cerebral Valley', name: 'Festiverse 2026: The World’s Biggest Festival Hackathon', date: 'Sep 12', place: 'San Francisco' },
    b: { feed: 'Luma', name: 'Festiverse 2026: The World’s Biggest Festival Hackathon ($300K+ in Prizes)', date: 'Sep 12', place: 'San Francisco' },
    checks: [
      { label: 'Date', result: 'pass', note: 'Same start day.' },
      { label: 'Name', result: 'pass', note: 'Every word of the shorter name is in the longer one, and there are at least three of them (here, five).' },
      { label: 'Place', result: 'pass', note: 'Same city.' },
    ],
    same: true,
    result: 'Merged into one event.',
  },
  {
    key: 'agents',
    a: { feed: 'Luma', name: 'Agents Hackathon', date: 'Sep 12', place: 'London' },
    b: { feed: 'Luma', name: 'Agents Hackathon London Edition', date: 'Sep 12', place: 'London' },
    checks: [
      { label: 'Date', result: 'pass', note: 'Same start day.' },
      { label: 'Name', result: 'fail', note: 'The shorter name has one meaningful word, “agents”. Matching a name inside a longer one needs at least three shared words, so a vague name can’t swallow a specific one.' },
      { label: 'Place', result: 'skip', note: 'Not reached.' },
    ],
    same: false,
    result: 'Kept as two events.',
  },
  {
    key: 'bay-valley',
    a: { feed: 'Luma', name: 'Bay-Valley Hacks', date: 'Sep 12', place: 'Mountain House, CA' },
    b: { feed: 'Hack Club', name: 'Bay-Valley Hacks', date: 'Sep 12', place: 'Dublin, CA' },
    checks: [
      { label: 'Date', result: 'pass', note: 'Same start day.' },
      { label: 'Name', result: 'pass', note: 'Identical words.' },
      { label: 'Place', result: 'pass', note: 'Different towns, but 35 km apart. Within one country, anything closer than 100 km counts as the same place.' },
    ],
    same: true,
    result: 'Merged. Hack Club only lists high school events, so the merged event keeps its “high schoolers only” flag.',
    note: 'Adapted from the test: there, both listings also share a placeholder website, which links them in the exact first pass. It’s left out here so the distance check decides.',
  },
  {
    key: 'hack-night',
    a: { feed: 'Luma', name: 'Hack Night', date: 'Dec 1', place: 'San Francisco' },
    b: { feed: 'Luma', name: 'Hack Night', date: 'Dec 2', place: 'San Francisco' },
    checks: [
      { label: 'Date', result: 'fail', note: 'A day apart is allowed between different sites, because Devpost lists the submission window and Hack Club the event day. On the same site it means two separate nights.' },
      { label: 'Name', result: 'skip', note: 'Not reached.' },
      { label: 'Place', result: 'skip', note: 'Not reached.' },
    ],
    same: false,
    result: 'Kept as two events.',
  },
]

function ListingCard({ listing }: { listing: Listing }) {
  return (
    <div className="min-w-0 rounded-lg border border-neutral-900/10 bg-white px-3 py-2.5">
      <p className="text-[11px] font-medium tracking-wide text-neutral-500 uppercase">{listing.feed}</p>
      <p className="mt-0.5 text-sm leading-5 text-neutral-900">{listing.name}</p>
      <p className="mt-1 text-xs text-neutral-500">
        {listing.date} · {listing.place}
      </p>
      <p className="mt-2 flex flex-wrap gap-1">
        <span className="sr-only">Words that count: </span>
        {words(listing.name).map(({ word, counts }, index) => (
          <span
            key={`${word}${index}`}
            aria-hidden={!counts}
            className={`rounded px-1.5 py-px font-mono text-[11px] ${
              counts ? 'bg-[rgb(154_79_28/0.12)] text-[rgb(110_56_20)]' : 'text-neutral-400 line-through'
            }`}
          >
            {word}
          </span>
        ))}
      </p>
    </div>
  )
}

/**
 * Pairs of listings the crawler has to decide about. The reader guesses, then sees the checks
 * the crawler runs and what it decided. Focus follows the reveal: to the verdict after a
 * guess, back to the first guess button after "Next pair".
 */
export function SameEventQuiz() {
  const [index, setIndex] = useState(0)
  const [guess, setGuess] = useState<boolean | null>(null)
  const verdictRef = useRef<HTMLParagraphElement>(null)
  const guessRef = useRef<HTMLButtonElement>(null)
  const pendingFocus = useRef<'verdict' | 'guess' | null>(null)
  const pair = PAIRS[index]
  const revealed = guess !== null

  useEffect(() => {
    const target = pendingFocus.current === 'verdict' ? verdictRef.current : pendingFocus.current === 'guess' ? guessRef.current : null
    target?.focus()
    pendingFocus.current = null
  }, [index, guess])

  const choose = (next: number, focus: boolean) => {
    setIndex(next)
    setGuess(null)
    if (focus) pendingFocus.current = 'guess'
  }
  const answer = (value: boolean) => {
    setGuess(value)
    pendingFocus.current = 'verdict'
  }

  return (
    <Frame
      wide
      title="Same event or not? Guess, then see what the crawler decides"
      caption={
        <>
          Every pair is a case from the crawler's test suite. Highlighted words are the ones the name check compares;
          struck out words (generic words like “hackathon”, numbers, and words of two letters or fewer) are ignored.
        </>
      }
    >
      <div className={`${CARD} p-3 sm:p-4`}>
        <PillGroup
          label="Example pairs"
          options={PAIRS.map((candidate) => ({ key: candidate.key, label: candidate.a.name.split(/[:(]/)[0].trim() }))}
          value={pair.key}
          onChange={(key) => choose(PAIRS.findIndex((candidate) => candidate.key === key), false)}
        />

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <ListingCard listing={pair.a} />
          <ListingCard listing={pair.b} />
        </div>

        {/* Always mounted, so screen readers announce the verdict when it appears inside. */}
        <div aria-live="polite" className="mt-4">
          {!revealed ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-sm text-neutral-700">Your call:</span>
              {[true, false].map((value) => (
                <button
                  key={String(value)}
                  ref={value ? guessRef : undefined}
                  type="button"
                  onClick={() => answer(value)}
                  className="rounded-md border border-neutral-900/15 bg-white px-3 py-1.5 text-sm text-neutral-800 transition-colors hover:border-neutral-900/40"
                >
                  {value ? 'Same event' : 'Two events'}
                </button>
              ))}
            </div>
          ) : (
            <div>
              <p ref={verdictRef} tabIndex={-1} className="text-sm text-neutral-900 outline-offset-4">
                <span className="font-medium">{pair.same ? 'Same event.' : 'Two different events.'}</span>{' '}
                <span className="text-neutral-500">
                  {guess === pair.same ? 'You agreed with the crawler.' : 'The crawler disagrees with you.'}
                </span>
              </p>
              <ul className="mt-3 space-y-2">
                {pair.checks.map((check) => (
                  <li key={check.label} className={`flex gap-2.5 text-sm leading-6 ${check.result === 'skip' ? 'text-neutral-400' : ''}`}>
                    <Mark result={check.result} />
                    <span>
                      <span className={`font-medium ${check.result === 'skip' ? '' : 'text-neutral-900'}`}>{check.label}.</span>{' '}
                      <span className="sr-only">{RESULT_LABEL[check.result]}</span>
                      {check.note}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-neutral-900/10 pt-3 text-sm leading-6 text-neutral-700">{pair.result}</p>
              {pair.note && <p className="mt-1 text-xs leading-5 text-neutral-500">{pair.note}</p>}
              <button
                type="button"
                onClick={() => choose((index + 1) % PAIRS.length, true)}
                className="mt-3 text-sm text-neutral-700 underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-500"
              >
                Next pair
              </button>
            </div>
          )}
        </div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Performance                                                                                 */
/* ------------------------------------------------------------------------------------------ */

type Speed = { label: string; before: number; after: number; unit: 'ms' | 's' }

// haethon docs/perf (PR #27). Page timings are medians from production builds; the vote and import
// rows time the server handler against a test database (docs/perf/4-import-votes-db.md).
const SPEEDS: Speed[] = [
  { label: 'Homepage click until cards show', before: 763, after: 81, unit: 'ms' },
  { label: 'Search for Canada plus a keyword', before: 110.6, after: 1.5, unit: 'ms' },
  { label: 'Cast a vote', before: 344, after: 69, unit: 'ms' },
  { label: 'Approve one import card', before: 1557, after: 175, unit: 'ms' },
  { label: 'Import 20 auto approved events', before: 56.1, after: 0.22, unit: 's' },
]

const format = (value: number, unit: 'ms' | 's') =>
  `${value.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${unit}`

/**
 * Before and after for each measurement, as two bars scaled to that row's own "before". The
 * spread between rows is too wide (1.5 ms to 56 s) for one shared axis to show anything.
 */
export function SpeedupChart() {
  return (
    <Frame
      title="Before and after the speed pass"
      caption={
        <>
          Medians from the speed pass reports in the repo's docs/perf. The vote and import rows time the server
          handler against a test database. Each row is scaled to its own “before”, so bar length shows the share of
          the wait that's left.
        </>
      }
    >
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Swatch color={BEFORE} /> Before
        </span>
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} /> After
        </span>
      </div>
      <ul className="space-y-4">
        {SPEEDS.map((row) => {
          const share = row.after / row.before
          return (
            <li key={row.label}>
              <p className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-neutral-800">{row.label}</span>
                <span className="shrink-0 text-xs font-medium text-neutral-900 tabular-nums">
                  {Math.round(row.before / row.after)}× faster
                </span>
              </p>
              <div className="mt-1.5 space-y-1" aria-hidden>
                <div className="flex items-center gap-2">
                  <span className="block h-2.5 w-[calc(100%-5.5rem)] rounded-r-[3px]" style={{ background: BEFORE }} />
                  <span className="text-xs whitespace-nowrap text-neutral-600 tabular-nums">{format(row.before, row.unit)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className="block h-2.5 rounded-r-[3px]"
                    style={{ width: `max(3px, calc((100% - 5.5rem) * ${share}))`, background: AFTER }}
                  />
                  <span className="text-xs whitespace-nowrap text-neutral-900 tabular-nums">{format(row.after, row.unit)}</span>
                </div>
              </div>
              <span className="sr-only">
                {format(row.before, row.unit)} before, {format(row.after, row.unit)} after.
              </span>
            </li>
          )
        })}
      </ul>
    </Frame>
  )
}

/** Where the 763 ms between the homepage click and visible cards went. */
export function WaitBreakdown() {
  const total = 763
  const ready = 96
  return (
    <Frame
      title="Homepage to catalog, before the fix"
      caption="The cards were already on the page at 96 ms. An entrance animation kept them hidden for most of the rest, on every visit."
    >
      <div className="relative">
        <div className="flex h-9 overflow-hidden rounded-md text-xs" aria-hidden>
          <span className="flex items-center justify-center text-white" style={{ width: `${(ready / total) * 100}%`, background: AFTER }}>
            96
          </span>
          <span
            className="flex flex-1 items-center justify-center text-neutral-800"
            style={{ background: `repeating-linear-gradient(135deg, ${BEFORE}55 0 6px, ${BEFORE}88 6px 12px)` }}
          >
            cards loaded but hidden by a 0.7 s animation
          </span>
        </div>
        <div aria-hidden className="mt-1.5 flex justify-between text-[11px] text-neutral-500 tabular-nums">
          <span>0 ms</span>
          <span>763 ms</span>
        </div>
        <p className="sr-only">Of 763 milliseconds, the cards were loaded at 96 milliseconds; the rest was an entrance animation.</p>
      </div>
    </Frame>
  )
}

/** Two numbers that differ by orders of magnitude, drawn as areas so the small one stays visible. */
export function SizeCompare({
  title,
  caption,
  items,
}: {
  title: string
  caption: ReactNode
  items: { label: string; value: string; area: number; color: string }[]
}) {
  const largest = Math.max(...items.map((item) => item.area))
  return (
    <Frame title={title} caption={caption}>
      <div className="flex flex-wrap items-end gap-6">
        {items.map((item) => {
          // Side length scales with the square root, so the square's area matches the value. The
          // 3px floor only kicks in below about 1/1800 of the largest value.
          const side = Math.max(3, Math.sqrt(item.area / largest) * 128)
          return (
            <div key={item.label} className="flex items-end gap-3">
              <span aria-hidden className="block shrink-0 rounded-[2px]" style={{ width: side, height: side, background: item.color }} />
              <span className="pb-0.5 text-sm leading-5">
                <span className="block font-medium text-neutral-900 tabular-nums">{item.value}</span>
                <span className="block text-neutral-500">{item.label}</span>
              </span>
            </div>
          )
        })}
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* One crawler run                                                                             */
/* ------------------------------------------------------------------------------------------ */

// hackathonCrawler's state branch: runs/2026-12-02_08-03-31/run_report.md and run_history.json.
// "Usual" is the median of the seven runs before it, which is what the health check compares to.
const FEEDS = [
  { name: 'Luma', found: 175, usual: 179 },
  { name: 'Cerebral Valley', found: 152, usual: 146 },
  { name: 'MLH', found: 24, usual: 24 },
  { name: 'Devpost', found: 14, usual: 17 },
  { name: 'Hack Club', found: 11, usual: 11 },
]
const FEED_MAX = 190

/** The December 2 run: what each feed returned, against the line that would have failed the run. */
export function FeedHealth() {
  return (
    <Frame
      title="Listings per feed on the December 2 run"
      caption={
        <>
          From the run report on the crawler's state branch. The tick is each feed's usual count (the median of
          the seven runs before). The thin red track under each bar is the alarm zone: a count that low would have
          failed the run and emailed me. The crawler keeps only in person events, and Devpost looks small because 92
          of its listings were online that morning.
        </>
      }
    >
      <div className="mb-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-600">
        <span className="flex items-center gap-1.5">
          <Swatch color={AFTER} /> Found that morning
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-3 w-0.5 bg-neutral-900" /> Usual
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="inline-block h-1.5 w-3 rounded-full bg-[rgb(176_80_60/0.55)]" /> Alarm zone
        </span>
      </div>
      <ul className="space-y-2.5">
        {FEEDS.map((feed) => (
          <li key={feed.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[8rem_1fr]">
            <span className="truncate text-neutral-800">{feed.name}</span>
            <div className="relative flex items-center gap-2">
              {/* The bar on top, and the alarm zone on its own thin track underneath, on one scale. */}
              <div aria-hidden className="relative flex-1">
                <div className="relative h-2.5">
                  <span
                    className="absolute inset-y-0 left-0 rounded-r-[3px]"
                    style={{ width: `${(feed.found / FEED_MAX) * 100}%`, background: AFTER }}
                  />
                  <span className="absolute -inset-y-1 w-0.5 bg-neutral-900" style={{ left: `${(feed.usual / FEED_MAX) * 100}%` }} />
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-neutral-900/[0.05]">
                  <span
                    className="block h-full rounded-full bg-[rgb(176_80_60/0.55)]"
                    style={{ width: `${(feed.usual / 2 / FEED_MAX) * 100}%` }}
                  />
                </div>
              </div>
              <span className="w-8 text-right text-xs text-neutral-700 tabular-nums">{feed.found}</span>
              <span className="sr-only">
                {feed.found} found, usually {feed.usual}; the alarm would fire under {feed.usual / 2}.
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/** Five feeds' listings narrowing to the handful of events worth sending. */
export function RunFunnel() {
  const stages = [
    { value: '376', label: 'usable listings from five feeds' },
    { value: '307', label: 'events after merging 69 listings that were repeats' },
    { value: '47', label: 'sent to the website: 36 new, 11 changed. The other 260 hadn’t changed.' },
  ]
  return (
    <Frame caption="The same December 2 run, from its report. Most mornings, most of the catalog is unchanged, so most of it is never sent.">
      <ol className="grid gap-2 sm:grid-cols-3">
        {stages.map((stage) => (
          <li key={stage.value} className={`${CARD} px-4 py-3`}>
            <p className="font-serif text-3xl text-neutral-900 tabular-nums">{stage.value}</p>
            <p className="mt-1 text-sm leading-6">{stage.label}</p>
          </li>
        ))}
      </ol>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The quote check                                                                             */
/* ------------------------------------------------------------------------------------------ */

type Answer = { key: string; label: string; page: string; date: string; quote: string; results: Verdict[]; outcome: string }

// The order _checked_deadline() in hackathonCrawler/scraper/enrich.py runs them in.
const QUOTE_CHECKS = [
  'The quote appears on a page the crawler sent (ignoring case, spacing and curly quotes)',
  'The quote itself is about applications closing, not project submissions, volunteers or judges',
  'The date is no later than the start day, no more than a year before it, and not before applications open',
  'The quote holds exactly one date, and it’s the date the model answered',
]

// The fixture page and answers from hackathonCrawler/tests/test_enrich.py. MapleHacks 2027 is the
// tests' made up event; it starts January 16, 2027.
const FIXTURE_PAGE =
  'MapleHacks is back for a weekend of building in Toronto. Applications close January 5 and are reviewed on a rolling basis. Doors open at 9am on January 16. Teams compete for US$5,000 in prizes across three tracks, and lunch is $12 for guests.'
const ANSWERS: Answer[] = [
  {
    key: 'good',
    label: 'A good answer',
    page: FIXTURE_PAGE,
    date: '2027-01-05',
    quote: 'Applications close January 5',
    results: ['pass', 'pass', 'pass', 'pass'],
    outcome: 'Saved, with the quote and its page kept as evidence.',
  },
  {
    key: 'made-up',
    label: 'A made up quote',
    page: FIXTURE_PAGE,
    date: '2027-01-10',
    quote: 'Apply before January 10',
    results: ['fail', 'skip', 'skip', 'skip'],
    outcome: 'Thrown away. The page never says this.',
  },
  {
    key: 'wrong-day',
    label: 'The right quote, the wrong date',
    page: FIXTURE_PAGE,
    date: '2027-01-06',
    quote: 'Applications close January 5',
    results: ['pass', 'pass', 'pass', 'fail'],
    outcome: 'Thrown away. The quote says January 5, not the 6th.',
  },
  {
    key: 'too-late',
    label: 'A date after the event starts',
    page: 'Project submissions and late applications are due January 17 at noon.',
    date: '2027-01-17',
    quote: 'late applications are due January 17',
    results: ['pass', 'pass', 'fail', 'skip'],
    outcome: 'Thrown away. The event starts January 16, so this can’t be the application deadline.',
  },
]

/** The page text with the quote marked, when the quote is really there. */
function Highlighted({ page, quote }: { page: string; quote: string }) {
  const start = page.toLowerCase().indexOf(quote.toLowerCase())
  if (start < 0) return <>{page}</>
  return (
    <>
      {page.slice(0, start)}
      <mark className="rounded bg-[rgb(217_160_102/0.45)] px-0.5 text-neutral-900">{page.slice(start, start + quote.length)}</mark>
      {page.slice(start + quote.length)}
    </>
  )
}

/**
 * The model's answer has to survive four checks before the crawler believes it. The reader
 * picks one of the test suite's answers and sees where it passes or stops.
 */
export function QuoteCheck() {
  const [key, setKey] = useState(ANSWERS[0].key)
  const answer = ANSWERS.find((candidate) => candidate.key === key) ?? ANSWERS[0]
  return (
    <Frame
      wide
      title="How an AI answer gets checked before it's trusted"
      caption="The page and answers are from the crawler's tests (MapleHacks 2027 is a made up event that starts January 16). Checks run in order and stop at the first failure."
    >
      <div className={`${CARD} p-3 sm:p-4`}>
        <PillGroup
          label="Pick an answer"
          options={ANSWERS.map((candidate) => ({ key: candidate.key, label: candidate.label }))}
          value={key}
          onChange={setKey}
        />

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-neutral-900/10 bg-white px-3 py-2.5">
            <p className="text-[11px] font-medium tracking-wide text-neutral-500 uppercase">The event’s page</p>
            <p className="mt-1.5 text-sm leading-6 text-neutral-700">
              <Highlighted page={answer.page} quote={answer.quote} />
            </p>
          </div>
          <div className="rounded-lg border border-neutral-900/10 bg-[rgb(250_247_242)] px-3 py-2.5 font-mono text-xs leading-6 text-neutral-800">
            <p className="font-sans text-[11px] font-medium tracking-wide text-neutral-500 uppercase">The model’s answer</p>
            <p className="mt-1.5">
              deadline: <span className="text-neutral-900">{answer.date}</span>
            </p>
            <p>
              quote: <span className="text-neutral-900">“{answer.quote}”</span>
            </p>
          </div>
        </div>

        <div aria-live="polite">
          <ol className="mt-4 space-y-2">
            {QUOTE_CHECKS.map((check, index) => {
              const result = answer.results[index]
              return (
                <li key={check} className={`flex gap-2.5 text-sm leading-6 ${result === 'skip' ? 'text-neutral-400' : ''}`}>
                  <Mark result={result} />
                  <span>
                    <span className="sr-only">{RESULT_LABEL[result]} </span>
                    {check}
                  </span>
                </li>
              )
            })}
          </ol>
          <p className="mt-3 border-t border-neutral-900/10 pt-3 text-sm leading-6 text-neutral-900">{answer.outcome}</p>
        </div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Cuts                                                                                        */
/* ------------------------------------------------------------------------------------------ */

function StageRow({ stages, cut }: { stages: string[]; cut?: string }) {
  return (
    <ol className="flex flex-wrap items-center gap-1.5">
      {stages.map((stage, index) => (
        <li key={stage} className="flex items-center gap-1.5">
          {index > 0 && <span aria-hidden className="text-neutral-400">→</span>}
          <span
            className={`rounded-md border px-2 py-1 text-sm ${
              stage === cut
                ? 'border-dashed border-neutral-300 text-neutral-400 line-through'
                : 'border-neutral-900/10 bg-white text-neutral-800'
            }`}
          >
            {stage}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** The application tracker's stages before and after PR #7. */
export function PipelineStages() {
  const before = ['Interested', 'Applied', 'Accepted', 'Attending']
  const after = ['Interested', 'Applied', 'Attending']
  return (
    <Frame caption="The tracker on every card, before and after. Attended and Won stayed as end states in both.">
      <div className={`${CARD} space-y-3 p-4`}>
        <div>
          <p className="mb-1.5 text-xs text-neutral-500">Before</p>
          <StageRow stages={before} cut="Accepted" />
        </div>
        <div>
          <p className="mb-1.5 text-xs text-neutral-500">After</p>
          <StageRow stages={after} />
        </div>
      </div>
    </Frame>
  )
}

const CUTS = [
  { what: 'Face Off and its Elo rankings', pr: 5 },
  { what: 'Reminder emails and the weekly digest', pr: 5 },
  { what: 'Every other email the site sent', pr: 5 },
  { what: 'The “Accepted” stage of the tracker', pr: 7 },
  { what: 'Friends', pr: 8 },
  { what: 'The old landing page and about page', pr: 9 },
]

/** The features removed in the first three days back, struck through. */
export function CutList({ prLink }: { prLink: (n: number) => string }) {
  return (
    <Frame caption="Removed between November 21 and 23. #5 alone deleted 9,403 lines, six tables, two enums and two cron jobs.">
      <ul className="grid gap-2 sm:grid-cols-2">
        {CUTS.map((cut) => (
          <li key={cut.what} className={`${CARD} flex items-baseline justify-between gap-3 px-3 py-2`}>
            <span className="text-sm text-neutral-500 line-through decoration-[rgb(176_80_60/0.6)]">{cut.what}</span>
            <a
              href={prLink(cut.pr)}
              target="_blank"
              rel="noreferrer"
              className="shrink-0 text-xs text-neutral-500 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-700"
            >
              #{cut.pr}
            </a>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* The catalog files                                                                           */
/* ------------------------------------------------------------------------------------------ */

// PR #38 and docs/perf/8-catalog-split.md: brotli sizes as Vercel serves them, at 310 listings.
const CATALOG_FILES = [
  { name: 'catalog', kb: 45, size: '45 KB', when: 'right after the page paints', what: 'every listing, without blurbs or votes' },
  { name: 'catalog/votes', kb: 1, size: 'under 1 KB', when: 'right after the catalog', what: 'up and down totals for each event' },
  { name: 'catalog/descriptions', kb: 40, size: '40 KB', when: 'only when a search first needs a blurb', what: 'each event’s blurb' },
  { name: 'catalog/versions', kb: 0.11, size: 'about 110 B', when: 'every minute while the tab is visible', what: 'a fingerprint of the other three' },
]

/** The four static files the catalog ships as, with their sizes drawn to scale. */
export function CatalogFiles() {
  return (
    <Frame
      wide
      title="What a catalog tab downloads"
      caption="Sizes at 310 hackathons, brotli compressed as Vercel serves them. A tab that has seen no change costs about 110 bytes a minute; when a fingerprint moves, it downloads only the file that changed."
    >
      <ul className="grid gap-3 sm:grid-cols-2">
        {CATALOG_FILES.map((file) => (
          <li key={file.name} className={`${CARD} px-4 py-3`}>
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-sm text-neutral-900">/{file.name}</span>
              <span className="shrink-0 text-xs text-neutral-500 tabular-nums">{file.size}</span>
            </p>
            <span aria-hidden className="mt-2 block h-1.5 rounded-full bg-neutral-900/[0.06]">
              <span className="block h-full rounded-full" style={{ width: `max(2px, ${(file.kb / 45) * 100}%)`, background: AFTER }} />
            </span>
            <p className="mt-2 text-sm leading-6">{file.what}</p>
            <p className="text-sm leading-6 text-neutral-500">Fetched {file.when}</p>
          </li>
        ))}
      </ul>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Proof of attendance                                                                         */
/* ------------------------------------------------------------------------------------------ */

const PROOFS = [
  {
    level: 'Strongest',
    name: 'Organizer check in code',
    how: 'The organizer shows a code at the event and attendees type it into their profile. Nine characters, valid from the start until 30 days after the end.',
    stops: 'Guessing: 10 tries per 10 minutes, and a wrong code looks exactly like an event with no code at all.',
  },
  {
    level: 'Strong',
    name: 'Devpost history',
    how: 'You paste a code from the site into your Devpost bio. The site reads your public Devpost page, checks the code, and imports the hackathons listed there.',
    stops: 'Borrowing a teammate’s page: only the bio counts, not names on shared project cards.',
  },
  {
    level: 'Weakest',
    name: 'Self reported',
    how: 'You add an event yourself, and your profile marks it as self reported.',
    stops: 'Padding: no two in person events on one day, at most 5 in person and 12 in total per 30 days, and an admin queue for bursts of backdated claims in your first week.',
  },
]

/** The three ways to show you attended, strongest first. */
export function ProofLadder() {
  return (
    <Frame wide caption="Profiles show whether each event is verified or self reported.">
      <ol className="space-y-2">
        {PROOFS.map((proof, index) => (
          <li key={proof.name} className={`${CARD} grid gap-3 p-4 sm:grid-cols-[9rem_1fr]`}>
            <div>
              <span aria-hidden className="flex gap-1">
                {[0, 1, 2].map((bar) => (
                  <span
                    key={bar}
                    className="h-1.5 w-6 rounded-full"
                    style={{ background: bar < 3 - index ? AFTER : 'rgb(23 23 23 / 0.08)' }}
                  />
                ))}
              </span>
              <p className="mt-2 text-xs tracking-wide text-neutral-500 uppercase">{proof.level}</p>
              <p className="font-serif text-base font-medium text-neutral-900">{proof.name}</p>
            </div>
            <div className="space-y-1.5 text-sm leading-6">
              <p>{proof.how}</p>
              <p className="text-neutral-500">
                <span className="text-neutral-800">Stops: </span>
                {proof.stops}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </Frame>
  )
}

/** The check in code alphabet: 31 characters, with the lookalikes left out. */
export function CodeAlphabet() {
  const kept = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'.split('')
  const dropped = ['0', 'O', '1', 'I', 'L']
  return (
    <Frame caption="Check in codes use 31 characters. The five that are easy to mix up with another character are left out.">
      <div className={`${CARD} p-3`}>
        <p className="sr-only">Used: {kept.join(' ')}. Left out: {dropped.join(' ')}.</p>
        <div aria-hidden className="flex flex-wrap gap-1 font-mono text-sm">
          {kept.map((char) => (
            <span key={char} className="grid size-7 place-items-center rounded bg-white text-neutral-800 shadow-[0_0_0_1px_rgb(23_23_23/0.08)]">
              {char}
            </span>
          ))}
        </div>
        <div aria-hidden className="mt-3 flex items-center gap-1 border-t border-neutral-900/10 pt-3 font-mono text-sm">
          <span className="mr-2 font-sans text-xs text-neutral-500">Left out</span>
          {dropped.map((char) => (
            <span
              key={char}
              className="grid size-7 place-items-center rounded border border-dashed border-[rgb(176_80_60/0.5)] text-[rgb(176_80_60)]"
            >
              {char}
            </span>
          ))}
        </div>
      </div>
    </Frame>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Small page parts                                                                            */
/* ------------------------------------------------------------------------------------------ */

/** A row of headline numbers under the intro. */
export function StatRow({ stats }: { stats: { value: string; label: ReactNode }[] }) {
  return (
    <dl className="my-10 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-neutral-900/10 py-6 sm:grid-cols-4">
      {stats.map((stat) => (
        // The label comes first for screen readers and sits under the number on screen.
        <div key={stat.value} className="flex flex-col-reverse justify-end">
          <dt className="mt-1 text-sm leading-5 text-neutral-500">{stat.label}</dt>
          <dd className="font-serif text-3xl text-neutral-900 tabular-nums">{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Code for readers who want it, folded away for the rest. */
export function ShowCode({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group my-6 rounded-lg border border-neutral-900/10 bg-white/40 px-4 py-2.5 [&_figure]:my-3">
      <summary className="cursor-pointer text-sm text-neutral-600 transition-colors select-none hover:text-neutral-900">
        {label}
      </summary>
      {children}
    </details>
  )
}

/** A one sentence takeaway set apart from the prose around it. */
export function Takeaway({ children }: { children: ReactNode }) {
  return (
    <p className="border-l-2 py-1 pl-4 font-serif text-lg leading-7 text-neutral-800" style={{ borderColor: BEFORE }}>
      {children}
    </p>
  )
}

/**
 * The landing page demo. Unlike Writeup's Clip, it always shows native controls, so a looping
 * clip can be paused; it autoplays only when the reader hasn't asked for reduced motion.
 */
export function DemoClip({
  src,
  poster,
  width,
  height,
  label,
  caption,
}: {
  src: string
  poster: string
  width: number
  height: number
  label: string
  caption: ReactNode
}) {
  const [autoPlay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <figure className="my-8 lg:-mx-24">
      <video
        src={src}
        poster={poster}
        width={width}
        height={height}
        aria-label={label}
        autoPlay={autoPlay}
        controls
        muted
        loop
        playsInline
        preload="metadata"
        className="h-auto w-full rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_24px_-12px_rgb(0_0_0/0.25)]"
      />
      <figcaption className={CAPTION}>{caption}</figcaption>
    </figure>
  )
}

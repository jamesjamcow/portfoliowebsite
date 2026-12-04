import { useState, type ReactNode } from 'react'
import { PillGroup } from './HnaCharts'

/**
 * Diagrams for the HNA write-up. The architecture map is inline SVG on a fixed canvas that
 * phones scroll sideways; its controls and step list sit outside the scroll area, so they wrap
 * normally. The flow diagrams further down are plain HTML, so they stack on a phone instead.
 */

const INK = 'rgb(38 38 38)'
const MUTED = 'rgb(115 115 115)'
const LINE = 'rgb(120 92 66 / 0.6)'
const HOT = 'rgb(154 79 28)'
const BOX = 'rgb(255 255 255 / 0.9)'
const BOX_STROKE = 'rgb(120 92 66 / 0.35)'
const LANE = 'rgb(196 162 122 / 0.12)'
const ACCENT = 'rgb(196 162 122 / 0.32)'
const CAPTION = 'mt-3 text-sm leading-6 text-neutral-500'
// Dimmed parts fade rather than jump, except for readers who asked for less motion.
const FADE = 'motion-safe:transition-opacity motion-safe:duration-300'

/* ------------------------------------------------------------------------------------------ */
/* Architecture explorer                                                                       */
/* ------------------------------------------------------------------------------------------ */

type NodeId = 'browser' | 'crawler' | 'discord' | 'cdn' | 'routes' | 'worker' | 'neon' | 'uploads' | 'discordApi'
type EdgeId =
  | 'browse'
  | 'browserWrites'
  | 'crawlerImport'
  | 'discordClicks'
  | 'invalidate'
  | 'rebuild'
  | 'sql'
  | 'covers'
  | 'enqueue'
  | 'rest'

type NodeSpec = { x: number; y: number; w: number; h?: number; title: string; lines: string[]; accent?: boolean }

const NODES: Record<NodeId, NodeSpec> = {
  browser: { x: 24, y: 48, w: 158, title: 'Your browser', lines: ['the catalog tab'] },
  crawler: { x: 24, y: 178, w: 158, title: 'Crawler', lines: ['GitHub Actions, daily'] },
  discord: { x: 24, y: 308, w: 158, title: 'Discord', lines: ['buttons, /add-hackathon'] },
  cdn: { x: 250, y: 48, w: 258, title: 'CDN', lines: ['prebuilt pages + 4 catalog files'], accent: true },
  routes: { x: 250, y: 172, w: 258, h: 70, title: 'Route handlers', lines: ['51 small server functions', 'slow work runs after the reply'] },
  worker: { x: 250, y: 308, w: 258, title: 'Channel job worker', lines: ['woken by Vercel Queue and cron'] },
  neon: { x: 576, y: 48, w: 160, title: 'Neon Postgres', lines: ['the database'] },
  uploads: { x: 576, y: 178, w: 160, title: 'UploadThing', lines: ['covers + thumbnails'] },
  discordApi: { x: 576, y: 308, w: 160, title: 'Discord API', lines: ['channels, messages'] },
}

type EdgeSpec = { points: [number, number][]; label?: string; at?: [number, number]; anchor?: 'start' | 'middle'; dashed?: boolean }

const EDGES: Record<EdgeId, EdgeSpec> = {
  browse: { points: [[182, 77], [250, 77]], label: 'read', at: [216, 69] },
  browserWrites: { points: [[182, 96], [216, 96], [216, 190], [250, 190]], label: 'vote, track', at: [222, 145], anchor: 'start' },
  crawlerImport: { points: [[182, 207], [250, 207]], label: 'import', at: [216, 199] },
  discordClicks: { points: [[182, 337], [216, 337], [216, 226], [250, 226]], label: 'signed', at: [222, 290], anchor: 'start' },
  invalidate: { points: [[379, 172], [379, 106]], label: 'mark stale', at: [386, 144], anchor: 'start', dashed: true },
  rebuild: { points: [[508, 77], [576, 77]], label: '10 min', at: [542, 69], dashed: true },
  sql: { points: [[508, 190], [542, 190], [542, 96], [576, 96]], label: 'SQL', at: [548, 145], anchor: 'start' },
  covers: { points: [[508, 220], [576, 220]] },
  enqueue: { points: [[379, 242], [379, 308]], label: 'queue a job', at: [386, 280], anchor: 'start' },
  rest: { points: [[508, 337], [576, 337]], label: 'REST', at: [542, 329] },
}

type Journey = { key: string; label: string; nodes: NodeId[]; edges: EdgeId[]; steps: ReactNode[] }

// Paths traced from haethon: app/api/hackathons/catalog/*, app/api/hackathons/[id]/vote,
// app/api/cron/import-hackathons and app/api/discord/interactions.
const JOURNEYS: Journey[] = [
  {
    key: 'browse',
    label: 'Browse and search',
    nodes: ['browser', 'cdn'],
    edges: ['browse'],
    steps: [
      'Your browser asks for /hackathons and gets a page the CDN built ahead of time and keeps in its cache between refreshes, the way a café hands you a printed menu instead of cooking one to order.',
      'Right after the page paints, the tab downloads the catalog itself as a few static files, also from the CDN.',
      'Every search, filter and sort after that runs inside your tab. On this normal path no server function runs, so there is nothing to bill and the database can stay asleep. (If the catalog file fails to download, searches fall back to the server.)',
    ],
  },
  {
    key: 'vote',
    label: 'Cast a vote',
    nodes: ['browser', 'routes', 'neon', 'cdn'],
    edges: ['browserWrites', 'sql', 'rebuild'],
    steps: [
      'The card updates the moment you click, and the vote saves in the background.',
      'A route handler reads who you are from your session token alone, with no database lookup, then saves the vote in a single database round trip. A trigger updates that event’s totals in a small side table.',
      'Signed out visitors see the new total once the CDN refreshes its copy of the votes file, which it does at most every ten minutes.',
    ],
  },
  {
    key: 'import',
    label: 'Daily import',
    nodes: ['crawler', 'routes', 'neon', 'uploads', 'worker', 'discordApi', 'cdn'],
    edges: ['crawlerImport', 'sql', 'covers', 'enqueue', 'rest', 'invalidate'],
    steps: [
      'Each morning the crawler posts new and changed events, 25 per request, with a shared secret in the header.',
      'The route saves them and replies straight away. Slow work, like checking cover images and making thumbnails, runs after the reply.',
      'Events in Canada or the US that I’ve marked HNA approved, or that inherit approval from last year’s edition, get a Discord channel job, which the worker carries out through Discord’s API.',
      'The cached catalog files are marked stale, so the next request starts rebuilding them with the new events.',
    ],
  },
  {
    key: 'discord',
    label: 'Approve from Discord',
    nodes: ['discord', 'routes', 'neon', 'worker', 'discordApi', 'cdn'],
    edges: ['discordClicks', 'sql', 'enqueue', 'rest', 'invalidate'],
    steps: [
      'A moderator presses Approve on a review card. Discord forwards the click as a request signed with Ed25519, and the route checks the signature before trusting it.',
      'It runs the same review code as the website’s admin page, so the event is published once and both places agree.',
      'If the event is in Canada or the US and has no HNA decision yet, a follow up card asks whether it’s HNA approved. A yes queues the event’s channel, and the worker creates it through Discord’s API. An edition that inherits approval from last year skips that card and can reuse its old channel.',
    ],
  },
]

function Node({ id, spec, dim }: { id: NodeId; spec: NodeSpec; dim: boolean }) {
  const { x, y, w, h = 58, title, lines, accent } = spec
  const top = y + h / 2 - (lines.length * 15) / 2 - 2
  return (
    <g data-node={id} className={FADE} opacity={dim ? 0.28 : 1}>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={accent ? ACCENT : BOX} stroke={BOX_STROKE} />
      <text x={x + w / 2} y={top + 4} textAnchor="middle" fontSize={13} fontWeight={500} fill={INK}>
        {title}
      </text>
      {lines.map((line, index) => (
        <text key={line} x={x + w / 2} y={top + 21 + index * 15} textAnchor="middle" fontSize={11.5} fill={MUTED}>
          {line}
        </text>
      ))}
    </g>
  )
}

function Edge({ spec, state }: { spec: EdgeSpec; state: 'hot' | 'dim' | 'normal' }) {
  const d = spec.points.map(([px, py], index) => `${index ? 'L' : 'M'}${px} ${py}`).join(' ')
  const hot = state === 'hot'
  return (
    <g className={FADE} opacity={state === 'dim' ? 0.18 : 1}>
      <path
        d={d}
        fill="none"
        stroke={hot ? HOT : LINE}
        strokeWidth={hot ? 2.2 : 1.4}
        strokeDasharray={spec.dashed ? '4 4' : undefined}
        markerEnd={hot ? 'url(#hna-arrow-hot)' : 'url(#hna-arrow)'}
      />
      {spec.label && spec.at && (
        <text x={spec.at[0]} y={spec.at[1]} textAnchor={spec.anchor ?? 'middle'} fontSize={11} fill={hot ? HOT : MUTED}>
          {spec.label}
        </text>
      )}
    </g>
  )
}

function Lane({ x, w, label }: { x: number; w: number; label: string }) {
  return (
    <g>
      <rect x={x} y={8} width={w} height={378} rx={12} fill={LANE} />
      <text x={x + 12} y={28} fontSize={11} fontWeight={500} letterSpacing="0.06em" fill={MUTED}>
        {label.toUpperCase()}
      </text>
    </g>
  )
}

function Marker({ id, color }: { id: string; color: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={color} />
    </marker>
  )
}

/**
 * The whole system on one map. Picking a journey lights up the parts it touches and lists its
 * steps in plain language underneath; "Everything" shows the map unlit.
 */
export function ArchitectureExplorer() {
  const [key, setKey] = useState<string>('browse')
  const journey = JOURNEYS.find((candidate) => candidate.key === key)
  const nodeDim = (id: NodeId) => (journey ? !journey.nodes.includes(id) : false)
  const edgeState = (id: EdgeId) => (!journey ? 'normal' : journey.edges.includes(id) ? 'hot' : 'dim')

  return (
    <figure className="my-8 lg:-mx-12">
      <div className="rounded-xl border border-neutral-900/10 bg-white/50">
        <PillGroup
          label="Pick a journey"
          className="border-b border-neutral-900/10 p-3"
          options={[...JOURNEYS, { key: 'all', label: 'Everything' }].map(({ key: option, label }) => ({ key: option, label }))}
          value={key}
          onChange={setKey}
        />
        <p className="px-4 pt-3 text-xs text-neutral-500 md:hidden">Scroll the map sideways to see all three columns.</p>

        {/* Focusable so keyboard users can scroll it on narrow screens. */}
        <div role="region" tabIndex={0} aria-label="Architecture map, scrolls sideways" className="overflow-x-auto p-4 outline-offset-[-2px]">
          <svg
            viewBox="0 0 760 394"
            width="100%"
            role="img"
            aria-label="Architecture map. Clients on the left (your browser, the crawler, Discord), Vercel in the middle (a CDN, route handlers and a channel job worker), and services on the right (Neon Postgres, UploadThing, the Discord API)."
            style={{ minWidth: 560, fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}
          >
            <defs>
              <Marker id="hna-arrow" color={LINE} />
              <Marker id="hna-arrow-hot" color={HOT} />
            </defs>
            <Lane x={8} w={190} label="Clients" />
            <Lane x={228} w={302} label="Vercel" />
            <Lane x={560} w={192} label="Services" />
            {(Object.keys(EDGES) as EdgeId[]).map((id) => (
              <Edge key={id} spec={EDGES[id]} state={edgeState(id)} />
            ))}
            {(Object.keys(NODES) as NodeId[]).map((id) => (
              <Node key={id} id={id} spec={NODES[id]} dim={nodeDim(id)} />
            ))}
          </svg>
        </div>

        <div aria-live="polite" className="border-t border-neutral-900/10 px-4 py-4">
          {journey ? (
            <ol className="space-y-2.5">
              {journey.steps.map((step, index) => (
                <li key={index} className="flex gap-3 text-sm leading-6">
                  <span
                    aria-hidden
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-medium text-white"
                    style={{ background: HOT }}
                  >
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm leading-6">
              Solid arrows are requests. Dashed ones are the CDN refreshing its copy: at most every ten minutes, and
              sooner when an edit marks it stale.
            </p>
          )}
        </div>
      </div>
      <figcaption className={CAPTION}>
        Pick a journey to light up the parts it touches.
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* HTML flow diagrams                                                                          */
/* ------------------------------------------------------------------------------------------ */

const STEP = 'rounded-lg border border-neutral-900/10 bg-white/80 px-3 py-2.5'

/** A downward arrow between stacked steps, or a rightward one where the steps sit in a row. */
function Down({ label }: { label?: string }) {
  return (
    <div aria-hidden className="flex items-center gap-2 py-1 pl-4 text-xs text-neutral-500">
      <span className="text-neutral-400">↓</span>
      {label}
    </div>
  )
}

const CRAWL_STEPS = [
  { title: 'Fetch', body: 'Read every upcoming event from Luma, MLH, Hack Club, Devpost and Cerebral Valley.' },
  { title: 'Normalize', body: 'Rewrite each listing into the website’s one import format: name, dates, place, links.' },
  { title: 'Merge repeats', body: 'Find listings of the same event on different sites and keep one record.' },
  { title: 'Fill gaps', body: 'Read the event’s own website for a deadline and prize total, with a quote as proof.' },
  { title: 'Keep only changes', body: 'Compare against a ledger of what the site already accepted, and drop the rest.' },
]

const OUTCOMES = [
  { title: 'Published', body: 'From a feed I trust, and not a likely repeat of an event already listed.', accent: true },
  { title: 'Merged', body: 'A near certain repeat of an event already listed. Its details are folded into that event.' },
  { title: 'Waits for a person', body: 'A weaker possible repeat, or from a feed I don’t trust on its own.' },
  { title: 'Fix queue', body: 'Sent in separate requests of their own: listings with fixable gaps, such as unclear dates, for me to repair.' },
]

/** The daily run, top to bottom, then the four ways a listing can land on the website. */
export function IngestionFlow() {
  return (
    <figure className="my-8">
      <div className="rounded-xl border border-neutral-900/10 bg-white/50 p-3 sm:p-4">
        <p className="text-[11px] font-medium tracking-[0.06em] text-neutral-500 uppercase">
          hackathonCrawler · once a day on GitHub Actions
        </p>
        <ol className="mt-3">
          {CRAWL_STEPS.map((step, index) => (
            <li key={step.title}>
              {index > 0 && <Down />}
              <div className={`${STEP} flex gap-3`}>
                <span className="w-5 shrink-0 font-mono text-xs leading-6 text-neutral-400">{index + 1}</span>
                <p className="text-sm leading-6">
                  <span className="font-medium text-neutral-900">{step.title}.</span> {step.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <Down label="POST to hna.dev, 25 events per request, with a secret" />
        <p className="mt-1 text-[11px] font-medium tracking-[0.06em] text-neutral-500 uppercase">Haethon · the import route</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {OUTCOMES.map((outcome) => (
            <li
              key={outcome.title}
              className={`rounded-lg border border-neutral-900/10 px-3 py-2.5 ${
                outcome.accent ? 'bg-[rgb(196_162_122/0.25)]' : 'bg-white/80'
              }`}
            >
              <p className="text-sm font-medium text-neutral-900">{outcome.title}</p>
              <p className="mt-1 text-sm leading-6">{outcome.body}</p>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className={CAPTION}>
        A GitHub Actions runner starts from a clean slate every day, so the crawler keeps its memory (what the site
        accepted, AI spend, past run counts) on a separate branch of its own repo.
      </figcaption>
    </figure>
  )
}

/** Why dropping the Face Off ratings table first would have broken every new hackathon. */
export function TriggerTrap() {
  const steps = [
    { text: 'A new hackathon is inserted', tone: 'normal' },
    { text: 'A hidden trigger inserts its Face Off rating row', tone: 'normal' },
    { text: 'The ratings table is gone, so that insert fails', tone: 'bad' },
    { text: 'The whole hackathon insert fails with it', tone: 'bad' },
  ] as const
  return (
    <figure className="my-8">
      <ol className="grid gap-2 sm:grid-cols-4">
        {steps.map((step, index) => (
          <li
            key={step.text}
            className={`relative rounded-lg border px-3 py-2.5 text-sm leading-6 ${
              step.tone === 'bad'
                ? 'border-[rgb(176_80_60/0.35)] bg-[rgb(176_80_60/0.07)] text-neutral-900'
                : 'border-neutral-900/10 bg-white/80'
            }`}
          >
            <span className="block font-mono text-xs text-neutral-400">{index + 1}</span>
            {step.text}
          </li>
        ))}
      </ol>
      <figcaption className={CAPTION}>
        What would have happened if the cut had dropped the table alone. Postgres tracks which tables a trigger is
        attached to, but not which tables the trigger's function writes to, so nothing would have warned me.
      </figcaption>
    </figure>
  )
}

/** Discord's ten minute wait against a function that's stopped after sixty seconds, to scale. */
export function RateLimitTimeline() {
  const total = 600
  const at = (seconds: number) => `${(seconds / total) * 100}%`
  return (
    <figure className="my-8">
      <div className="rounded-xl border border-neutral-900/10 bg-white/50 p-4">
        <p className="text-sm font-medium text-neutral-900">A third rename inside ten minutes</p>
        <div aria-hidden className="relative mt-8 mb-7 text-[11px] text-neutral-700 tabular-nums">
          <div className="h-3 rounded-full" style={{ background: 'rgb(217 160 102 / 0.35)' }} />
          <div className="absolute top-0 left-0 h-3 rounded-l-full" style={{ width: at(60), background: HOT }} />
          {/* Ticks: 5 s labelled above, 60 s below, 10 min above at the far right. */}
          <span className="absolute top-0 h-3 w-px bg-white" style={{ left: at(5) }} />
          <span className="absolute -top-5 font-medium" style={{ left: at(5) }}>
            5 s
          </span>
          <span className="absolute top-0 h-3 w-px bg-neutral-900" style={{ left: at(60) }} />
          <span className="absolute top-4 -translate-x-1/2 font-medium" style={{ left: at(60) }}>
            60 s
          </span>
          <span className="absolute -top-5 right-0 font-medium">10 min</span>
        </div>
        <dl className="grid gap-1.5 text-sm leading-6 sm:grid-cols-3 sm:gap-4">
          <div>
            <dt className="font-medium text-neutral-900">10 min</dt>
            <dd>how long Discord can ask the caller to wait</dd>
          </div>
          <div>
            <dt className="font-medium text-neutral-900">60 s</dt>
            <dd>all the time a function gets before it’s stopped</dd>
          </div>
          <div>
            <dt className="font-medium text-neutral-900">5 s</dt>
            <dd>the longest wait the code accepts now</dd>
          </div>
        </dl>
      </div>
      <figcaption className={CAPTION}>
        To scale. The dark stretch is the whole life of a function; Discord's library would have slept through all of
        it and nine minutes more.
      </figcaption>
    </figure>
  )
}

/**
 * A Discord channel's life: opened for an upcoming event, archived when it ends, then either
 * reused for the next edition or deleted. Rules from haethon lib/discord (channel-rules.ts,
 * channel-retention.ts) and lib/hackathons/hna-approval.ts.
 */
export function ChannelLifecycle() {
  return (
    <figure className="my-8 lg:-mx-12">
      <div className="grid gap-2 rounded-xl border border-neutral-900/10 bg-white/50 p-3 sm:p-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
        <div className="rounded-lg border border-neutral-900/10 bg-[rgb(196_162_122/0.25)] px-3 py-2.5">
          <p className="text-[11px] font-medium tracking-wide text-neutral-500 uppercase">Upcoming</p>
          <p className="mt-1.5 text-sm leading-6">In the Canada or US category, sorted by start date, with a pinned intro.</p>
        </div>
        <p aria-hidden className="text-center text-xs text-neutral-500 md:w-14">
          <span className="block text-base text-neutral-400 md:hidden">↓</span>
          <span className="hidden text-base text-neutral-400 md:block">→</span>
          event ends
        </p>
        <div className={STEP}>
          <p className="text-[11px] font-medium tracking-wide text-neutral-500 uppercase">Archived</p>
          <p className="mt-1 font-mono text-[11px] whitespace-nowrap text-neutral-900">past-hackathons-h2-2026</p>
          <p className="mt-1.5 text-sm leading-6">Moved by the next daily sync into the archive for that half of the year.</p>
        </div>
        <p aria-hidden className="text-center text-xs text-neutral-500 md:w-14">
          <span className="block text-base text-neutral-400 md:hidden">↓</span>
          <span className="hidden text-base text-neutral-400 md:block">→</span>
          then
        </p>
        <div className="grid gap-2">
          <div className={STEP}>
            <p className="text-sm font-medium text-neutral-900">Next edition imported</p>
            <p className="mt-1 text-sm leading-6">
              The same channel moves back to Upcoming, is renamed, and gets a fresh pinned intro.
            </p>
          </div>
          <div className={`${STEP} border-dashed`}>
            <p className="text-sm font-medium text-neutral-900">Not recurring, not approved</p>
            <p className="mt-1 text-sm leading-6">Deleted 30 days after the event ends. Approved channels are kept.</p>
          </div>
        </div>
      </div>
      <figcaption className={CAPTION}>
        Every move is a REST call from a serverless function. There's no bot process running anywhere.
      </figcaption>
    </figure>
  )
}

const LANES = [
  {
    name: 'Search',
    finding: 'A search took about 110 ms, though its SQL ran in under a millisecond. Most of the wait was two or three back and forth trips to the database.',
  },
  {
    name: 'Navigation',
    finding: 'The cards were on the page at 96 ms. A 0.7 second entrance animation hid them on every visit.',
  },
  {
    name: 'Sitewide efficiency',
    finding: 'Checking who you are hit the database. The app’s user id could come from the session token instead.',
  },
  {
    name: 'Imports and the database',
    finding: 'Casting a vote took 5 back and forth trips to the database, and approving one import card took 17.',
  },
]

/** The four agents of PR #27, each on its own branch with its own report. */
export function ParallelAgents() {
  return (
    <figure className="my-8 lg:-mx-12">
      <div className="rounded-xl border border-neutral-900/10 bg-white/50 p-3 sm:p-4">
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {LANES.map((lane, index) => (
            <li key={lane.name} className={STEP}>
              <p className="font-mono text-[11px] text-neutral-400">agent {index + 1}</p>
              <p className="text-sm font-medium text-neutral-900">{lane.name}</p>
              <p className="mt-1.5 text-sm leading-6">{lane.finding}</p>
            </li>
          ))}
        </ol>
        <p aria-hidden className="py-2 text-center text-neutral-400">↓</p>
        <p className={`${STEP} text-center text-sm`}>
          I merged all four branches and measured everything again on a production build.
        </p>
      </div>
      <figcaption className={CAPTION}>
        How the speed pass was split, and what each agent found. Each one had to back its change with before and after
        numbers.
      </figcaption>
    </figure>
  )
}

/** Hand made channel names reduced to the key the sync matches on (channelMatchKey in haethon). */
export function NameMatch() {
  const names = ['hackthenorth', 'hack-the-north-🍁', 'sep-12-hack-the-north']
  return (
    <figure className="my-8">
      <div className="grid items-center gap-3 rounded-xl border border-neutral-900/10 bg-white/50 p-3 sm:grid-cols-[1fr_auto_auto_auto_1fr] sm:p-4">
        <ul className="space-y-1.5">
          {names.map((name) => (
            <li key={name} className={`${STEP} py-1.5 font-mono text-xs text-neutral-800`}>
              #{name}
            </li>
          ))}
        </ul>
        <span aria-hidden className="text-center text-neutral-400">
          <span className="sm:hidden">↓</span>
          <span className="hidden sm:inline">→</span>
        </span>
        <p className="rounded-lg bg-[rgb(196_162_122/0.3)] px-3 py-2 text-center font-mono text-sm text-neutral-900">hackthenorth</p>
        <span aria-hidden className="text-center text-neutral-400">
          <span className="sm:hidden">↑</span>
          <span className="hidden sm:inline">←</span>
        </span>
        <p className={`${STEP} text-sm text-neutral-800`}>Hack the North 2026</p>
      </div>
      <figcaption className={CAPTION}>
        Before comparing, the sync strips a leading date, the year and an edition number, then every dash, emoji and
        accent. These three channel names (examples from the sync's tests) and the event all reduce to the same key.
      </figcaption>
    </figure>
  )
}

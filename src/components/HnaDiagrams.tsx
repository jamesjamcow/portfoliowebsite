import type { ReactNode } from 'react'

/**
 * Inline SVG diagrams for the HNA write-up. Each is drawn on a fixed canvas and wrapped in
 * Writeup's <Diagram>, which scrolls it sideways on phones instead of shrinking the labels.
 */

const INK = 'rgb(38 38 38)'
const MUTED = 'rgb(115 115 115)'
const LINE = 'rgb(120 92 66 / 0.55)'
const BOX = 'rgb(255 255 255 / 0.85)'
const BOX_STROKE = 'rgb(120 92 66 / 0.35)'
const LANE = 'rgb(196 162 122 / 0.12)'
const ACCENT = 'rgb(196 162 122 / 0.32)'

function Defs() {
  return (
    <defs>
      <marker id="hna-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" fill={LINE} />
      </marker>
    </defs>
  )
}

function Node({
  x,
  y,
  w,
  h = 58,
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

/** An arrow along a polyline (two or more points), with an optional label near a point. */
function Arrow({
  points,
  label,
  at,
  dashed = false,
  anchor = 'middle',
}: {
  points: [number, number][]
  label?: string
  at?: [number, number]
  dashed?: boolean
  anchor?: 'start' | 'middle' | 'end'
}) {
  const d = points.map(([px, py], index) => `${index ? 'L' : 'M'}${px} ${py}`).join(' ')
  return (
    <g>
      <path d={d} fill="none" stroke={LINE} strokeWidth={1.4} strokeDasharray={dashed ? '4 4' : undefined} markerEnd="url(#hna-arrow)" />
      {label && at && (
        <text x={at[0]} y={at[1]} textAnchor={anchor} fontSize={11} fill={MUTED}>
          {label}
        </text>
      )}
    </g>
  )
}

function Lane({ x, y, w, h, label }: { x: number; y: number; w: number; h: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={LANE} />
      <text x={x + 12} y={y + 20} fontSize={11} fontWeight={500} letterSpacing="0.06em" fill={MUTED}>
        {label.toUpperCase()}
      </text>
    </g>
  )
}

function Canvas({ width, height, children }: { width: number; height: number; children: ReactNode }) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
      style={{ minWidth: width * 0.82, fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif' }}
      aria-hidden
    >
      <Defs />
      {children}
    </svg>
  )
}

/** Who talks to what: the static, CDN-served catalog path versus the function-backed paths. */
export function ArchitectureDiagram() {
  return (
    <Canvas width={760} height={430}>
      <Lane x={8} y={8} w={190} h={414} label="Clients" />
      <Lane x={228} y={8} w={302} h={414} label="Vercel" />
      <Lane x={560} y={8} w={192} h={414} label="Services" />

      <Node x={24} y={52} w={158} title="Browser" lines={['static shell', 'searches in memory']} />
      <Node x={24} y={196} w={158} title="Scraper" lines={['GitHub Actions, daily']} />
      <Node x={24} y={340} w={158} title="Discord members" lines={['review buttons', '/add-hackathon']} />

      <Node x={250} y={52} w={258} accent title="CDN" lines={['static pages + 4 catalog files', 'no function runs']} />
      <Node x={250} y={190} w={258} h={70} title="Route handlers" lines={['48 routes behind Clerk’s proxy', 'slow work runs after()']} />
      <Node x={250} y={340} w={258} title="Cron + Queue worker" lines={['Discord sync, cleanup, channel jobs']} />

      <Node x={576} y={52} w={160} title="Neon Postgres" lines={['33 tables', 'PostGIS · pg_trgm']} />
      <Node x={576} y={196} w={160} title="UploadThing" lines={['covers + WebP thumbs']} />
      <Node x={576} y={340} w={160} title="Discord API" lines={['channels, review cards']} />

      <Arrow points={[[182, 72], [250, 72]]} label="browse, search" at={[216, 64]} />
      <Arrow points={[[182, 98], [216, 98], [216, 205], [250, 205]]} label="votes, tracking" at={[222, 150]} anchor="start" />
      <Arrow points={[[182, 225], [250, 225]]} label="import" at={[216, 217]} />
      <Arrow points={[[182, 362], [216, 362], [216, 245], [250, 245]]} label="signed" at={[222, 300]} anchor="start" />

      <Arrow points={[[379, 190], [379, 110]]} dashed label="revalidateTag" at={[386, 154]} anchor="start" />
      <Arrow points={[[379, 260], [379, 340]]} label="enqueue" at={[386, 304]} anchor="start" />

      <Arrow points={[[508, 81], [576, 81]]} dashed label="≤ 10 min" at={[542, 73]} />
      <Arrow points={[[508, 205], [542, 205], [542, 100], [576, 100]]} label="SQL" at={[548, 154]} anchor="start" />
      <Arrow points={[[508, 238], [576, 238]]} />
      <Arrow points={[[508, 369], [576, 369]]} label="REST" at={[542, 361]} />
    </Canvas>
  )
}

const SOURCES = ['Luma', 'MLH', 'Hack Club', 'Devpost', 'Cerebral Valley']

/** From five public feeds to a published event (or a person's queue). */
export function IngestionDiagram() {
  return (
    <Canvas width={760} height={384}>
      <Lane x={8} y={8} w={744} h={176} label="hackathonCrawler · Python, daily" />
      <Lane x={8} y={204} w={744} h={172} label="Haethon · Next.js" />

      {SOURCES.map((source, index) => (
        <g key={source}>
          <rect x={24} y={38 + index * 28} width={118} height={22} rx={11} fill={BOX} stroke={BOX_STROKE} />
          <text x={83} y={53 + index * 28} textAnchor="middle" fontSize={11.5} fill={INK}>
            {source}
          </text>
          <Arrow points={[[142, 49 + index * 28], [170, 105]]} />
        </g>
      ))}

      <Node x={172} y={76} w={122} title="Normalize" lines={['one import schema']} />
      <Node x={318} y={76} w={132} title="Dedupe" lines={['union-find, 1-day', 'cross-feed window']} />
      <Node x={474} y={76} w={132} title="Enrich" lines={['AI, quotes checked', '$5 / month budget']} />
      <Node x={630} y={76} w={108} title="Ledger" lines={['new or changed', 'events only']} />
      <Arrow points={[[294, 105], [318, 105]]} />
      <Arrow points={[[450, 105], [474, 105]]} />
      <Arrow points={[[606, 105], [630, 105]]} />

      <Arrow points={[[684, 134], [684, 194], [130, 194], [130, 262], [172, 262]]} label="POST, 25 events at a time, bearer secret" at={[400, 188]} />

      <Node x={172} y={232} w={180} h={62} title="Import route" lines={['match by feed id', 'apply only what changed']} />

      <Node x={480} y={226} w={258} h={40} accent title="Published + Discord channel" />
      <Node x={480} y={276} w={258} h={40} title="Review card · website or Discord" />
      <Node x={480} y={326} w={258} h={40} title="Fix queue · /admin/broken" />
      <Arrow points={[[352, 246], [480, 246]]} label="trusted feed" at={[416, 238]} />
      <Arrow points={[[352, 264], [386, 264], [386, 296], [480, 296]]} label="likely duplicate" at={[433, 288]} />
      <Arrow points={[[352, 282], [370, 282], [370, 346], [480, 346]]} label="unusable data" at={[425, 338]} />
    </Canvas>
  )
}

const CATALOG_FILES = [
  { name: 'catalog', size: '45 KB', when: 'right after the page paints', what: 'every listing, minus blurbs and votes' },
  { name: 'catalog/votes', size: '< 1 KB', when: 'right after the catalog', what: 'up and down totals by id, live' },
  { name: 'catalog/descriptions', size: '40 KB', when: 'when a search first needs a blurb', what: 'blurbs by id' },
  { name: 'catalog/versions', size: '110 B', when: 'every minute the tab is open', what: 'a fingerprint of the other three' },
]

/** The four static files the catalog ships as. Plain HTML: it wraps on phones. */
export function CatalogFiles() {
  return (
    <figure className="my-6">
      <ul className="grid gap-3 sm:grid-cols-2">
        {CATALOG_FILES.map((file) => (
          <li key={file.name} className="rounded-lg border border-neutral-900/10 bg-white/50 px-4 py-3">
            <p className="flex items-baseline justify-between gap-3">
              <span className="font-mono text-sm text-neutral-900">/{file.name}</span>
              <span className="text-xs text-neutral-500 tabular-nums">{file.size}</span>
            </p>
            <p className="mt-1 text-sm leading-6">{file.what}</p>
            <p className="text-sm leading-6 text-neutral-500">Fetched {file.when}</p>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-sm leading-6 text-neutral-500">
        Sizes at 310 hackathons, brotli-compressed as Vercel serves them. A tab that has seen no change
        costs 110 bytes a minute; when a fingerprint moves, it re-downloads only that file.
      </figcaption>
    </figure>
  )
}

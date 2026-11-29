import type { ReactNode } from 'react'

/**
 * Inline SVG diagrams for the Tibby write-up, drawn in the same style as HnaDiagrams. Each sits
 * on a fixed canvas inside Writeup's <Diagram>, which scrolls it sideways on phones instead of
 * shrinking the labels.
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
  h = 60,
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

/** An arrow along a polyline. `both` puts a head on each end, for two-way traffic. */
function Arrow({
  points,
  label,
  at,
  dashed = false,
  both = false,
  anchor = 'middle',
}: {
  points: [number, number][]
  label?: string
  at?: [number, number]
  dashed?: boolean
  both?: boolean
  anchor?: 'start' | 'middle' | 'end'
}) {
  const d = points.map(([px, py], index) => `${index ? 'L' : 'M'}${px} ${py}`).join(' ')
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={LINE}
        strokeWidth={1.4}
        strokeDasharray={dashed ? '4 4' : undefined}
        markerEnd="url(#tibby-arrow)"
        markerStart={both ? 'url(#tibby-arrow)' : undefined}
      />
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
      <defs>
        <marker
          id="tibby-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L10 5 L0 10 z" fill={LINE} />
        </marker>
      </defs>
      {children}
    </svg>
  )
}

/** The four parts on the phone, the hub they share, and the cloud models behind them. */
export function ArchitectureDiagram() {
  return (
    <Canvas width={760} height={604}>
      <Lane x={8} y={8} w={744} h={104} label="Cloud" />
      <Node x={40} y={38} w={210} title="OpenAI Responses" lines={['gpt-6-luna: router, executor', 'gpt-6.1-terra: escalation']} />
      <Node x={275} y={38} w={210} title="OpenAI Realtime" lines={['speech in, spoken lines out']} />
      <Node x={510} y={38} w={210} title="GPT-Live + Twilio" lines={['outbound phone calls']} />

      <Lane x={8} y={132} w={744} h={362} label="Android phone" />
      <Node x={40} y={164} w={210} title="Mind" lines={['routes, plans, drives the phone']} />
      <Node x={275} y={164} w={210} title="Mouth" lines={['the voice in your earbuds']} />
      <Node x={510} y={164} w={210} title="Caller" lines={['phones people, says it’s an AI']} />

      <Lane x={24} y={258} w={712} h={220} label="Hands · Kotlin" />
      <Node
        x={40}
        y={290}
        w={680}
        h={54}
        accent
        title="Hub · ws://127.0.0.1:8765"
        lines={['delivers each JSON frame by its “to” field, and copies every frame to watchers']}
      />
      <Node x={40} y={392} w={210} h={66} title="Accessibility service" lines={['reads the screen', 'taps, types, swipes']} />
      <Node x={275} y={392} w={210} h={66} title="Cursor overlay" lines={['glides to each target', 'before it’s touched']} />
      <Node x={510} y={392} w={210} h={66} title="Notification listener" lines={['passes on what arrives']} />

      <Lane x={8} y={514} w={744} h={82} label="Laptop, optional" />
      <Node x={275} y={530} w={210} h={52} title="Stage dashboard" lines={['watches the hub, read-only']} />

      {/* Cloud to phone. */}
      <Arrow points={[[145, 98], [145, 164]]} both label="HTTPS" at={[152, 136]} anchor="start" />
      <Arrow points={[[380, 98], [380, 164]]} both label="audio, WebRTC" at={[387, 136]} anchor="start" />
      <Arrow points={[[615, 98], [615, 164]]} both label="SIP call" at={[622, 136]} anchor="start" />

      {/* Every part is a WebSocket client of the hub. */}
      <Arrow points={[[145, 224], [145, 290]]} both label="WebSocket" at={[152, 250]} anchor="start" />
      <Arrow points={[[380, 224], [380, 290]]} both />
      <Arrow points={[[615, 224], [615, 290]]} both />

      <Arrow points={[[145, 344], [145, 392]]} both label="screen, act" at={[152, 372]} anchor="start" />
      <Arrow points={[[380, 344], [380, 392]]} label="cursor" at={[387, 372]} anchor="start" />
      <Arrow points={[[615, 392], [615, 344]]} label="notification" at={[622, 372]} anchor="start" />

      <Arrow
        points={[[720, 317], [742, 317], [742, 556], [485, 556]]}
        dashed
        label="watch, over adb forward"
        at={[734, 540]}
        anchor="end"
      />
    </Canvas>
  )
}

/** The Mind's ladder: each rung runs only when the one before it can't do the job. */
export function LadderDiagram() {
  const rungs = [
    { title: 'Shortcut', lines: ['an Android intent:', 'mailto, alarm, route'], cost: '0 model calls' },
    { title: 'Recipe', lines: ['a past success,', 'replayed and checked'], cost: '0 model calls' },
    { title: 'Executor', lines: ['gpt-6-luna plans up to', '4 checked actions'], cost: '1 small-model call' },
    { title: 'Escalation', lines: ['gpt-6.1-terra gets', 'a screenshot'], cost: '1 large-model call' },
  ]
  const gaps = ['no match', 'none saved', '2 misses']
  const width = 140
  const step = 202
  return (
    <Canvas width={760} height={226}>
      {rungs.map((rung, index) => {
        const x = 10 + index * step
        return (
          <g key={rung.title}>
            <Node x={x} y={24} w={width} h={84} accent={index < 2} title={rung.title} lines={rung.lines} />
            <text x={x + width / 2} y={132} textAnchor="middle" fontSize={11.5} fill={INK}>
              {rung.cost}
            </text>
          </g>
        )
      })}
      {gaps.map((label, index) => {
        const x = 10 + index * step + width
        return (
          <Arrow key={label} points={[[x + 2, 66], [x + step - width - 2, 66]]} label={label} at={[x + (step - width) / 2, 56]} />
        )
      })}
      <Node
        x={10}
        y={156}
        w={746}
        h={52}
        title="Every sub-goal ends with a check in code"
        lines={['the app in front, a label on screen, a field’s value: “done” needs evidence']}
      />
    </Canvas>
  )
}

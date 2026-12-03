import { useState } from 'react'
import { BROWN, FEATURES, PANEL, PHASES, TAN } from './DaedalusData'

/**
 * Small interactive figures for the Daedalus write-up. Each one models a real rule from the
 * Hack-Canada/daedalus repo (the file is named above each), runs entirely in the browser, and
 * reads correctly with no interaction at all, so the default state already makes the point.
 * Nothing here animates beyond colour and width transitions, which reduced motion turns off.
 */

const BUTTON =
  'rounded-md border px-2.5 py-1.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 motion-reduce:transition-none'
const BUTTON_IDLE = 'border-neutral-900/15 bg-white text-neutral-700 hover:border-neutral-900/30 hover:text-neutral-900'
const BUTTON_ON = 'border-neutral-900 bg-neutral-900 text-white'

/* Phase explorer ----------------------------------------------------------------------------- */

/** Pick a phase on the season's timeline and see which features it turns on (config/phases.ts). */
export function PhaseExplorer() {
  const [index, setIndex] = useState(3)
  const phase = PHASES[index]
  return (
    <div className={PANEL}>
      <div role="group" aria-label="Choose a phase" className="grid grid-cols-5 gap-1">
        {PHASES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={`${BUTTON} flex flex-col items-center px-1 py-2 leading-tight ${i === index ? BUTTON_ON : BUTTON_IDLE}`}
          >
            <span className="text-[12px] font-medium sm:text-[13px]">{p.short}</span>
            <span className={`mt-0.5 hidden text-[11px] tabular-nums sm:block ${i === index ? 'text-white/75' : 'text-neutral-500'}`}>
              {p.when}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-neutral-600" aria-live="polite">
        <span className="font-medium text-neutral-900">{phase.name}</span>{' '}
        <span className="tabular-nums">{phase.when}</span>{' '}
        <code className="font-mono text-[12px] text-neutral-500">{phase.id}</code>
      </p>
      <ul className="mt-2 divide-y divide-neutral-900/[0.07]">
        {FEATURES.map((feature) => {
          const on = feature.on[index]
          const before = index > 0 ? feature.on[index - 1] : on
          const flipped = on !== before
          return (
            <li key={feature.label} className="flex items-center justify-between gap-3 py-1.5 text-sm">
              <span className={on ? 'text-neutral-900' : 'text-neutral-500'}>
                {feature.label}
                {flipped && (
                  <span className="ml-2 inline-block rounded-full px-1.5 py-px text-[10px] whitespace-nowrap font-medium tracking-wide uppercase" style={{ background: 'rgb(196 162 122 / 0.3)', color: 'rgb(100 70 40)' }}>
                    {on ? 'now on' : 'now off'}
                  </span>
                )}
                {feature.changed && index === 3 && (
                  <span className="block text-xs text-neutral-500">turned on mid event, {feature.changed}</span>
                )}
              </span>
              {/* A static state label, not a control: a dot plus the word. */}
              <span className={`flex w-10 shrink-0 items-center justify-end gap-1.5 text-xs ${on ? 'text-neutral-900' : 'text-neutral-500'}`}>
                <span
                  aria-hidden
                  className="inline-block size-2.5 rounded-full"
                  style={on ? { background: BROWN } : { boxShadow: 'inset 0 0 0 1.5px rgb(0 0 0 / 0.35)' }}
                />
                {on ? 'on' : 'off'}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/* Who decides the phase ---------------------------------------------------------------------- */

const SOURCES = [
  { key: 'cookie', name: 'Preview cookie (2027)', where: 'a developer’s laptop only; ignored on the live site', phase: 'during event' },
  { key: 'env', name: 'Deploy setting', where: 'a setting on the Vercel deploy', phase: 'pre event' },
  { key: 'db', name: 'Database override (2027)', where: 'the phase column of the eventConfig row', phase: 'post event' },
] as const

/**
 * The order resolvePhase() checks things in (config/phases.ts, since the 2027 rebuild). Switch
 * overrides on and off: the highest valid one that's set wins, and the calendar dates only count
 * when nothing else is set. In 2026 only the deploy setting could override the dates.
 */
export function PhaseLadder() {
  const [set, setSet] = useState<Record<string, boolean>>({ cookie: false, env: false, db: true })
  const winner = SOURCES.findIndex((source) => set[source.key])
  const decided = winner === -1 ? SOURCES.length : winner
  return (
    <div className={PANEL}>
      <ol className="space-y-1.5">
        {[...SOURCES, { key: 'dates', name: 'Calendar dates', where: 'the four dates; always set', phase: 'whatever today’s date says' }].map(
          (source, i) => {
            const isSet = source.key === 'dates' || set[source.key]
            const wins = i === decided
            const ignored = isSet && i > decided
            return (
              <li
                key={source.key}
                className="flex items-center gap-3 rounded-lg border px-3 py-2 transition-colors motion-reduce:transition-none"
                style={{
                  borderColor: wins ? BROWN : 'rgb(0 0 0 / 0.08)',
                  background: wins ? 'rgb(196 162 122 / 0.2)' : 'rgb(255 255 255 / 0.7)',
                }}
              >
                <span className="w-4 text-xs text-neutral-500 tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-medium ${ignored || !isSet ? 'text-neutral-500' : 'text-neutral-900'}`}>
                    {source.name}
                    {isSet && <span className="font-normal text-neutral-500">: {source.phase}</span>}
                  </span>
                  <span className="block text-xs leading-5 text-neutral-500">{source.where}</span>
                </span>
                <span className="w-12 shrink-0 text-right text-[10px] font-medium tracking-wide uppercase sm:w-14 sm:text-[11px]" style={{ color: wins ? 'rgb(100 70 40)' : 'rgb(115 115 115)' }}>
                  {wins ? 'wins' : ignored ? 'ignored' : isSet ? '' : 'not set'}
                </span>
                {source.key === 'dates' ? (
                  <span className="w-9" />
                ) : (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={set[source.key]}
                    aria-label={`${source.name} set`}
                    onClick={() => setSet((s) => ({ ...s, [source.key]: !s[source.key] }))}
                    className="relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 motion-reduce:transition-none"
                    style={{ background: set[source.key] ? BROWN : 'rgb(0 0 0 / 0.15)' }}
                  >
                    <span
                      className="absolute top-0.5 size-4 rounded-full bg-white shadow transition-[left] motion-reduce:transition-none"
                      style={{ left: set[source.key] ? 18 : 2 }}
                    />
                  </button>
                )}
              </li>
            )
          },
        )}
      </ol>
      <p className="mt-3 text-sm text-neutral-600" aria-live="polite">
        The portal is in <span className="font-medium text-neutral-900">{decided === SOURCES.length ? 'the phase the dates give' : SOURCES[decided].phase}</span>.
      </p>
    </div>
  )
}

/* Two volunteers, one last spot -------------------------------------------------------------- */

type Beat = { a?: string; b?: string; wait?: 'a' | 'b' }

const RACE: Record<'none' | 'lock', { beats: Beat[]; result: string; good: boolean }> = {
  none: {
    beats: [
      { a: 'Counts finishers: 4 of 5. Room left.', b: 'Counts finishers: 4 of 5. Room left.' },
      { a: 'Saves Ada as a finisher. +5', b: 'Saves Ben as a finisher. +5' },
    ],
    result: 'Six people finished a challenge that only pays five. Both counts were right when they were taken, and both were stale a moment later.',
    good: false,
  },
  lock: {
    beats: [
      { a: 'Locks the challenge’s row. Counts 4 of 5.', b: 'Asks for the same row and waits.', wait: 'b' },
      { a: 'Saves Ada. +5. Done, lock released.', wait: 'b' },
      { b: 'Gets the row. Counts 5 of 5.' },
      { b: '“Maximum submissions reached for this challenge”' },
    ],
    result: 'Exactly five. The second volunteer waited a moment and then saw the real count.',
    good: true,
  },
}

/**
 * Two volunteers scan two hackers for the last spot on a challenge at the same instant. The
 * route (app/api/challenges/submit/route.ts) locks the challenge's row with SELECT ... FOR UPDATE
 * before counting; the "without" view shows what that lock prevents.
 */
export function LockRace() {
  const [mode, setMode] = useState<'none' | 'lock'>('lock')
  const { beats, result, good } = RACE[mode]
  return (
    <div className={PANEL}>
      <div role="group" aria-label="Choose a version" className="flex gap-1.5">
        {(
          [
            ['none', 'Without a lock'],
            ['lock', 'With the lock'],
          ] as const
        ).map(([key, label]) => (
          <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className={`${BUTTON} ${mode === key ? BUTTON_ON : BUTTON_IDLE}`}>
            {label}
          </button>
        ))}
      </div>

      <div>
        <div className="mt-4 grid grid-cols-[1.5rem_1fr_1fr] gap-x-2 gap-y-1.5 text-[13px] leading-5">
          <span />
          <span className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">Volunteer A</span>
          <span className="text-[11px] font-medium tracking-wider text-neutral-500 uppercase">Volunteer B</span>
          {beats.map((beat, i) => (
            <div key={`${mode}${i}`} className="contents">
              <span className="pt-2 text-xs text-neutral-500 tabular-nums">{i + 1}</span>
              {(['a', 'b'] as const).map((who) => {
                const text = beat[who]
                const waiting = beat.wait === who && !text
                return (
                  <span
                    key={who}
                    className={`rounded-md px-2.5 py-2 ${text ? 'border border-neutral-900/10 bg-white text-neutral-800' : waiting ? 'border border-dashed border-neutral-900/25 text-neutral-500' : ''}`}
                  >
                    {text ?? (waiting ? 'waiting…' : '')}
                  </span>
                )
              })}
            </div>
          ))}
        </div>

        <p
          aria-live="polite"
          className="mt-4 rounded-md px-3 py-2 text-sm leading-6"
          style={{ background: good ? 'rgb(196 162 122 / 0.2)' : 'rgb(0 0 0 / 0.05)', color: good ? 'rgb(64 48 32)' : 'rgb(64 64 64)' }}
        >
          {result}
        </p>
      </div>
    </div>
  )
}

/* Points sandbox ----------------------------------------------------------------------------- */

const CAP = 250
const PER_CHALLENGE = 5
const VISITS_PER_POINT = 4
const PRIZE = 50 // An example price for the sandbox, not a real shop item.
const START = [{ id: 0, what: 'Starting balance (made up)', points: 243 }]

type Row = { id: number; what: string; points: number }

/**
 * A made up hacker's balance, run through the same rules as the real routes: challenges pay 5
 * and stop at a balance of 250 (challenges/submit), every 4th new profile visit pays 1 with no
 * cap (profile/visit), the shop needs enough points (shop/redeem), and an organizer adjustment
 * skips the cap (points/adjust). Every change is a ledger row; the balance is their sum.
 */
export function PointsSandbox() {
  const [rows, setRows] = useState<Row[]>(START)
  const [visits, setVisits] = useState(0)
  const [message, setMessage] = useState('Try finishing a few challenges, then buy a prize.')
  const balance = rows.reduce((sum, row) => sum + row.points, 0)

  const add = (what: string, points: number, note: string) => {
    setRows((r) => [...r, { id: r.length ? r[r.length - 1].id + 1 : 0, what, points }])
    setMessage(note)
  }

  const challenge = () => {
    if (balance >= CAP) return setMessage(`Refused: “User has reached the maximum points limit of ${CAP}”. No row written.`)
    const award = Math.min(PER_CHALLENGE, CAP - balance)
    add('Challenge scanned', award, award < PER_CHALLENGE ? `Only ${award} paid: that’s all the room left under ${CAP}.` : `+${award}.`)
  }
  const visit = () => {
    const next = visits + 1
    setVisits(next)
    if (next % VISITS_PER_POINT === 0) add(`Profile visit #${next}`, 1, `Every ${VISITS_PER_POINT}th different profile pays 1. This path never checks the cap.`)
    else setMessage(`New profile recorded. ${VISITS_PER_POINT - (next % VISITS_PER_POINT)} more for a point.`)
  }
  const prize = () => {
    if (balance < PRIZE) return setMessage(`Refused: you have ${balance} points but need ${PRIZE}. No row written.`)
    add(
      'Prize redeemed',
      -PRIZE,
      balance - PRIZE < CAP
        ? `Spending lowers the balance to ${balance - PRIZE}, under ${CAP}, so challenges can pay again.`
        : `Still at ${balance - PRIZE}, not under ${CAP}, so challenges stay closed.`,
    )
  }
  const organizer = () => add('Organizer adjustment', 20, 'Organizer adjustments skip the cap.')
  const reset = () => {
    setRows(START)
    setVisits(0)
    setMessage('Back to the made up starting balance of 243.')
  }

  const scale = Math.max(300, balance + 20)
  const shown = rows.slice(-5).reverse()

  return (
    <div className={PANEL}>
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-neutral-500">Balance</span>
        <span className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">{balance}</span>
      </div>
      <div className="relative mt-2 h-3 rounded-full bg-neutral-900/[0.06]">
        <span
          className="absolute inset-y-0 left-0 rounded-full transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${(balance / scale) * 100}%`, background: balance >= CAP ? BROWN : TAN }}
        />
        <span className="absolute -inset-y-1.5 border-l-2 border-neutral-900" style={{ left: `${(CAP / scale) * 100}%` }} />
      </div>
      <div className="relative mt-1 h-4 text-[11px] text-neutral-500">
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(CAP / scale) * 100}%` }}>
          challenge cap {CAP}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        <button type="button" onClick={challenge} className={`${BUTTON} ${BUTTON_IDLE}`}>
          Finish another challenge
        </button>
        <button type="button" onClick={visit} className={`${BUTTON} ${BUTTON_IDLE}`}>
          Visit a new profile
        </button>
        <button type="button" onClick={prize} className={`${BUTTON} ${BUTTON_IDLE}`}>
          Buy a {PRIZE} pt prize
        </button>
        <button type="button" onClick={organizer} className={`${BUTTON} ${BUTTON_IDLE}`}>
          Organizer +20
        </button>
      </div>
      <p className="mt-3 min-h-10 text-sm leading-5 text-neutral-700" aria-live="polite">
        {message}
      </p>

      <div className="mt-3 border-t border-neutral-900/10 pt-3">
        <div className="flex items-baseline justify-between text-[11px] font-medium tracking-wider text-neutral-500 uppercase">
          <span>Ledger, newest first</span>
          <button type="button" onClick={reset} className="normal-case tracking-normal text-neutral-500 underline decoration-neutral-300 underline-offset-4 hover:text-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900">
            reset
          </button>
        </div>
        <ul className="mt-1.5 text-sm tabular-nums">
          {shown.map((row) => (
            <li key={row.id} className="flex justify-between border-b border-neutral-900/[0.06] py-1">
              <span className="text-neutral-700">{row.what}</span>
              <span className={row.points < 0 ? 'text-neutral-500' : 'text-neutral-900'}>
                {row.points > 0 ? '+' : '−'}
                {Math.abs(row.points)}
              </span>
            </li>
          ))}
          {rows.length > shown.length && (
            <li className="py-1 text-xs text-neutral-500">and {rows.length - shown.length} earlier {rows.length - shown.length === 1 ? 'row' : 'rows'}</li>
          )}
          <li className="flex justify-between pt-1.5 font-medium text-neutral-900">
            <span>Sum of every row</span>
            <span>{balance}</span>
          </li>
        </ul>
      </div>
    </div>
  )
}

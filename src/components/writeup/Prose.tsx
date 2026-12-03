import { useId, type ReactNode } from 'react'

/**
 * Building blocks for the Parallel Computer Use write-up (the only page that imports this file).
 * They sit inside App's 46rem text column and share the landing page's body type (16px, 28px
 * leading, neutral-600). Figures may run a little wider on large screens with `wide`.
 */

/** A numbered section heading. The number sits above the title as a small label. */
export function H2({ id, n, children }: { id: string; n?: number; children: ReactNode }) {
  return (
    <h2 id={id} className="mt-20 scroll-mt-8 font-serif text-2xl font-medium text-neutral-900">
      {n !== undefined && (
        <span className="mb-1 block font-sans text-xs font-normal tracking-[0.14em] text-[rgb(150_110_70)] tabular-nums">
          {String(n).padStart(2, '0')}
        </span>
      )}
      {children}
    </h2>
  )
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 font-medium text-neutral-900">{children}</h3>
}

/** Paragraph spacing for a run of prose: every direct child after the first gets a top gap. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="mt-5 space-y-5 text-base leading-7">{children}</div>
}

/** The opening paragraph, one step larger than body text. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-10 font-serif text-xl leading-8 text-neutral-800">{children}</p>
}

/** Inline code. */
export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-neutral-900/[0.06] px-1 py-0.5 font-mono text-[0.85em] text-neutral-800">
      {children}
    </code>
  )
}

export function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-medium text-neutral-900">{children}</strong>
}

/** A short aside: an analogy or a plain language summary, set off with a rule on the left. */
export function Callout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <aside className="mt-6 border-l-2 border-[rgb(196_162_122)] py-1 pl-4 text-[15px] leading-7">
      <span className="mb-0.5 block text-xs tracking-wide text-[rgb(150_110_70)] uppercase">{label}</span>
      <div className="text-neutral-700">{children}</div>
    </aside>
  )
}

function Pre({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-neutral-900/10 bg-white/60 p-4 font-mono text-[13px] leading-6 text-neutral-800">
      <code>{children.replace(/^\n/, '').replace(/\s+$/, '')}</code>
    </pre>
  )
}

/** A code sample. `label` names the file or language in a small caption above it. */
export function CodeBlock({ label, children }: { label?: string; children: string }) {
  return (
    <figure className="mt-6">
      {label && <figcaption className="mb-1.5 font-mono text-xs text-neutral-500">{label}</figcaption>}
      <Pre>{children}</Pre>
    </figure>
  )
}

/**
 * Code the main text doesn't need: closed by default so the page reads without it, one click
 * away for anyone who wants the real source.
 */
export function ShowCode({ summary, file, children }: { summary: string; file: string; children: string }) {
  return (
    <details className="group mt-6 rounded-lg border border-neutral-900/10 bg-white/40 open:bg-white/60">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-sm text-neutral-700 select-none hover:text-neutral-900 [&::-webkit-details-marker]:hidden">
        <span
          aria-hidden
          className="inline-block text-neutral-400 transition-transform group-open:rotate-90 motion-reduce:transition-none"
        >
          ▸
        </span>
        {summary}
        <span className="ml-auto hidden font-mono text-xs text-neutral-400 sm:inline">{file}</span>
      </summary>
      <div className="px-3 pb-3">
        <Pre>{children}</Pre>
      </div>
    </details>
  )
}

/** A figure with a caption under it. `wide` lets it grow past the column on large screens. */
export function Figure({ caption, wide = false, children }: { caption: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <figure className={`mt-8 ${wide ? 'lg:-mx-12' : ''}`}>
      {children}
      <figcaption className={`mt-3 text-sm leading-6 text-neutral-500 ${wide ? 'lg:px-12' : ''}`}>{caption}</figcaption>
    </figure>
  )
}

/** The card most figures sit on. */
export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-neutral-900/10 bg-white/55 p-4 sm:p-5 ${className}`}>{children}</div>
}

/**
 * Pick one option. Native radio inputs (visually hidden) carry the semantics, so the group is one
 * tab stop and the arrow keys move the selection; the labels carry the look. `pills` is a row of
 * rounded chips, `segmented` a single tray with the chosen option raised.
 */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  variant = 'pills',
}: {
  label: string
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (value: T) => void
  variant?: 'pills' | 'segmented'
}) {
  const name = useId()
  const segmented = variant === 'segmented'
  return (
    <fieldset className={segmented ? 'flex gap-1 rounded-lg bg-neutral-900/[0.05] p-1' : 'flex flex-wrap gap-1.5'}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => {
        const on = o.value === value
        return (
          <label key={String(o.value)} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              checked={on}
              onChange={() => onChange(o.value)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span
              className={`block text-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[rgb(150_110_70)] motion-reduce:transition-none ${
                segmented
                  ? `min-w-9 rounded-md px-3 py-1 text-center tabular-nums ${
                      on ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
                    }`
                  : `rounded-full border px-3 py-1 ${
                      on
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-900/15 text-neutral-700 hover:border-neutral-900/40'
                    }`
              }`}
            >
              {o.label}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

/** A simple data table. Numeric columns (by index) are right-aligned with tabular figures. */
export function Table({
  head,
  rows,
  numeric = [],
  caption,
}: {
  head: ReactNode[]
  rows: ReactNode[][]
  numeric?: number[]
  caption?: ReactNode
}) {
  const align = (i: number) => (numeric.includes(i) ? 'text-right tabular-nums' : 'text-left')
  return (
    <figure className="mt-6">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm leading-6">
          <thead>
            <tr className="border-b border-neutral-900/15 text-neutral-900">
              {head.map((cell, i) => (
                <th key={i} scope="col" className={`py-2 pr-4 font-medium last:pr-0 ${align(i)}`}>
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r} className="border-b border-neutral-900/[0.07]">
                {row.map((cell, i) => (
                  <td key={i} className={`py-2 pr-4 align-top last:pr-0 ${align(i)}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

/** The metadata block under a write-up's title: label on the left, value on the right. */
export function Meta({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="mt-8 grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-2.5 text-sm leading-6">
      {items.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="text-neutral-500">{label}</dt>
          <dd className="text-neutral-800">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** A row of headline numbers. Two columns on phones, four on wider screens. */
export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-900/10 bg-neutral-900/10 sm:grid-cols-4">
      {items.map(({ value, label }) => (
        <div key={label} className="flex flex-col-reverse justify-end bg-[rgb(253_251_248)] px-4 py-3">
          <dt className="text-xs leading-5 text-neutral-500">{label}</dt>
          <dd className="font-serif text-2xl text-neutral-900 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

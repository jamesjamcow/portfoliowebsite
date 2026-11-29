import type { ReactNode } from 'react'

/**
 * Building blocks for long-form project write-ups. They sit inside App's 46rem text column
 * and share the landing page's body type (16px, 28px leading, neutral-600).
 */

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mt-16 scroll-mt-8 font-serif text-xl font-medium text-neutral-900">
      {children}
    </h2>
  )
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-9 font-medium text-neutral-900">{children}</h3>
}

/** Paragraph spacing for a run of prose: every direct child after the first gets a top gap. */
export function Prose({ children }: { children: ReactNode }) {
  return <div className="mt-5 space-y-5 text-base leading-7">{children}</div>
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

/** A code sample. `label` names the file or language in a small caption above it. */
export function CodeBlock({ label, children }: { label?: string; children: string }) {
  return (
    <figure className="mt-6">
      {label && <figcaption className="mb-1.5 font-mono text-xs text-neutral-500">{label}</figcaption>}
      <pre className="overflow-x-auto rounded-lg border border-neutral-900/10 bg-white/60 p-4 font-mono text-[13px] leading-6 text-neutral-800">
        <code>{children.replace(/^\n/, '').replace(/\s+$/, '')}</code>
      </pre>
    </figure>
  )
}

/** A figure with a caption under it. */
export function Figure({ caption, children }: { caption: ReactNode; children: ReactNode }) {
  return (
    <figure className="mt-8">
      {children}
      <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>
    </figure>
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

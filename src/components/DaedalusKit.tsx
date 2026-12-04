import type { ReactNode } from 'react'
import { prHref, TAN } from './DaedalusData'
import type { Picture } from './Writeup'

/**
 * Small layout pieces used only by the Daedalus write-up. The shared Writeup primitives cover
 * single screenshots and code; these add what this page needs on top (a two-up gallery, a stat
 * row, a collapsible code block, PR links) without touching the shared file.
 */

/** A small "#57" style link to a pull request. */
export function Pr({ n }: { n: number }) {
  return (
    <a
      href={prHref(n)}
      aria-label={`Pull request ${n}`}
      target="_blank"
      rel="noreferrer"
      className="text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700"
    >
      #{n}
    </a>
  )
}

/** A figure caption in the site's style. */
export function Caption({ children }: { children: ReactNode }) {
  return <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{children}</figcaption>
}

/** A figure wrapper for this page's own charts and diagrams. */
export function Fig({ caption, wide = false, children }: { caption?: ReactNode; wide?: boolean; children: ReactNode }) {
  return (
    <figure className={`my-8 ${wide ? 'lg:-mx-12' : ''}`}>
      {children}
      {caption && <Caption>{caption}</Caption>}
    </figure>
  )
}

const srcSet = ([small, large]: [string, string], width: number) =>
  `${small} ${Math.round(width / 2)}w, ${large} ${width}w`

/** One screenshot as a <picture>, sized for a column of `sizes`. */
function Shot({ image, alt, sizes }: { image: Picture; alt: string; sizes: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(image.avif, image.width)} sizes={sizes} />
      <img
        src={image.webp[1]}
        srcSet={srcSet(image.webp, image.width)}
        sizes={sizes}
        alt={alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_24px_-12px_rgb(0_0_0/0.25)]"
      />
    </picture>
  )
}

/**
 * Two screenshots side by side on wide screens (stacked on phones), each with its own short
 * label, and one caption under both.
 */
export function ShotPair({
  items,
  caption,
}: {
  items: [{ image: Picture; alt: string; label: string }, { image: Picture; alt: string; label: string }]
  caption?: ReactNode
}) {
  return (
    <figure className="my-8 lg:-mx-24">
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
        {items.map(({ image, alt, label }) => (
          <div key={label}>
            <Shot image={image} alt={alt} sizes="(min-width: 64rem) 29rem, (min-width: 40rem) 50vw, 100vw" />
            <p className="mt-2 text-xs font-medium tracking-wide text-neutral-500 uppercase">{label}</p>
          </div>
        ))}
      </div>
      {caption && <Caption>{caption}</Caption>}
    </figure>
  )
}

/** A row of headline numbers. */
export function Stats({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="my-10 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-neutral-900/10 bg-neutral-900/10 sm:grid-cols-4">
      {items.map(({ value, label }) => (
        // The term comes first in the DOM for screen readers; flex-col-reverse shows the number on top.
        <div key={label} className="flex flex-col-reverse justify-end bg-[rgb(253_251_248)] px-4 py-4">
          <dt className="mt-1 text-xs leading-5 text-neutral-500">{label}</dt>
          <dd className="font-serif text-2xl font-medium text-neutral-900 tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Code tucked behind a toggle, so the diagram above it carries the explanation. */
export function MoreCode({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="group my-6 rounded-lg border border-neutral-900/10 bg-white/40">
      <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 text-sm text-neutral-600 transition-colors select-none hover:text-neutral-900">
        <span
          aria-hidden
          className="inline-block text-neutral-500 transition-transform group-open:rotate-90 motion-reduce:transition-none"
        >
          ›
        </span>
        {summary}
      </summary>
      <div className="px-4 pb-1 [&>figure]:mt-0">{children}</div>
    </details>
  )
}

/** A short plain words aside: an analogy or the one line takeaway of a section. */
export function Aside({ label = 'In plain terms', children }: { label?: string; children: ReactNode }) {
  return (
    <aside className="my-6 border-l-2 py-1 pl-4" style={{ borderColor: TAN }}>
      <p className="text-xs font-medium tracking-wide text-neutral-500 uppercase">{label}</p>
      <div className="mt-1 text-neutral-700">{children}</div>
    </aside>
  )
}

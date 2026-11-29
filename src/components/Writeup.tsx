import { useEffect, useState, type ReactNode } from 'react'

/**
 * Building blocks for long project write-ups (HnaPage so far). Everything sits in the site's
 * 46rem text column; figures and code may run a little wider on large screens.
 */

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/.test(href)
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
      className="text-neutral-700 underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
    >
      {children}
    </a>
  )
}

/** Inline code: identifiers, file names, numbers that read better in monospace. */
export function C({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-neutral-900/[0.06] px-1 py-px font-mono text-[0.86em] text-neutral-800">
      {children}
    </code>
  )
}

export type TocEntry = { id: string; label: string }

/** A top-level section with a serif heading that the table of contents links to. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-16 scroll-mt-8">
      <h2 id={`${id}-title`} className="font-serif text-xl font-medium text-neutral-900">
        {title}
      </h2>
      <div className="mt-4 space-y-5 text-base leading-7">{children}</div>
    </section>
  )
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="pt-3 text-base font-medium text-neutral-900">{children}</h3>
}

/** One image at two widths (the large one is about 2000px), in AVIF and WebP. */
export type Picture = {
  avif: [small: string, large: string]
  webp: [small: string, large: string]
  // Intrinsic size of the large file, so the browser reserves the figure's height before it loads.
  width: number
  height: number
}

const srcSet = ([small, large]: [string, string], width: number) =>
  `${small} ${Math.round(width / 2)}w, ${large} ${width}w`

/**
 * A screenshot with a caption. `wide` lets it grow past the column on large screens; `narrow`
 * centres a tall image at a readable width instead of letting it run several screens long.
 */
export function Figure({
  image,
  alt,
  caption,
  wide = false,
  narrow = false,
}: {
  image: Picture
  alt: string
  caption?: ReactNode
  wide?: boolean
  narrow?: boolean
}) {
  const sizes = wide ? '(min-width: 64rem) 58rem, 100vw' : narrow ? '26rem' : '(min-width: 48rem) 46rem, 100vw'
  return (
    <figure className={`my-8 ${wide ? 'lg:-mx-24' : ''} ${narrow ? 'mx-auto max-w-[26rem]' : ''}`}>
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
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

/** A looping, muted screen recording. Reduced motion shows the poster frame instead of playing. */
export function Clip({
  src,
  poster,
  width,
  height,
  label,
  caption,
  wide = false,
}: {
  src: string
  poster?: string
  width: number
  height: number
  label: string
  caption?: ReactNode
  wide?: boolean
}) {
  const [autoPlay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <figure className={`my-8 ${wide ? 'lg:-mx-24' : ''}`}>
      <video
        src={src}
        poster={poster}
        width={width}
        height={height}
        aria-label={label}
        autoPlay={autoPlay}
        controls={!autoPlay}
        muted
        loop
        playsInline
        preload="metadata"
        className="h-auto w-full rounded-lg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_24px_-12px_rgb(0_0_0/0.25)]"
      />
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

/** A code excerpt from a repo, with its path above. No highlighting: the comments carry the story. */
export function Code({ file, lang, children }: { file: string; lang?: string; children: string }) {
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-neutral-900/10 bg-[rgb(250_247_242)]">
      <figcaption className="flex items-baseline justify-between gap-4 border-b border-neutral-900/10 px-4 py-2 font-mono text-xs text-neutral-500">
        <span className="truncate">{file}</span>
        {lang && <span className="shrink-0 uppercase tracking-wide">{lang}</span>}
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-[1.6] text-neutral-800">
        <code>{children.replace(/^\n|\n\s*$/g, '')}</code>
      </pre>
    </figure>
  )
}

/** Before/after measurements, one row per metric. */
export function Measurements({
  rows,
  caption,
}: {
  rows: { label: string; before: string; after: string }[]
  caption?: ReactNode
}) {
  return (
    <figure className="my-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm leading-6">
          <thead className="text-neutral-500">
            <tr className="border-b border-neutral-900/15">
              <th scope="col" className="py-2 pr-4 font-normal">
                Measured
              </th>
              <th scope="col" className="py-2 pr-4 text-right font-normal">
                Before
              </th>
              <th scope="col" className="py-2 text-right font-normal">
                After
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-neutral-900/10">
                <th scope="row" className="py-2 pr-4 font-normal text-neutral-700">
                  {row.label}
                </th>
                <td className="py-2 pr-4 text-right whitespace-nowrap tabular-nums">{row.before}</td>
                <td className="py-2 text-right whitespace-nowrap text-neutral-900 tabular-nums">{row.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

/** A diagram wrapper: phones scroll it sideways rather than shrinking its labels to nothing. */
export function Diagram({ label, caption, children }: { label: string; caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="my-8 lg:-mx-12">
      <div
        role="img"
        aria-label={label}
        className="overflow-x-auto rounded-lg border border-neutral-900/10 bg-white/50 p-4"
      >
        {children}
      </div>
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

/**
 * A table of contents that sits in the left margin on wide screens and highlights the section
 * being read. Below that width the write-up reads top to bottom without it.
 */
export function Toc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState(entries[0]?.id)

  useEffect(() => {
    const sections = entries
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    // A section counts as current once its top passes the upper third of the window.
    const observer = new IntersectionObserver(
      (observed) => {
        const visible = observed.filter((entry) => entry.isIntersecting)
        if (visible.length) setActive(visible[visible.length - 1].target.id)
      },
      { rootMargin: '0px 0px -66% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [entries])

  return (
    <nav
      aria-label="On this page"
      // Clear of the column and of wide figures (lg:-mx-24), with a 2rem gap.
      className="fixed top-28 hidden w-44 text-sm leading-6 2xl:block"
      style={{ left: 'calc(50% - 42rem)' }}
    >
      <ol className="space-y-1">
        {entries.map(({ id, label }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className={`transition-colors hover:text-neutral-900 ${
                active === id ? 'text-neutral-900' : 'text-neutral-500'
              }`}
            >
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

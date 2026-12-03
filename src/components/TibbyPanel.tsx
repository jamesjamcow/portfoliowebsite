import type { ReactNode } from 'react'

/**
 * A bordered card for an HTML figure in the Tibby write-up. Unlike Writeup's Diagram it isn't
 * role="img", so screen readers reach the text and controls inside it.
 */
export function Panel({ caption, children, wide = false }: { caption?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <figure className={`my-8 ${wide ? 'lg:-mx-12' : ''}`}>
      <div className="rounded-xl border border-neutral-900/10 bg-white/60 p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04)] sm:p-6">
        {children}
      </div>
      {caption && <figcaption className="mt-3 text-sm leading-6 text-neutral-500">{caption}</figcaption>}
    </figure>
  )
}

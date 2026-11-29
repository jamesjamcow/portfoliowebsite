import { useEffect, useState } from 'react'
import ProjectGrid from '../components/ProjectGrid'
import { arrivedViaLink, clearLinkArrival } from '../router'

// The intro plays only after a click on the 'projects' link, and never for reduced motion.
const playIntro = () =>
  arrivedViaLink() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The projects page: a large two-column project grid that runs nearly edge to edge.
 *
 * App renders every page inside the 46rem text column (under the shared header), so the
 * grid breaks out of it to the full window width with the same margin/padding pair the
 * photo row uses, keeping a 16px gutter on each side. The page root clips the horizontal
 * overflow (`overflow-x-clip` in App), since 100vw includes the vertical scrollbar.
 *
 * Intro: when you arrive from the nav link, the grid first renders exactly as it does on the
 * landing page (column width, compact text), then switches to the wide layout. CSS
 * transitions on the section's margins and the grid's gaps and text (see ProjectGrid) animate
 * the change, so the cards grow out from the column to the window edges.
 */
function ProjectsPage() {
  const [expanded, setExpanded] = useState(() => !playIntro())

  useEffect(() => {
    clearLinkArrival()
    const previousTitle = document.title
    document.title = 'Projects — James Cao'
    return () => {
      document.title = previousTitle
    }
  }, [])

  // Wait two frames so the browser paints the compact layout first; switching in the same
  // frame would skip straight to the end, with nothing for the transitions to start from.
  useEffect(() => {
    if (expanded) return
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setExpanded(true))
    })
    return () => cancelAnimationFrame(frame)
  }, [expanded])

  return (
    <section
      aria-label="Projects"
      className={`mt-14 transition-[margin,padding] duration-800 ease-in-out motion-reduce:transition-none ${
        expanded ? 'mx-[calc(50%-50vw)] px-4' : 'mx-0 px-0'
      }`}
    >
      <ProjectGrid size={expanded ? 'large' : 'compact'} />
    </section>
  )
}

export default ProjectsPage

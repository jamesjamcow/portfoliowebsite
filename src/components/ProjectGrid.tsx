import Link from './Link'
import type { Route } from '../router'

type Project = {
  title: string
  year: string
  description: string
  /** An external link; '#' while it's a placeholder. Ignored when `to` is set. */
  href: string
  /** A write-up page on this site. */
  to?: Route
}

// Links (href) and screenshots are placeholders until they're ready.
const PROJECTS: Project[] = [
  { title: 'Tibby', year: '2027', description: 'Computer use but on phones', href: '#' },
  {
    title: 'Parallel Computer Use',
    year: '2026',
    description: 'Several AI agents sharing one Mac at the same time',
    href: '#',
    to: '/parallel-computer-use',
  },
  { title: 'HNA', year: '2026', description: 'The most comprehensive list of hackathons across North America', href: '#' },
  { title: 'Hack Canada', year: '2026', description: "Canada's fastest-growing hackathon", href: '#' },
  { title: 'Polaroid machine', year: '2026', description: 'A very fast pen plotter', href: '#' },
]

const TITLE_LINK_CLASS =
  'underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500'

// 'compact' sits in the landing page's text column; 'large' is the wide projects page grid.
const SIZE_CLASSES = {
  compact: { grid: 'gap-y-10', title: 'mt-3 text-base leading-6', description: 'text-base leading-6' },
  large: {
    grid: 'gap-y-12 sm:gap-y-14',
    title: 'mt-4 text-lg leading-7 sm:text-xl',
    description: 'text-lg leading-7 sm:text-xl',
  },
}

// Lets the projects page animate from 'compact' to 'large' (see ProjectsPage). On the landing
// page the size never changes, so these never run there.
const SIZE_TRANSITION = 'duration-800 ease-in-out motion-reduce:transition-none'

/**
 * A 2x2 grid of project cards (one column on phones). Each card is a 16:9 image area,
 * then an underlined title with its year, then a one-line description.
 */
function ProjectGrid({ size = 'compact' }: { size?: keyof typeof SIZE_CLASSES }) {
  const classes = SIZE_CLASSES[size]

  return (
    <ul className={`grid gap-x-4 transition-[row-gap] sm:grid-cols-2 ${SIZE_TRANSITION} ${classes.grid}`}>
      {PROJECTS.map((project) => (
        <li key={project.title}>
          {/* Placeholder image: light brown with a black-to-white glow at the top (see index.css). */}
          <div aria-hidden className="project-placeholder aspect-video rounded-lg" />
          <p className={`text-neutral-900 transition-[font-size,line-height,margin] ${SIZE_TRANSITION} ${classes.title}`}>
            {project.to ? (
              <Link to={project.to} className={TITLE_LINK_CLASS}>
                {project.title}
              </Link>
            ) : (
              <a href={project.href} className={TITLE_LINK_CLASS}>
                {project.title}
              </a>
            )}{' '}
            — {project.year}
          </p>
          <p
            className={`mt-1 text-neutral-500 transition-[font-size,line-height] ${SIZE_TRANSITION} ${classes.description}`}
          >{project.description}</p>
        </li>
      ))}
    </ul>
  )
}

export default ProjectGrid

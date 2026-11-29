import plotter800Avif from '../assets/polaroid/plotter-cad-800.avif'
import plotter800Webp from '../assets/polaroid/plotter-cad-800.webp'
import plotter1400Avif from '../assets/polaroid/plotter-cad-1400.avif'
import plotter1400Webp from '../assets/polaroid/plotter-cad-1400.webp'
import Link from './Link'
import type { Route } from '../router'

type ProjectImage = {
  // [800w, 1400w] encodes of the same picture.
  avif: [string, string]
  webp: [string, string]
  alt: string
  width: number
  height: number
}

type Project = {
  title: string
  year: string
  description: string
  // A page on this site (`to`), or anywhere else (`href`).
  to?: Route
  href?: string
  // Cards without one show the placeholder gradient.
  image?: ProjectImage
}

// Links ('#') and screenshots are placeholders until they're ready.
const PROJECTS: Project[] = [
  { title: 'Tibby', year: '2027', description: 'Computer use but on phones', to: '/projects/tibby' },
  {
    title: 'Parallel Computer Use',
    year: '2026',
    description: 'Several AI agents sharing one Mac at the same time',
    to: '/parallel-computer-use',
  },
  { title: 'HNA', year: '2026', description: 'The most comprehensive list of hackathons across North America', to: '/hna' },
  { title: 'Hack Canada', year: '2026', description: "Canada's fastest-growing hackathon", href: '#' },
  {
    title: 'Polaroid machine',
    year: '2026',
    description: 'A very fast pen plotter',
    href: '#',
    image: {
      avif: [plotter800Avif, plotter1400Avif],
      webp: [plotter800Webp, plotter1400Webp],
      alt: 'CAD render of the pen plotter: a printed frame with two stepper motors, steel guide rods and a belt-driven pen carriage',
      width: 1400,
      height: 814,
    },
  },
]

// One column on phones; two columns (half the viewport at most, on the wide projects page) above.
const IMAGE_SIZES = '(min-width: 40rem) 50vw, calc(100vw - 2rem)'

const srcSet = ([small, large]: [string, string]) => `${small} 800w, ${large} 1400w`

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
          {project.image ? (
            <picture>
              <source type="image/avif" srcSet={srcSet(project.image.avif)} sizes={IMAGE_SIZES} />
              <source type="image/webp" srcSet={srcSet(project.image.webp)} sizes={IMAGE_SIZES} />
              <img
                src={project.image.webp[1]}
                alt={project.image.alt}
                width={project.image.width}
                height={project.image.height}
                loading="lazy"
                decoding="async"
                className="aspect-video w-full rounded-lg object-cover"
              />
            </picture>
          ) : (
            // Placeholder image: light brown with a black-to-white glow at the top (see index.css).
            <div aria-hidden className="project-placeholder aspect-video rounded-lg" />
          )}
          <p className={`text-neutral-900 transition-[font-size,line-height,margin] ${SIZE_TRANSITION} ${classes.title}`}>
            {project.to ? (
              <Link to={project.to} className={TITLE_LINK_CLASS}>
                {project.title}
              </Link>
            ) : (
              <a href={project.href ?? '#'} className={TITLE_LINK_CLASS}>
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

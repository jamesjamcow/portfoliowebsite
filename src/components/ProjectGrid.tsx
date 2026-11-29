import plotter800Avif from '../assets/polaroid/plotter-cad-800.avif'
import plotter800Webp from '../assets/polaroid/plotter-cad-800.webp'
import plotter1400Avif from '../assets/polaroid/plotter-cad-1400.avif'
import plotter1400Webp from '../assets/polaroid/plotter-cad-1400.webp'
import tibby800Avif from '../assets/tibby/showcase-800.avif'
import tibby800Webp from '../assets/tibby/showcase-800.webp'
import tibby1400Avif from '../assets/tibby/showcase-1400.avif'
import tibby1400Webp from '../assets/tibby/showcase-1400.webp'
import parallel800Avif from '../assets/parallel-computer-use/showcase-800.avif'
import parallel800Webp from '../assets/parallel-computer-use/showcase-800.webp'
import parallel1400Avif from '../assets/parallel-computer-use/showcase-1400.avif'
import parallel1400Webp from '../assets/parallel-computer-use/showcase-1400.webp'
import daedalus800Avif from '../assets/daedalus/showcase-800.avif'
import daedalus800Webp from '../assets/daedalus/showcase-800.webp'
import daedalus1400Avif from '../assets/daedalus/showcase-1400.avif'
import daedalus1400Webp from '../assets/daedalus/showcase-1400.webp'
import hackCanada800Avif from '../assets/hack-canada/showcase-800.avif'
import hackCanada800Webp from '../assets/hack-canada/showcase-800.webp'
import hackCanada1400Avif from '../assets/hack-canada/showcase-1400.avif'
import hackCanada1400Webp from '../assets/hack-canada/showcase-1400.webp'
import type { ComponentType } from 'react'
import HnaShowcase from './HnaShowcase'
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
  // Card art built from markup instead of a single image; takes the image's place.
  Showcase?: ComponentType
  // Listed on the projects page but left off the landing page's grid.
  hideOnHome?: boolean
}

// Links ('#') and screenshots are placeholders until they're ready.
const PROJECTS: Project[] = [
  {
    title: 'Tibby',
    year: '2027',
    description: 'Computer use but on phones',
    to: '/projects/tibby',
    image: {
      avif: [tibby800Avif, tibby1400Avif],
      webp: [tibby800Webp, tibby1400Webp],
      alt: 'Tibby’s purple cursor leaves a trail across Google Maps and appears over Save on a second phone’s contact form',
      width: 1400,
      height: 788,
    },
  },
  {
    title: 'Parallel Computer Use',
    year: '2026',
    description: 'Several AI agents sharing one Mac at the same time',
    to: '/parallel-computer-use',
    hideOnHome: true,
    image: {
      avif: [parallel800Avif, parallel1400Avif],
      webp: [parallel800Webp, parallel1400Webp],
      alt: 'Four Chrome tabs tiled on one screen, each with its own amber Codex cursor',
      width: 1400,
      height: 788,
    },
  },
  {
    title: 'HNA',
    year: '2026',
    description: 'The most comprehensive list of hackathons across North America',
    to: '/hna',
    Showcase: HnaShowcase,
  },
  {
    title: 'Daedalus',
    year: '2026',
    description: 'Hack Canada’s hacker portal, from applications to the prize shop',
    to: '/projects/daedalus',
    image: {
      avif: [daedalus800Avif, daedalus1400Avif],
      webp: [daedalus800Webp, daedalus1400Webp],
      alt: 'The Hack Canada portal sign-in page: "We are so back" written in beach sand beside a dark sign-in form',
      width: 1400,
      height: 787,
    },
  },
  {
    title: 'Hack Canada',
    year: '2026',
    description: "Canada's fastest-growing hackathon",
    href: 'https://hackcanada.org',
    image: {
      avif: [hackCanada800Avif, hackCanada1400Avif],
      webp: [hackCanada800Webp, hackCanada1400Webp],
      alt: 'The hackcanada.org landing page: a beaver in a canoe waving a red flag beside a lighthouse, under the Hack Canada title',
      width: 1400,
      height: 788,
    },
  },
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

// The whole card is the link. Hovering anywhere on it grows it 2% and darkens the title underline.
const CARD_LINK_CLASS =
  'group block rounded-lg transition-transform duration-200 ease-out hover:scale-[1.02] motion-reduce:transition-none'

const TITLE_CLASS =
  'underline decoration-neutral-300 underline-offset-4 transition-colors group-hover:decoration-neutral-500'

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

/** One card's contents: the image (or placeholder), the title with its year, then the description. */
function ProjectCard({
  project,
  classes,
}: {
  project: Project
  classes: (typeof SIZE_CLASSES)[keyof typeof SIZE_CLASSES]
}) {
  return (
    <>
      {project.Showcase ? (
        <project.Showcase />
      ) : project.image ? (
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
        <span className={TITLE_CLASS}>{project.title}</span>{' '}
        — {project.year}
      </p>
      <p
        className={`mt-1 text-neutral-500 transition-[font-size,line-height] ${SIZE_TRANSITION} ${classes.description}`}
      >{project.description}</p>
    </>
  )
}

/**
 * A 2x2 grid of project cards (one column on phones). Each card is a 16:9 image area,
 * then an underlined title with its year, then a one-line description.
 * The whole card links to the project's write-up.
 */
function ProjectGrid({
  size = 'compact',
  home = false,
}: {
  size?: keyof typeof SIZE_CLASSES
  // The landing page's grid, which skips projects marked `hideOnHome`.
  home?: boolean
}) {
  const classes = SIZE_CLASSES[size]
  const projects = home ? PROJECTS.filter((project) => !project.hideOnHome) : PROJECTS

  return (
    <ul className={`grid gap-x-4 transition-[row-gap] sm:grid-cols-2 ${SIZE_TRANSITION} ${classes.grid}`}>
      {projects.map((project) => (
        <li key={project.title}>
          {project.to ? (
            <Link to={project.to} className={CARD_LINK_CLASS}>
              <ProjectCard project={project} classes={classes} />
            </Link>
          ) : (
            <a
              href={project.href ?? '#'}
              // Other sites open in a new tab, like the event links on the community page.
              {...(project.href?.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}
              className={CARD_LINK_CLASS}
            >
              <ProjectCard project={project} classes={classes} />
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}

export default ProjectGrid

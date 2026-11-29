type Project = {
  title: string
  year: string
  description: string
  href: string
}

// Placeholder content until the real projects and screenshots are ready.
const PROJECTS: Project[] = [
  { title: 'Project One', year: '2025', description: 'Short one-line description of the project', href: '#' },
  { title: 'Project Two', year: '2025', description: 'Short one-line description of the project', href: '#' },
  { title: 'Project Three', year: '2024', description: 'Short one-line description of the project', href: '#' },
  { title: 'Project Four', year: '2024', description: 'Short one-line description of the project', href: '#' },
]

/**
 * A 2x2 grid of project cards (one column on phones). Each card is a 16:9 image area,
 * then an underlined title with its year, then a one-line description.
 */
function ProjectGrid() {
  return (
    <ul className="grid gap-x-4 gap-y-10 sm:grid-cols-2">
      {PROJECTS.map((project) => (
        <li key={project.title}>
          {/* Placeholder image: light brown with a black-to-white glow at the top (see index.css). */}
          <div aria-hidden className="project-placeholder aspect-video rounded-lg" />
          <p className="mt-3 text-base leading-6 text-neutral-900">
            <a
              href={project.href}
              className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:decoration-neutral-500"
            >
              {project.title}
            </a>{' '}
            — {project.year}
          </p>
          <p className="mt-1 text-base leading-6 text-neutral-500">{project.description}</p>
        </li>
      ))}
    </ul>
  )
}

export default ProjectGrid

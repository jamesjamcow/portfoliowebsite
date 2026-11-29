import CommunityPage from './pages/CommunityPage'
import DaedalusPage from './pages/DaedalusPage'
import HnaPage from './pages/HnaPage'
import HomePage from './pages/HomePage'
import ParallelComputerUsePage from './pages/ParallelComputerUsePage'
import ProjectsPage from './pages/ProjectsPage'
import TibbyPage from './pages/TibbyPage'
import Link from './components/Link'
import { useRoute, type Route } from './router'

// 'writing' has no page yet, so it stays a placeholder.
const NAV_LINKS: { label: string; to?: Route }[] = [
  { label: 'projects', to: '/projects' },
  { label: 'community', to: '/community' },
  { label: 'writing' },
]

const NAV_LINK_CLASS = 'transition-colors hover:text-neutral-900'

function App() {
  const route = useRoute()

  return (
    <div className="relative min-h-screen overflow-x-clip">
      {/* Grainy light-brown circular wash, fixed behind the whole page (see index.css). */}
      <div aria-hidden className="grainy-wash" />

      <div className="relative mx-auto max-w-[46rem] px-4 pb-24">
        <header className="flex items-baseline justify-between pt-10">
          <Link to="/" className="font-serif text-base font-medium text-neutral-900">
            James Cao
          </Link>
          <nav className="flex gap-5 text-sm text-neutral-600">
            {NAV_LINKS.map(({ label, to }) =>
              to ? (
                <Link
                  key={label}
                  to={to}
                  className={`${NAV_LINK_CLASS} ${route === to ? 'text-neutral-900' : ''}`}
                >
                  {label}
                </Link>
              ) : (
                <a key={label} href="#" className={NAV_LINK_CLASS}>
                  {label}
                </a>
              ),
            )}
          </nav>
        </header>

        {route === '/community' ? (
          <CommunityPage />
        ) : route === '/projects' ? (
          <ProjectsPage />
        ) : route === '/hna' ? (
          <HnaPage />
        ) : route === '/projects/tibby' ? (
          <TibbyPage />
        ) : route === '/parallel-computer-use' ? (
          <ParallelComputerUsePage />
        ) : route === '/projects/daedalus' ? (
          <DaedalusPage />
        ) : (
          <HomePage />
        )}
      </div>
    </div>
  )
}

export default App

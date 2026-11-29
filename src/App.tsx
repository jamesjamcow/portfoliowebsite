import CommunityPage from './pages/CommunityPage'
import HomePage from './pages/HomePage'
import Link from './components/Link'
import { useRoute, type Route } from './router'

// Only 'community' has a page so far; the others stay placeholders.
const NAV_LINKS: { label: string; to?: Route }[] = [
  { label: 'projects' },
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

        {route === '/community' ? <CommunityPage /> : <HomePage />}
      </div>
    </div>
  )
}

export default App

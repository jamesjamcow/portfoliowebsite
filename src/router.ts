import { useSyncExternalStore } from 'react'

/**
 * A tiny history-based router for the site's handful of pages, so there's no router
 * dependency. Routes are written without the deploy base ('/', '/community', '/projects', ...); the base
 * ('/portfoliowebsite' on GitHub Pages, '' at a domain root) is added and stripped here.
 */
export type Route = '/' | '/community' | '/projects' | '/projects/tibby' | '/hna' | '/parallel-computer-use' | '/projects/daedalus'

const ROUTES: Route[] = ['/', '/community', '/projects', '/projects/tibby', '/hna', '/parallel-computer-use', '/projects/daedalus']
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')

function readRoute(): Route {
  let path = window.location.pathname
  if (path.startsWith(BASE)) path = path.slice(BASE.length)
  path = path.replace(/\/+$/, '') || '/'
  // Unknown paths fall back to the home page.
  return ROUTES.find((route) => route === path) ?? '/'
}

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

export function useRoute() {
  return useSyncExternalStore(subscribe, readRoute)
}

export const routeHref = (route: Route) => `${BASE}${route}`

/**
 * Whether the current page was reached by clicking a Link, as opposed to a direct visit, a
 * reload or back/forward. Link clicks mark their history entry; clearLinkArrival() removes
 * the mark once a page has used it, since a reload keeps history state.
 */
export const arrivedViaLink = () => window.history.state?.viaLink === true

export function clearLinkArrival() {
  if (arrivedViaLink()) window.history.replaceState(null, '')
}

export function navigate(route: Route) {
  if (route === readRoute()) return
  window.history.pushState({ viaLink: true }, '', routeHref(route))
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

import { useSyncExternalStore } from 'react'

/**
 * A tiny history-based router for the site's handful of pages, so there's no router
 * dependency. Routes are written without the deploy base ('/', '/community'); the base
 * ('/portfoliowebsite' on GitHub Pages, '' at a domain root) is added and stripped here.
 */
export type Route = '/' | '/community'

const ROUTES: Route[] = ['/', '/community']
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

export function navigate(route: Route) {
  if (route === readRoute()) return
  window.history.pushState(null, '', routeHref(route))
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}

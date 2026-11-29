import type { MouseEvent, ReactNode } from 'react'
import { navigate, routeHref, type Route } from '../router'

/** An <a> to a route that navigates in place; modified clicks (new tab etc.) still work. */
function Link({
  to,
  className,
  children,
}: {
  to: Route
  className?: string
  children: ReactNode
}) {
  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to)
  }
  return (
    <a href={routeHref(to)} onClick={onClick} className={className}>
      {children}
    </a>
  )
}

export default Link

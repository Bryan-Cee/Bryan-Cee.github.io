import type { ReactElement } from 'react'
import { Link, NavLink } from 'react-router'
import { NAV_ITEMS, SITE } from '../data/site'
import { ThemeToggle } from './ThemeToggle'

export function SiteHeader(): ReactElement {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link className="wordmark" to="/" aria-label="Bryce Cee, home">
          Bryce Cee<span aria-hidden="true">.</span>
        </Link>
        <nav aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} to={item.href}>
              {item.label}
            </NavLink>
          ))}
          <ThemeToggle />
        </nav>
        <a
          className="button button-small header-contact"
          href={`mailto:${SITE.email}?subject=Engineering%20role`}
        >
          Discuss a role
        </a>
      </div>
    </header>
  )
}

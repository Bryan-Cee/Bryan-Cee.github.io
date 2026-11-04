import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { SITE } from '../data/site'
import { WebsiteLink } from './WebsiteLink'

export function SiteFooter(): ReactElement {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div>
          <Link className="wordmark" to="/">
            Bryce Cee<span aria-hidden="true">.</span>
          </Link>
          <p>Frontend products. Developer platforms.</p>
        </div>
        <nav aria-label="Footer navigation">
          <WebsiteLink href={SITE.github}>GitHub</WebsiteLink>
          <WebsiteLink href={SITE.linkedin}>LinkedIn</WebsiteLink>
          <a href="/rss.xml">RSS</a>
          <Link to="/contact/">Contact</Link>
        </nav>
        <p className="footer-note">Built with React and Vite.</p>
      </div>
    </footer>
  )
}

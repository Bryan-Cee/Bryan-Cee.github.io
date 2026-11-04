import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { SITE } from '../data/site'
import { pageMetadata } from '../lib/seo'
import { WebsiteLink } from '../components/WebsiteLink'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'Contact',
    'Contact Bryce Cee about frontend and developer-platform engineering roles.',
    '/contact/',
  )
}

export default function Contact(): ReactElement {
  return (
    <section className="shell page-intro contact-page">
      <h1>Let’s talk about the work.</h1>
      <p>
        For frontend development and developer-platform engineering roles, email
        me with a little context about the team and the problem you are solving.
      </p>
      <a
        className="contact-address"
        href={`mailto:${SITE.email}?subject=Engineering%20role`}
      >
        {SITE.email}
      </a>
      <p className="contact-note">
        This opens your email app; there is no contact form. This site uses{' '}
        <WebsiteLink href="https://umami.is/">Umami</WebsiteLink> to count page
        visits.
      </p>
      <div className="actions">
        <Link className="button button-secondary" to="/resume/">
          View résumé
        </Link>
        <WebsiteLink className="text-link" href={SITE.linkedin}>
          Find me on LinkedIn
        </WebsiteLink>
      </div>
    </section>
  )
}

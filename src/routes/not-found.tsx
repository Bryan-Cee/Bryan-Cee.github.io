import type { ReactElement } from 'react'
import { Link } from 'react-router'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'Page not found',
    'This page is not available. Explore Bryce Cee’s projects and blog.',
    '/404/',
    { noindex: true },
  )
}

export default function NotFound(): ReactElement {
  return (
    <section className="shell page-intro not-found">
      <p>Page not found</p>
      <h1>Not everything has a page.</h1>
      <p>
        The address may have changed. The work and writing are good places to
        start.
      </p>
      <div className="actions">
        <Link className="button" to="/projects/">
          Explore the work
        </Link>
        <Link className="button button-secondary" to="/writing/">
          Read the blog
        </Link>
      </div>
    </section>
  )
}

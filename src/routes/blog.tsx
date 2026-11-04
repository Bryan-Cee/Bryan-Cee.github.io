import type { ReactElement } from 'react'
import { useRouteLoaderData } from 'react-router'
import { PostLink } from '../components/PostLink'
import type { loader } from './article'
import { pageMetadata } from '../lib/seo'

export function meta(): ReturnType<typeof pageMetadata> {
  return pageMetadata(
    'Blog',
    'Engineering notes by Bryce Cee on developer tooling, frontend products, and the decisions behind them.',
    '/writing/',
  )
}

export default function Blog(): ReactElement {
  const posts = useRouteLoaderData<typeof loader>('routes/article') ?? []
  return (
    <div className="shell blog-page">
      <header className="page-intro">
        <h1>Notes from the work.</h1>
        <p>
          Engineering decisions, product experiments, and ideas worth making
          clearer.
        </p>
        <a className="text-link" href="/rss.xml">
          Subscribe with RSS
        </a>
      </header>
      <section aria-label="Published articles">
        {posts.length > 0 ? (
          posts.map((post) => <PostLink key={post.slug} post={post} />)
        ) : (
          <div className="empty-state">
            <h2>No articles published yet.</h2>
            <p>New writing will appear here. For now, explore the projects.</p>
          </div>
        )}
      </section>
      <p className="blog-note">
        Only published articles appear here. More writing will follow as the
        work develops.
      </p>
    </div>
  )
}

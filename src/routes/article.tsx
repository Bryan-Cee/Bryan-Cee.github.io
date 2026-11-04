import { MDXProvider } from '@mdx-js/react'
import type { ComponentPropsWithoutRef, ReactElement } from 'react'
import {
  Link,
  Outlet,
  useLoaderData,
  useLocation,
  type MetaFunction,
} from 'react-router'
import { SITE } from '../data/site'
import type { PostMetadata } from '../lib/post-metadata'
import { formatDate } from '../lib/posts'
import { readPublishedPosts } from '../lib/posts.server'
import { pageMetadata } from '../lib/seo'
import { WebsiteLink } from '../components/WebsiteLink'

function CodeBlock(props: ComponentPropsWithoutRef<'pre'>): ReactElement {
  return <pre {...props} tabIndex={0} />
}

function ArticleTable(props: ComponentPropsWithoutRef<'table'>): ReactElement {
  return <table {...props} tabIndex={0} />
}

function postAtPath(
  posts: readonly PostMetadata[],
  pathname: string,
): PostMetadata | undefined {
  return posts.find(
    (post) => pathname.replace(/\/$/, '') === `/writing/${post.slug}`,
  )
}

export const loader = readPublishedPosts

export const meta: MetaFunction<typeof loader> = ({ loaderData, location }) => {
  const post = loaderData && postAtPath(loaderData, location.pathname)
  if (!post)
    return pageMetadata(
      'Blog',
      'Engineering notes on frontend products and developer platforms.',
      '/writing/',
    )
  return [
    ...pageMetadata(post.title, post.description, `/writing/${post.slug}/`, {
      publishedAt: post.publishedAt,
    }),
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.description,
        datePublished: post.publishedAt,
        author: { '@type': 'Person', name: SITE.name, url: SITE.url },
        mainEntityOfPage: `${SITE.url}/writing/${post.slug}/`,
      },
    },
  ]
}

export default function ArticleLayout(): ReactElement {
  const posts = useLoaderData<typeof loader>()
  const { pathname } = useLocation()
  const post = postAtPath(posts, pathname)
  if (!post) return <Outlet />

  return (
    <article className="article-page shell">
      <header className="article-header">
        <Link className="back-link" to="/writing/">
          All articles
        </Link>
        <p>
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>{' '}
          by {SITE.name}
        </p>
        <h1>{post.title}</h1>
        <p className="article-description">{post.description}</p>
        <ul className="tags" aria-label="Topics">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </header>
      <div className="prose article-content">
        <MDXProvider
          components={{ a: WebsiteLink, pre: CodeBlock, table: ArticleTable }}
        >
          <Outlet />
        </MDXProvider>
      </div>
      <footer className="article-footer">
        <Link className="text-link" to="/writing/">
          Back to the blog
        </Link>
        <a className="text-link" href="/rss.xml">
          Follow with RSS
        </a>
      </footer>
    </article>
  )
}

import type { ReactElement } from 'react'
import { Link } from 'react-router'
import type { PostMetadata } from '../lib/post-metadata'
import { formatDate } from '../lib/posts'

export function PostLink({ post }: { post: PostMetadata }): ReactElement {
  return (
    <article className="post-link">
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      <div>
        <h3>
          <Link to={`/writing/${post.slug}/`}>{post.title}</Link>
        </h3>
        <p>{post.description}</p>
        <ul className="tags" aria-label="Topics">
          {post.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    </article>
  )
}

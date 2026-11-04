import { index, route, type RouteConfig } from '@react-router/dev/routes'
import { readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { readPublishedPosts } from './lib/posts.server'

async function articleRoutes(): Promise<ReturnType<typeof route>[]> {
  try {
    const [posts, files] = await Promise.all([
      readPublishedPosts(),
      readdir(resolve('src/content/blog')),
    ])
    return posts.map((post) => {
      const file = files.find(
        (entry) => entry.replace(/\.mdx?$/, '') === post.slug,
      )
      if (!file) throw new Error(`Missing article source for "${post.slug}".`)
      return route(post.slug, `content/blog/${file}`)
    })
  } catch (error) {
    throw new Error('Cannot create the published article routes.', {
      cause: error,
    })
  }
}

export default [
  index('routes/home.tsx'),
  route('projects', 'routes/projects.tsx'),
  route('projects/:slug', 'routes/project.tsx'),
  route('about', 'routes/about.tsx'),
  route('writing', 'routes/article.tsx', [
    index('routes/blog.tsx'),
    ...(await articleRoutes()),
  ]),
  route('resume', 'routes/resume.tsx'),
  route('contact', 'routes/contact.tsx'),
  route('*', 'routes/not-found.tsx'),
] satisfies RouteConfig

import { copyFile, writeFile } from 'node:fs/promises'
import { projects } from '../src/data/projects'
import { SITE } from '../src/data/site'
import { readPublishedPosts } from '../src/lib/posts.server'

function xml(value: string): string {
  return value.replace(/[<>&"']/g, (character) => {
    switch (character) {
      case '<':
        return '&lt;'
      case '>':
        return '&gt;'
      case '&':
        return '&amp;'
      case '"':
        return '&quot;'
      default:
        return '&apos;'
    }
  })
}

async function generateFeeds(): Promise<void> {
  try {
    const posts = await readPublishedPosts()
    const output = new URL('../build/client/', import.meta.url)
    const routes = [
      '/',
      '/about/',
      '/projects/',
      '/writing/',
      '/contact/',
      '/resume/',
      ...projects.map((project) => `/projects/${project.slug}/`),
      ...posts.map((post) => `/writing/${post.slug}/`),
    ]
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((path) => `<url><loc>${xml(new URL(path, SITE.url).href)}</loc></url>`).join('\n')}
</urlset>`
    const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${xml(SITE.name)} - Blog</title>
<link>${xml(SITE.url)}/writing/</link>
<description>${xml(SITE.description)}</description>
<language>en-us</language>
${posts
  .map((post) => {
    const url = `${SITE.url}/writing/${post.slug}/`
    return `<item><title>${xml(post.title)}</title><link>${xml(url)}</link><guid>${xml(url)}</guid><description>${xml(post.description)}</description><pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate></item>`
  })
  .join('\n')}
</channel></rss>`
    await Promise.all([
      writeFile(new URL('sitemap.xml', output), sitemap),
      writeFile(new URL('rss.xml', output), rss),
      copyFile(new URL('404/index.html', output), new URL('404.html', output)),
    ])
  } catch (error) {
    throw new Error('Cannot generate the sitemap, RSS feed, or 404 page.', {
      cause: error,
    })
  }
}

await generateFeeds()

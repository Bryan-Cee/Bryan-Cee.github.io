import { readdir, readFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import matter from 'gray-matter'
import {
  parsePostMetadata,
  publishedPosts,
  type PostMetadata,
} from './post-metadata.ts'

export async function readPublishedPosts(): Promise<PostMetadata[]> {
  try {
    const directory = resolve('src/content/blog')
    const files = await readdir(directory)
    const posts = await Promise.all(
      files
        .filter((file) => /\.mdx?$/.test(file))
        .map(async (file) => {
          const text = await readFile(join(directory, file), 'utf8')
          const data: unknown = matter(text).data
          return parsePostMetadata(file.replace(/\.mdx?$/, ''), data)
        }),
    )
    return publishedPosts(posts)
  } catch (error) {
    throw new Error('Cannot read blog content for the static build.', {
      cause: error,
    })
  }
}

import type { CollectionEntry } from 'astro:content'

export type BlogPost = CollectionEntry<'blog'>

export function sortPosts(posts: readonly BlogPost[]): BlogPost[] {
  return [...posts].sort(
    (first, second) =>
      second.data.publishedAt.getTime() - first.data.publishedAt.getTime(),
  )
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function getReadingTime(content: string | undefined): string {
  const words = content?.trim().split(/\s+/).filter(Boolean).length ?? 0
  const minutes = Math.max(1, Math.ceil(words / 220))
  return `${minutes} min read`
}

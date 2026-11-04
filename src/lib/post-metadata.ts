export type PostMetadata = {
  slug: string
  title: string
  description: string
  publishedAt: string
  tags: readonly string[]
  draft: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requiredText(value: unknown, field: string, slug: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Post "${slug}" needs a non-empty ${field}.`)
  }
  return value.trim()
}

function parseDate(value: unknown, slug: string): string {
  const date = value instanceof Date ? value.toISOString().slice(0, 10) : value
  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(Date.parse(date)) ||
    new Date(date).toISOString().slice(0, 10) !== date
  ) {
    throw new Error(`Post "${slug}" needs a valid YYYY-MM-DD publishedAt.`)
  }
  return date
}

export function parsePostMetadata(slug: string, value: unknown): PostMetadata {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(
      `Invalid post slug "${slug}". Use lowercase words and hyphens.`,
    )
  }
  if (!isRecord(value)) {
    throw new Error(`Post "${slug}" needs YAML frontmatter.`)
  }
  const tags = value.tags ?? []
  if (
    !Array.isArray(tags) ||
    !tags.every((tag: unknown): tag is string => typeof tag === 'string')
  ) {
    throw new Error(`Post "${slug}" tags must be a list of strings.`)
  }
  if (value.draft !== undefined && typeof value.draft !== 'boolean') {
    throw new Error(`Post "${slug}" draft must be true or false, not text.`)
  }
  return {
    slug,
    title: requiredText(value.title, 'title', slug),
    description: requiredText(value.description, 'description', slug),
    publishedAt: parseDate(value.publishedAt, slug),
    tags,
    draft: value.draft ?? false,
  }
}

export function publishedPosts(
  posts: readonly PostMetadata[],
  today = new Date().toISOString().slice(0, 10),
): PostMetadata[] {
  const slugs = new Set<string>()
  for (const post of posts) {
    if (slugs.has(post.slug)) {
      throw new Error(`Duplicate post slug "${post.slug}".`)
    }
    slugs.add(post.slug)
  }
  return posts
    .filter((post) => !post.draft && post.publishedAt <= today)
    .sort((first, second) =>
      second.publishedAt.localeCompare(first.publishedAt),
    )
}

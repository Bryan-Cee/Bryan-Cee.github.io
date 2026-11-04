import { describe, expect, it } from 'vitest'
import { parsePostMetadata, publishedPosts } from './post-metadata'

const frontmatter = {
  title: 'A real engineering decision',
  description: 'What changed and why.',
  publishedAt: '2026-08-23',
  tags: ['Engineering'],
}

describe('article publication', () => {
  it('keeps drafts and scheduled posts out of every published collection', () => {
    const entries = [
      parsePostMetadata('published', frontmatter),
      parsePostMetadata('draft', { ...frontmatter, draft: true }),
      parsePostMetadata('scheduled', {
        ...frontmatter,
        publishedAt: '2027-01-01',
      }),
      parsePostMetadata('newer', { ...frontmatter, publishedAt: '2026-11-04' }),
    ]
    expect(
      publishedPosts(entries, '2026-11-04').map((post) => post.slug),
    ).toEqual(['newer', 'published'])
  })

  it('rejects a quoted draft flag instead of publishing it by truthiness', () => {
    expect(() =>
      parsePostMetadata('invalid', { ...frontmatter, draft: 'false' }),
    ).toThrow('draft must be true or false')
  })

  it.each(['2026-02-30', 'not-a-date', '2026-8-3'])(
    'rejects an invalid publication date: %s',
    (publishedAt) => {
      expect(() =>
        parsePostMetadata('invalid', { ...frontmatter, publishedAt }),
      ).toThrow('valid YYYY-MM-DD')
    },
  )

  it('normalizes YAML date objects and rejects duplicate routes', () => {
    const post = parsePostMetadata('same-url', {
      ...frontmatter,
      publishedAt: new Date('2026-08-23'),
    })
    expect(post.publishedAt).toBe('2026-08-23')
    expect(() => publishedPosts([post, post])).toThrow('Duplicate post slug')
  })

  it('rejects malformed frontmatter instead of generating broken pages', () => {
    expect(() => parsePostMetadata('valid-slug', undefined)).toThrow(
      'YAML frontmatter',
    )
    expect(() =>
      parsePostMetadata('valid-slug', { ...frontmatter, title: ' ' }),
    ).toThrow('non-empty title')
    expect(() =>
      parsePostMetadata('valid-slug', { ...frontmatter, tags: [42] }),
    ).toThrow('list of strings')
    expect(() => parsePostMetadata('../bad', frontmatter)).toThrow(
      'Invalid post slug',
    )
  })
})

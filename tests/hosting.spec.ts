import { expect, test } from '@playwright/test'

test.describe('Vercel routing', () => {
  test.skip(!process.env.PREVIEW_URL, 'Requires a deployed Vercel preview.')

  test('legacy blog index redirects with and without a trailing slash', async ({
    request,
  }) => {
    const response = await request.get('/blog/', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    const target = new URL(response.headers().location ?? '', response.url())
    expect(target.pathname).toBe('/writing/')
    expect(target.origin).toBe(new URL(response.url()).origin)
    const normalized = await request.get('/blog')
    expect(normalized.ok()).toBe(true)
    expect(new URL(normalized.url()).pathname).toBe('/writing/')
  })

  test('legacy article redirects preserve the article path', async ({
    request,
  }) => {
    const source = '/blog/mcp-servers-vs-skills/'
    const destination = '/writing/mcp-servers-vs-skills/'
    const response = await request.get(source, { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    const target = new URL(response.headers().location ?? '', response.url())
    expect(target.pathname).toBe(destination)
    expect(target.origin).toBe(new URL(response.url()).origin)
    const article = await request.get(source)
    expect(article.ok()).toBe(true)
    expect(new URL(article.url()).pathname).toBe(destination)
    expect(await article.text()).toContain('Benchmark the task, not the demo')
  })
})

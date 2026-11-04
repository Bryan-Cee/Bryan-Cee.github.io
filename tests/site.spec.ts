import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const articlePath = '/writing/mcp-servers-vs-skills/'

test('public content and per-route metadata are readable without JavaScript', async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'I build interfaces for people and tools for engineers.',
    )
    await page.goto(articlePath)
    await expect(
      page.getByRole('heading', { name: 'Benchmark the task, not the demo' }),
    ).toBeVisible()
    await expect(page.getByRole('table')).toBeVisible()
    await expect(page.locator('pre code')).toContainText('passesScenario')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://iamcee.com${articlePath}`,
    )
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'article',
    )
    const socialImage = await request.get('/social-card.png')
    expect(socialImage.ok()).toBe(true)
    expect(socialImage.headers()['content-type']).toContain('image/png')
  } finally {
    await context.close()
  }
})

test('work navigation, ownership, and direct contact remain usable', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Work', exact: true })
    .click()
  await expect(page).toHaveURL('/projects/')
  await page
    .getByRole('link', { name: 'Explore RareDraw', exact: true })
    .click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('RareDraw')
  await expect(page.getByText('Solo creator', { exact: true })).toBeVisible()
  await expect(page.getByText('In development', { exact: true })).toBeVisible()
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Blog', exact: true })
    .click()
  await expect(page).toHaveURL('/writing/')
  await expect(
    page.getByRole('link', { name: /^MCP servers vs\. skills:/ }),
  ).toBeVisible()
  await page.goto('/contact/')
  await expect(
    page.getByRole('link', { name: 'cheruiyotbryan@gmail.com' }),
  ).toHaveAttribute('href', /^mailto:cheruiyotbryan@gmail\.com/)
  expect(errors).toEqual([])
})

test('blog links resolve and unknown articles return a real 404', async ({
  page,
  request,
}) => {
  await page.goto('/writing/')
  await page.getByRole('link', { name: /^MCP servers vs\. skills:/ }).click()
  await expect(page).toHaveURL(articlePath)
  await expect(
    page.getByRole('heading', { name: 'The result was not a winner' }),
  ).toBeVisible()
  const missing = await request.get('/writing/not-a-published-article/')
  expect(missing.status()).toBe(404)
  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBe(true)
  expect(await sitemap.text()).toContain(`https://iamcee.com${articlePath}`)
  const rss = await request.get('/rss.xml')
  expect(rss.ok()).toBe(true)
  expect(await rss.text()).toContain('MCP servers vs. skills')
  expect(await rss.text()).not.toContain('RareDraw')
})

test('mobile layout, keyboard focus, and automated accessibility checks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const path of [
    '/',
    '/projects/',
    '/about/',
    '/writing/',
    articlePath,
    '/contact/',
    '/resume/',
  ]) {
    await page.goto(path)
    await expect(page.locator('h1')).toBeVisible()
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true)
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(result.violations).toEqual([])
  }
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('the resume prints as one page without site navigation', async ({
  page,
}) => {
  await page.goto('/resume/')
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.site-header')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bryce Cee')
  const pdf = await page.pdf({ format: 'A4' })
  expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
})

test('public build contains no retired tracking or internal research links', async () => {
  const html = await readFile('build/client/index.html', 'utf8')
  expect(html).not.toMatch(
    /cloudflareinsights|formspree|sharepoint|dev\.azure\.com|outlook\.office/i,
  )
  expect(html).not.toContain('Agentic infrastructure engineer')
})

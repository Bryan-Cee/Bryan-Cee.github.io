import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const articlePath = '/writing/mcp-servers-vs-skills/'

function luminance(color: string): number {
  const channels = color.match(/[\d.]+/g)?.slice(0, 3)
  if (!channels || channels.length !== 3) {
    throw new Error(`Unsupported computed color: ${color}`)
  }
  const [red = 0, green = 0, blue = 0] = channels.map((channel) => {
    const value = Number(channel) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort())
})

test('public content and per-route metadata are readable without JavaScript', async ({
  browser,
  request,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    await context.route('https://cloud.umami.is/**', (route) => route.abort())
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

for (const theme of ['light', 'dark']) {
  test(`${theme} mobile layout, keyboard focus, and automated accessibility checks`, async ({
    page,
  }) => {
    await page.addInitScript(
      (choice) => localStorage.setItem('theme', choice),
      theme,
    )
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of [
      '/',
      '/projects/',
      '/projects/ts-semver-detector/',
      '/projects/finexapp/',
      '/projects/travel-fx/',
      '/about/',
      '/writing/',
      articlePath,
      '/contact/',
      '/resume/',
    ]) {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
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
      for (const button of await page
        .locator('.button:not(.button-secondary)')
        .all()) {
        const colors = await button.evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            foreground: style.color,
            background: style.backgroundColor,
          }
        })
        const foreground = luminance(colors.foreground)
        const background = luminance(colors.background)
        const contrast =
          (Math.max(foreground, background) + 0.05) /
          (Math.min(foreground, background) + 0.05)
        expect(contrast, await button.innerText()).toBeGreaterThanOrEqual(4.5)
      }
    }
    await page.goto('/')
    await page.keyboard.press('Tab')
    await expect(
      page.getByRole('link', { name: 'Skip to content' }),
    ).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
  })

  test(`the official-name CV prints as two light pages from ${theme} mode`, async ({
    page,
  }) => {
    await page.addInitScript(
      (choice) => localStorage.setItem('theme', choice),
      theme,
    )
    await page.goto('/resume/')
    await page.emulateMedia({ media: 'print' })
    await expect(page.locator('.site-header')).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Brian Cheruiyot',
    )
    await expect(page.locator('.resume')).toHaveCSS('color', 'rgb(0, 0, 0)')
    await expect(page.locator('.resume')).toHaveCSS(
      'background-color',
      'rgb(255, 255, 255)',
    )
    const pdf = await page.pdf({ format: 'A4', printBackground: true })
    expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(2)
  })
}

test('built pages include the requested tracker once without a host filter', async ({
  page,
}) => {
  await page.goto('/')
  const tracker = page.locator(
    'head script[src="https://cloud.umami.is/script.js"]',
  )
  await expect(tracker).toHaveCount(1)
  await expect(tracker).toHaveAttribute('defer', '')
  await expect(tracker).toHaveAttribute(
    'data-website-id',
    '71252371-26d9-4dd5-85c7-551f3c225d86',
  )
  await expect(tracker).not.toHaveAttribute('data-domains')
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'About', exact: true })
    .click()
  await expect(tracker).toHaveCount(1)
})

test('official identity and detailed career history are visible', async ({
  page,
}) => {
  await page.goto('/about/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Brian Cheruiyot',
  )
  await expect(
    page.getByText('I also go by Bryce Cee.', { exact: false }),
  ).toBeVisible()
  await page.goto('/resume/')
  const resume = page.locator('.resume')
  await expect(resume.getByRole('heading', { level: 1 })).toHaveText(
    'Brian Cheruiyot',
  )
  await expect(
    resume.getByRole('heading', { name: 'Selected Projects', exact: true }),
  ).toHaveCount(0)
  await expect(
    resume.getByRole('heading', { name: /Swing Development, through Appy/ }),
  ).toBeVisible()
  await expect(resume).not.toContainText('Feb 2022')
  await expect(resume).toContainText('8.3% against a 30-minute reference build')
  await expect(resume).toContainText('6.7% against a 30-minute reference build')
  await expect(resume).toContainText('Redux Toolkit')
  await expect(resume).toContainText('University of Nairobi')
})

test('the public semver project is separate from Microsoft production work', async ({
  page,
  request,
}) => {
  await page.goto('/projects/ts-semver-detector/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'TypeScript semver detector',
  )
  await expect(page.getByText('In development', { exact: true })).toBeVisible()
  await expect(page.locator('.prose')).toContainText(
    'did not go into production',
  )
  await expect(page.locator('.disclosure-note')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /View source/ })).toHaveAttribute(
    'href',
    'https://github.com/Bryan-Cee/ts-semver-detector',
  )
  expect(await (await request.get('/sitemap.xml')).text()).toContain(
    'https://iamcee.com/projects/ts-semver-detector/',
  )
})

test('requested screenshot placeholders load on the project pages', async ({
  page,
  request,
}) => {
  for (const [slug, name] of [
    ['finexapp', 'Finexapp'],
    ['travel-fx', 'Travel FX'],
  ]) {
    await page.goto(`/projects/${slug}/`)
    const image = page.getByRole('img', {
      name: new RegExp(`${name} screenshot placeholder`),
    })
    await expect(image).toBeVisible()
    await expect
      .poll(() =>
        image.evaluate(
          (element) =>
            element instanceof HTMLImageElement &&
            element.complete &&
            element.naturalWidth === 1200 &&
            element.naturalHeight === 800,
        ),
      )
      .toBe(true)
    const response = await request.get(`/images/${slug}.png`)
    expect(response.ok()).toBe(true)
    expect(response.headers()['content-type']).toContain('image/png')
  }
})

test('external project buttons open a safe new tab without leaving the portfolio', async ({
  page,
  context,
}) => {
  await context.route('https://devkit-box.vercel.app/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>Project destination</title>',
    }),
  )
  await context.route('https://github.com/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>Source destination</title>',
    }),
  )
  await page.goto('/projects/devkit/')
  for (const name of [/Visit the project/, /View source/]) {
    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('link', { name }).click(),
    ])
    await popup.waitForLoadState()
    expect(await popup.evaluate(() => window.opener === null)).toBe(true)
    await expect(page).toHaveURL('/projects/devkit/')
    await popup.close()
  }
  for (const path of ['/resume/', '/contact/', articlePath]) {
    await page.goto(path)
    const external = await page.locator('a[href]').evaluateAll((anchors) =>
      anchors.flatMap((anchor) => {
        const href = anchor.getAttribute('href')
        if (!href) return []
        const url = new URL(href, window.location.href)
        if (
          !['http:', 'https:'].includes(url.protocol) ||
          [window.location.hostname, 'iamcee.com'].includes(url.hostname)
        )
          return []
        return [
          {
            target: anchor.getAttribute('target'),
            rel: anchor.getAttribute('rel'),
          },
        ]
      }),
    )
    expect(external.length).toBeGreaterThan(0)
    for (const link of external) {
      expect(link.target).toBe('_blank')
      expect(link.rel?.split(/\s+/)).toEqual(
        expect.arrayContaining(['noopener', 'noreferrer']),
      )
    }
  }
  await expect(
    page.getByRole('link', { name: 'All articles', exact: true }),
  ).not.toHaveAttribute('target', '_blank')
})

test('public build contains no retired tracking or internal research links', async () => {
  const html = await readFile('build/client/index.html', 'utf8')
  expect(html).not.toMatch(
    /cloudflareinsights|formspree|sharepoint|dev\.azure\.com|outlook\.office/i,
  )
  expect(html).not.toContain('Agentic infrastructure engineer')
})

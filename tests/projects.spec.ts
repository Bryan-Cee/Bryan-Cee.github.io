import { expect, test } from '@playwright/test'

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort())
})

test('the Work page separates hand-built, AI-assisted, and Microsoft projects', async ({
  page,
}) => {
  await page.goto('/projects/')
  const frontend = page.getByRole('region', { name: 'Frontend products' })
  const ai = page.getByRole('region', { name: 'Built with AI' })
  const platform = page.getByRole('region', { name: 'Developer platforms' })

  await expect(frontend.locator('h3')).toHaveText(['Finexapp'])
  await expect(ai.locator('h3')).toHaveText([
    'RareDraw',
    'DevKit',
    'Travel FX',
    'TypeScript semver detector',
  ])
  await expect(platform.locator('h3')).toHaveText([
    'Independent build checks',
    'A careful test runner migration',
  ])
  await expect(page.locator('.work-section h3')).toHaveCount(7)
  await expect(ai).toContainText('not whether they use AI at runtime')

  await page.getByRole('link', { name: 'Built with AI', exact: true }).click()
  await expect(page).toHaveURL(/\/projects\/#built-with-ai$/)
  await expect(ai.getByRole('heading', { level: 2 })).toBeInViewport()
})

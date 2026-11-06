import { expect, test } from '@playwright/test'

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort())
})

for (const { name, viewport, placement } of [
  {
    name: 'desktop',
    viewport: { width: 1440, height: 900 },
    placement: 'beside',
  },
  {
    name: 'mobile',
    viewport: { width: 390, height: 844 },
    placement: 'below',
  },
]) {
  test(`the ${name} homepage shows the portrait ${placement} the introduction`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport)
    await page.goto('/')
    const hero = page.locator('.hero')
    const portrait = hero.getByRole('img', {
      name: 'Brian Cheruiyot, also known as Bryce Cee',
    })
    await expect(portrait).toHaveAttribute(
      'src',
      '/static/images/bryce-portrait.webp',
    )
    await expect
      .poll(() =>
        portrait.evaluate(
          (image) =>
            image instanceof HTMLImageElement &&
            image.complete &&
            image.naturalWidth > 0,
        ),
      )
      .toBe(true)
    const photo = await portrait.boundingBox()
    const introduction = await hero.locator('.hero-copy').boundingBox()
    if (!photo || !introduction) throw new Error('Hero content is not laid out')
    if (placement === 'below') {
      expect(photo.y).toBeGreaterThanOrEqual(
        introduction.y + introduction.height,
      )
      await portrait.scrollIntoViewIfNeeded()
    } else {
      expect(photo.x).toBeGreaterThanOrEqual(
        introduction.x + introduction.width,
      )
      expect(
        Math.min(photo.y + photo.height, introduction.y + introduction.height) -
          Math.max(photo.y, introduction.y),
      ).toBeGreaterThan(0)
    }
    await expect(portrait).toBeInViewport({ ratio: 0.99 })
    await expect(hero.getByRole('link', { name: /RareDraw/ })).toHaveCount(0)
    await hero.getByRole('link', { name: 'About me', exact: true }).click()
    await expect(page).toHaveURL('/about/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Brian Cheruiyot',
    )
  })
}

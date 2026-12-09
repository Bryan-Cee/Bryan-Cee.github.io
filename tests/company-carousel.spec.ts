import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('five self-hosted logos replace the stats without buttons or duplicate work details', async ({
  page,
}) => {
  await page.goto('/');
  const carousel = page.getByRole('region', { name: "Where I've worked" });
  await expect(page.locator('.stats')).toHaveCount(0);
  await expect(carousel.locator('[data-company-slide]')).toHaveCount(5);
  await expect(carousel.getByRole('img')).toHaveCount(5);
  await expect(
    carousel.locator('[popover], [popovertarget], [title]'),
  ).toHaveCount(0);
  await expect(carousel.locator('[data-company-track] button')).toHaveCount(0);
  await expect(carousel.getByText('4,000+ package monorepo')).toHaveCount(0);
  await expect(page.locator('#experience')).toContainText(
    '4,000+ package monorepo',
  );
  await expect(page.locator('#experience')).toContainText('Converge');

  const images = await carousel
    .locator('.company-logo__mark')
    .evaluateAll(async (elements) =>
      Promise.all(
        elements.map(async (element) => {
          const source = getComputedStyle(element).maskImage.match(
            /url\(["']?(.*?)["']?\)/,
          )![1];
          const image = new Image();
          image.src = source;
          await image.decode();
          return {
            local: new URL(image.src).origin === location.origin,
            loaded: image.naturalWidth > 0 && image.naturalHeight > 0,
          };
        }),
      ),
    );
  expect(images.every((image) => image.local && image.loaded)).toBe(true);
  expect(
    await carousel
      .locator('.company-logo__color img')
      .evaluateAll(async (images) => {
        await Promise.all(
          images.map((image) => (image as HTMLImageElement).decode()),
        );
        return images.every(
          (image) => (image as HTMLImageElement).naturalWidth > 0,
        );
      }),
  ).toBe(true);
});

test('the logo track spans the viewport without page overflow', async ({
  page,
}) => {
  await page.goto('/');
  for (const width of [1440, 1280, 375, 320, 300]) {
    await page.setViewportSize({ width, height: 900 });
    const bounds = await page.locator('[data-company-track]').boundingBox();
    expect(bounds!.x).toBeCloseTo(0, 0);
    expect(bounds!.width).toBeCloseTo(width, 0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test('grey logos reveal brand artwork only on hover, without tiles in either theme', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (theme) =>
        document
          .querySelector('meta[name="color-scheme"]')!
          .setAttribute('content', theme),
      theme,
    );
    for (const logo of await carousel.getByRole('img').all()) {
      await logo.scrollIntoViewIfNeeded();
      await page.mouse.move(1, 1);
      const mark = logo.locator('.company-logo__mark');
      const artwork = logo.locator('.company-logo__color');
      await expect(mark).toHaveCSS('opacity', '1');
      await expect(artwork).toHaveCSS('opacity', '0');
      const style = await logo.evaluate((element) => {
        const style = getComputedStyle(element);
        const mark = getComputedStyle(
          element.querySelector('.company-logo__mark')!,
        );
        return {
          background: style.backgroundColor,
          border: style.borderTopWidth,
          shadow: style.boxShadow,
          grey: mark.backgroundColor,
          color: style.color,
          cursor: style.cursor,
        };
      });
      expect(style.background).toBe('rgba(0, 0, 0, 0)');
      expect(style.border).toBe('0px');
      expect(style.shadow).toBe('none');
      expect(style.grey).toBe(style.color);
      expect(style.cursor).not.toBe('pointer');
      const channels = style.grey.match(/\d+/g)!.map(Number);
      expect(Math.max(...channels) - Math.min(...channels)).toBeLessThan(30);
      await logo.hover();
      await expect(mark).toHaveCSS('opacity', '0');
      await expect(artwork).toHaveCSS('opacity', '1');
      await expect(page.getByRole('tooltip')).toHaveCount(0);
      const fills = await artwork
        .locator('svg path')
        .evaluateAll((paths) =>
          paths.map((path) => getComputedStyle(path).fill),
        );
      if ((await logo.getAttribute('aria-label')) === 'RemoteMore') {
        expect(fills).toContain('rgb(16, 184, 239)');
      }
      if (fills.length) {
        expect(fills).toContain(
          await artwork.evaluate((element) => getComputedStyle(element).color),
        );
      }
      await page.mouse.move(1, 1);
      await expect(mark).toHaveCSS('opacity', '1');
      await expect(artwork).toHaveCSS('opacity', '0');
    }
  }
});

test('hover stops motion and leaving resumes without showing work details', async ({
  page,
}) => {
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  const slide = carousel.locator('[data-company-slide]').first();
  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(1, 1);
  await expect(carousel).toHaveAttribute('data-playing', 'true');
  const time = await slide.evaluate((element) =>
    Number(element.getAnimations()[0].currentTime),
  );
  await expect
    .poll(() =>
      slide.evaluate((element) =>
        Number(element.getAnimations()[0].currentTime),
      ),
    )
    .toBeGreaterThan(time + 100);
  await carousel.hover();
  await expect(carousel).toHaveAttribute('data-playing', 'false');
  await expect
    .poll(() =>
      slide.evaluate((element) =>
        element
          .getAnimations()
          .every(
            (animation) =>
              !animation.pending && animation.playState === 'paused',
          ),
      ),
    )
    .toBe(true);
  const stopped = await slide.evaluate((element) =>
    Number(element.getAnimations()[0].currentTime),
  );
  await page.waitForTimeout(180);
  expect(
    await slide.evaluate((element) =>
      Number(element.getAnimations()[0].currentTime),
    ),
  ).toBe(stopped);
  await expect(
    carousel.locator('.company-details, .company-logo__info'),
  ).toHaveCount(0);
  await page.mouse.move(1, 1);
  await expect(carousel).toHaveAttribute('data-playing', 'true');
});

test('explicit pause persists after hover and off-screen animation stops', async ({
  page,
}) => {
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  await carousel.scrollIntoViewIfNeeded();
  await carousel.getByRole('button', { name: 'Pause logo animation' }).click();
  await page.mouse.move(1, 1);
  await expect(carousel).toHaveAttribute('data-playing', 'false');
  await carousel.getByRole('button', { name: 'Play logo animation' }).click();
  await page.mouse.move(1, 1);
  await expect(carousel).toHaveAttribute('data-playing', 'true');
  await page.locator('#contact').scrollIntoViewIfNeeded();
  await expect(carousel).toHaveAttribute('data-playing', 'false');
});

test('keyboard focus stops motion and allows native horizontal scrolling', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  const track = carousel.getByRole('group', { name: 'Companies', exact: true });
  await carousel.scrollIntoViewIfNeeded();
  await page.keyboard.press('Tab');
  await track.focus();
  await expect(track).toBeFocused();
  await expect(carousel).toHaveAttribute('data-mode', 'browse');
  await expect(carousel).toHaveAttribute('data-playing', 'false');
  await page.keyboard.press('ArrowRight');
  await expect
    .poll(() => track.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
  await expect(track).toBeFocused();
  await expect(
    carousel.getByRole('img', { name: 'Andela', exact: true }),
  ).toHaveCount(1);
});

test('reduced motion stays static and updates when the preference changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  await carousel.scrollIntoViewIfNeeded();
  await expect(carousel).toHaveAttribute('data-mode', 'browse');
  await expect(carousel.locator('[data-company-pause]')).toBeHidden();
  expect(
    await carousel
      .locator('[data-company-slide]')
      .evaluateAll(
        (slides) => slides.flatMap((slide) => slide.getAnimations()).length,
      ),
  ).toBe(0);
  await page.mouse.move(1, 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(carousel).toHaveAttribute('data-playing', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(carousel).toHaveAttribute('data-playing', 'false');
});

test('navigation reaches edge logos and wraps when several companies fit in the viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const carousel = page.locator('[data-company-carousel]');
  await carousel.scrollIntoViewIfNeeded();
  const next = carousel.getByRole('button', { name: 'Next company' });
  for (const company of [
    'RemoteMore, 3 of 5',
    'Techno Brain Group, 4 of 5',
    'Andela, 5 of 5',
    'Microsoft, 1 of 5',
  ]) {
    await next.click();
    await expect(carousel.getByRole('status')).toContainText(company);
  }
});

test.describe('touch', () => {
  test.use({ hasTouch: true });

  test('the native strip scrolls without making logos into controls', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const carousel = page.locator('[data-company-carousel]');
    const track = carousel.locator('[data-company-track]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel).toHaveAttribute('data-mode', 'browse');
    await expect(carousel.locator('[data-company-pause]')).toBeHidden();
    await carousel.getByRole('img', { name: 'Microsoft', exact: true }).tap();
    await expect(page.getByRole('tooltip')).toHaveCount(0);
    await carousel
      .getByRole('img', { name: 'Andela', exact: true })
      .scrollIntoViewIfNeeded();
    expect(
      await track.evaluate((element) => element.scrollLeft),
    ).toBeGreaterThan(0);
  });

  test('company controls handle rapid navigation and wrap without scrolling the page', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const carousel = page.locator('[data-company-carousel]');
    await carousel.scrollIntoViewIfNeeded();
    const next = carousel.getByRole('button', { name: 'Next company' });
    const y = await page.evaluate(() => scrollY);
    await next.dblclick();
    await expect(carousel.getByRole('status')).toContainText(
      'RemoteMore, 3 of 5',
    );
    await next.click();
    await next.click();
    await expect(carousel.getByRole('status')).toContainText('Andela, 5 of 5');
    await next.click();
    await expect(carousel.getByRole('status')).toContainText(
      'Microsoft, 1 of 5',
    );
    await carousel.getByRole('button', { name: 'Previous company' }).click();
    await expect(carousel.getByRole('status')).toContainText('Andela, 5 of 5');
    expect(await page.evaluate(() => scrollY)).toBeCloseTo(y, 0);
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('logos and native scrolling remain usable without tooltips', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const carousel = page.locator('[data-company-carousel]');
    await carousel.scrollIntoViewIfNeeded();
    await expect(carousel.locator('[data-company-controls]')).toBeHidden();
    const andela = carousel.getByRole('img', { name: 'Andela', exact: true });
    await andela.scrollIntoViewIfNeeded();
    await andela.hover();
    await expect(andela.locator('.company-logo__color')).toHaveCSS(
      'opacity',
      '1',
    );
    await expect(
      carousel.locator('[popover], [data-company-track] button'),
    ).toHaveCount(0);
    await expect(page.locator('#experience')).toContainText('Converge');
  });
});

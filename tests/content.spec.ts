import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('Content opens from the portfolio and blog with an active navigation link', async ({
  page,
}) => {
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.click();
    if (path === '/')
      await page.getByRole('button', { name: 'Blog, videos & lab' }).click();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Videos & posts', exact: true })
      .click();
    await expect(page).toHaveURL(/\/content\/$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Learn developer tools and frontend craft with me.',
      }),
    ).toBeVisible();
    if (await menu.isVisible()) await menu.click();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(
      nav.getByRole('link', { name: 'Videos & posts', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
    await nav.getByRole('link', { name: 'Portfolio', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
  }
});

test('unreleased videos are coming-soon cards, with real channel destinations', async ({
  page,
}) => {
  await page.goto('/content/');
  await expect(
    page.getByRole('heading', { name: 'First video coming soon' }),
  ).toBeVisible();
  const cards = page
    .getByRole('region', { name: 'Latest videos' })
    .getByRole('article');
  await expect(cards).toHaveCount(3);
  for (const card of await cards.all()) {
    await expect(card.getByText('Coming soon', { exact: true })).toBeVisible();
    await expect(card.getByRole('link')).toHaveCount(0);
    await expect(card.getByRole('button')).toHaveCount(0);
  }
  await expect(
    page.getByRole('link', { name: 'Subscribe on YouTube' }),
  ).toHaveAttribute('href', 'https://www.youtube.com/@bryce_cee');
  await expect(page.getByRole('link', { name: 'All videos' })).toHaveAttribute(
    'href',
    'https://www.youtube.com/@bryce_cee/videos',
  );
  await expect(page.getByRole('link', { name: 'Follow on X' })).toHaveAttribute(
    'href',
    'https://x.com/cee_bryce',
  );
  await expect(page.locator('a[href*="[HANDLE]"]')).toHaveCount(0);
});

test.describe('content without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('recent published posts and the reading banner navigate to the blog', async ({
    page,
  }) => {
    await page.goto('/content/');
    const posts = page.getByRole('region', { name: 'Recent posts' });
    await expect(posts.locator('a[href="/blog/jest-to-vitest/"]')).toHaveCount(
      0,
    );
    await posts
      .getByRole('link', {
        name: "Read about Hello, world: why I'm starting this blog",
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
    await expect(page.locator('.prose h2')).toHaveCount(2);
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Videos & posts', exact: true })
      .click();
    await page.getByRole('link', { name: 'Read the blog' }).click();
    await expect(page).toHaveURL(/\/blog\/$/);
  });
});

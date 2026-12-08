import { expect, test } from '@playwright/test';

const videos = [
  { id: 'kCHyPdytqH4', title: 'Postgres Indexes Explained' },
  {
    id: 'XuoFQx17F2c',
    title: 'Building an Agentic Memory System for GitHub Copilot: How it Works',
  },
];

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

test('both pages show published videos without contacting YouTube', async ({
  page,
  context,
}) => {
  const thirdPartyRequests: string[] = [];
  context.on('request', (request) => {
    if (
      /(^|\.)(youtube\.com|youtube-nocookie\.com|ytimg\.com|googlevideo\.com)$/.test(
        new URL(request.url()).hostname,
      )
    ) {
      thirdPartyRequests.push(request.url());
    }
  });
  for (const path of ['/', '/content/']) {
    await page.goto(path);
    const cards = page
      .getByRole('region', { name: 'Latest videos' })
      .getByRole('article');
    await expect(cards).toHaveCount(2);
    for (const [index, video] of videos.entries()) {
      const card = cards.nth(index);
      await expect(
        card.getByRole('heading', { name: video.title, exact: true }),
      ).toBeVisible();
      await expect(
        card.getByRole('button', { name: `Play ${video.title}`, exact: true }),
      ).toBeVisible();
      const image = card.locator('img');
      await image.scrollIntoViewIfNeeded();
      const dimensions = await image.evaluate(async (element) => {
        const image = element as HTMLImageElement;
        await image.decode();
        return { width: image.naturalWidth, height: image.naturalHeight };
      });
      expect(dimensions.width).toBeGreaterThan(0);
      expect(dimensions.height).toBeGreaterThan(0);
      await expect(image).toHaveAttribute('srcset', /480w.*960w.*1280w/);
    }
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(page.locator('.video-placeholder')).toHaveCount(0);
    expect(thirdPartyRequests).toEqual([]);
  }
  const featured = page.getByRole('region', {
    name: 'Postgres Indexes Explained',
    exact: true,
  });
  await expect(
    featured.getByRole('button', { name: 'Play Postgres Indexes Explained' }),
  ).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Coming soon');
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

test('keyboard activation loads only the selected inline player and preserves its space', async ({
  page,
  context,
}) => {
  const embedRequests: string[] = [];
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) => {
    embedRequests.push(route.request().url());
    return route.fulfill({
      contentType: 'text/html',
      body: '<title>YouTube player</title><button>Video controls</button>',
    });
  });
  for (const path of ['/', '/content/']) {
    await page.goto(path);
    embedRequests.length = 0;
    const cards = page
      .getByRole('region', { name: 'Latest videos' })
      .getByRole('article');
    for (const [index, video] of videos.entries()) {
      const card = cards.nth(index);
      const player = card.locator('[data-video-player]');
      const before = await player.boundingBox();
      const play = card.getByRole('button', {
        name: `Play ${video.title}`,
        exact: true,
      });
      await play.focus();
      await play.press(index === 0 ? 'Enter' : 'Space');
      const frame = player.locator('iframe');
      await expect(frame).toHaveAttribute(
        'title',
        `${video.title} video player`,
      );
      await expect(frame).toHaveAttribute(
        'src',
        `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`,
      );
      await expect(frame).toHaveAttribute(
        'referrerpolicy',
        'strict-origin-when-cross-origin',
      );
      await expect(frame).toHaveAttribute('allowfullscreen', '');
      await expect(frame).toBeFocused();
      await expect(play).toHaveCount(0);
      await expect(page.locator('iframe')).toHaveCount(index + 1);
      await expect.poll(() => embedRequests.length).toBe(index + 1);
      await expect(card.getByRole('link')).toHaveAttribute(
        'href',
        `https://www.youtube.com/watch?v=${video.id}`,
      );
      const after = await player.boundingBox();
      expect(after!.height).toBeCloseTo(before!.height, 0);
      expect(new URL(page.url()).pathname).toBe(path);
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test('the YouTube link stays available if the embedded player is blocked', async ({
  page,
  context,
}) => {
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.abort(),
  );
  await page.goto('/content/');
  const featured = page.getByRole('region', {
    name: 'Postgres Indexes Explained',
    exact: true,
  });
  await featured
    .getByRole('button', { name: 'Play Postgres Indexes Explained' })
    .click();
  await expect(featured.locator('iframe')).toHaveCount(1);
  await expect(
    featured.getByRole('link', { name: /^Watch on YouTube/ }),
  ).toBeVisible();
});

test.describe('content without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('video thumbnails retain usable YouTube links without play buttons', async ({
    page,
  }) => {
    for (const path of ['/', '/content/']) {
      await page.goto(path);
      const cards = page
        .getByRole('region', { name: 'Latest videos' })
        .getByRole('article');
      await expect(cards).toHaveCount(2);
      for (const [index, video] of videos.entries()) {
        const card = cards.nth(index);
        const link = card.getByRole('link', { name: /^Watch on YouTube/ });
        await expect(link).toBeVisible();
        await expect(link).toHaveAttribute(
          'href',
          `https://www.youtube.com/watch?v=${video.id}`,
        );
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(card.getByRole('button')).toHaveCount(0);
      }
      await expect(page.locator('iframe')).toHaveCount(0);
    }
  });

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

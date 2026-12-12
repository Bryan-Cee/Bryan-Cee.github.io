import { expect, test } from '@playwright/test';

const videos = [
  { id: 'kCHyPdytqH4', title: 'Postgres Indexes Explained' },
  {
    id: '5g_KPD0Jik8',
    title: 'Almost 300\u00d7 Faster: Fixing a Slow Postgres Query',
    articleTitle:
      'Finding slow queries with EXPLAIN ANALYZE (and when to ask an AI)',
  },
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

test('one publishing destination opens from the portfolio and Lab', async ({
  page,
}) => {
  for (const path of ['/', '/lab/']) {
    await page.goto(path);
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.click();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Blog & videos', exact: true })
      .click();
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: "Tech, life, and everything I'm learning.",
      }),
    ).toBeVisible();
    if (await menu.isVisible()) await menu.click();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(
      nav.getByRole('link', { name: 'Blog & videos', exact: true }),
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
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    const cards = page.locator('[data-publication]:has([data-video-id])');
    await expect(cards).toHaveCount(videos.length);
    for (const [index, video] of videos.entries()) {
      const card = cards.nth(index);
      await expect(
        card.getByRole('heading', {
          name: video.articleTitle ?? video.title,
          exact: true,
        }),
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
  const featured = page.getByRole('article', {
    name: 'Postgres Indexes Explained',
    exact: true,
  });
  await expect(
    featured.getByRole('button', { name: 'Play Postgres Indexes Explained' }),
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Subscribe on YouTube' }),
  ).toHaveAttribute('href', 'https://www.youtube.com/@bryce_cee');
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
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    embedRequests.length = 0;
    const cards = page.locator('[data-publication]:has([data-video-id])');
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
      await expect(
        card.getByRole('link', { name: /^Watch on YouTube/ }),
      ).toHaveAttribute('href', `https://www.youtube.com/watch?v=${video.id}`);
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

test('the query article and video share one entry and play on the article', async ({
  page,
  context,
}) => {
  const video = videos[1];
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }),
  );
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    const card = page.getByRole('article', {
      name: video.articleTitle,
      exact: true,
    });
    await expect(card).toHaveCount(1);
    await expect(
      card.getByText('Article & video', { exact: true }),
    ).toBeVisible();
    await expect(
      card.getByRole('link', { name: /^Read about/ }),
    ).toHaveAttribute('href', '/blog/explain-analyze/');
    await expect(
      card.getByRole('link', { name: /^Watch on YouTube/ }),
    ).toHaveAttribute('href', `https://www.youtube.com/watch?v=${video.id}`);
    if (path === '/blog/') {
      const formats = page.getByRole('group', { name: 'Filter by format' });
      for (const format of ['Read', 'Watch']) {
        await formats
          .getByRole('button', { name: format, exact: true })
          .click();
        await expect(card).toBeVisible();
      }
    }
  }
  await page
    .getByRole('link', { name: /^Read about Finding slow queries/ })
    .click();
  await expect(page).toHaveURL(/\/blog\/explain-analyze\/$/);
  const player = page.getByRole('region', { name: 'Watch this story' });
  await expect(player.locator('iframe')).toHaveCount(0);
  await player.getByRole('button', { name: `Play ${video.title}` }).click();
  await expect(player.locator('iframe')).toHaveAttribute(
    'src',
    `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0`,
  );
});

test('the YouTube link stays available if the embedded player is blocked', async ({
  page,
  context,
}) => {
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.abort(),
  );
  await page.goto('/blog/');
  const featured = page.getByRole('article', {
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

test('topic and format filters intersect, stop hidden players and allow replay', async ({
  page,
  context,
}) => {
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }),
  );
  await page.goto('/blog/');
  const formats = page.getByRole('group', { name: 'Filter by format' });
  const topics = page.getByRole('group', { name: 'Filter by topic' });
  const card = page.getByRole('article', {
    name: videos[0].title,
    exact: true,
  });
  await card.getByRole('button', { name: `Play ${videos[0].title}` }).click();
  await expect(card.locator('iframe')).toHaveCount(1);
  await formats.getByRole('button', { name: 'Read', exact: true }).click();
  await expect(
    formats.getByRole('button', { name: 'Read', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(card).toBeHidden();
  await expect(page.locator('iframe')).toHaveCount(0);
  await expect(page.getByRole('status')).toHaveText('2 entries shown.');
  await formats.getByRole('button', { name: 'Watch', exact: true }).click();
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: `Play ${videos[0].title}` }).click();
  await expect(card.locator('iframe')).toHaveCount(1);
  await topics
    .getByRole('button', { name: 'Life & learning', exact: true })
    .click();
  await expect(page.getByText('No entries match these filters.')).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('0 entries shown.');
  await expect(page.locator('iframe')).toHaveCount(0);
  await topics.getByRole('button', { name: 'All topics', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('3 entries shown.');
  await formats
    .getByRole('button', { name: 'All formats', exact: true })
    .click();
  await expect(page.getByRole('status')).toHaveText('4 entries shown.');
});

test('the keyboard view switch keeps focus and filters, with grid restored on reload', async ({
  page,
}) => {
  await page.goto('/blog/');
  const collection = page.locator('#publications');
  const view = page.locator('[data-publication-view]');
  const formats = page.getByRole('group', { name: 'Filter by format' });
  const topics = page.getByRole('group', { name: 'Filter by topic' });
  await expect(collection).toHaveAttribute('data-view', 'grid');
  await expect(view.locator('[data-view-icon]:not([hidden])')).toHaveAttribute(
    'data-view-icon',
    'list',
  );
  await view.focus();
  await view.press('Space');
  await expect(collection).toHaveAttribute('data-view', 'list');
  await expect(view).toHaveAccessibleName('Grid view');
  await expect(view.locator('[data-view-icon]:not([hidden])')).toHaveAttribute(
    'data-view-icon',
    'grid',
  );
  await expect(view).toBeFocused();
  await topics
    .getByRole('button', { name: 'Life & learning', exact: true })
    .click();
  await formats.getByRole('button', { name: 'Read', exact: true }).click();
  await expect(collection).toHaveAttribute('data-view', 'list');
  await expect(page.getByRole('status')).toHaveText('1 entry shown.');
  await view.focus();
  await view.press('Enter');
  await expect(collection).toHaveAttribute('data-view', 'grid');
  await expect(view).toHaveAccessibleName('List view');
  await expect(view.locator('[data-view-icon]:not([hidden])')).toHaveAttribute(
    'data-view-icon',
    'list',
  );
  await expect(view).toBeFocused();
  await expect(page.getByRole('status')).toHaveText('1 entry shown.');
  await expect(
    formats.getByRole('button', { name: 'Read', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await view.click();
  await page.reload();
  await expect(collection).toHaveAttribute('data-view', 'grid');
  await expect(view).toHaveAccessibleName('List view');
});

test('list rows are smaller than grid cards and retain Read and Watch actions', async ({
  page,
}) => {
  await page.goto('/blog/');
  const cards = page.locator('#publications .publication-card');
  const gridBoxes = await cards.evaluateAll((elements) =>
    elements.map((element) => element.getBoundingClientRect().height),
  );
  await page.getByRole('button', { name: 'List view', exact: true }).click();
  const rows = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const { x, y, width, height } = element.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
  for (const [index, row] of rows.entries()) {
    expect(row.height).toBeLessThan(gridBoxes[index] * 0.9);
    expect(row.x).toBeCloseTo(rows[0].x, 0);
    expect(row.width).toBeCloseTo(rows[0].width, 0);
    if (index > 0) {
      expect(row.y).toBeGreaterThanOrEqual(
        rows[index - 1].y + rows[index - 1].height,
      );
    }
  }
  await expect(
    page.getByRole('link', { name: /^Watch on YouTube/ }),
  ).toHaveCount(videos.length);
  await page
    .getByRole('link', {
      name: "Read about Hello, world: why I'm starting this blog",
    })
    .click();
  await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
});

test('masonry packs natural-height cards and responds to content, filters and viewport changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto('/blog/');
  const grid = page.locator('#publications');
  const cards = grid.locator('.publication-card');
  const order = await grid
    .locator('[data-publication]')
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute('data-publication')),
    );
  const excerpt = cards.first().locator('.publication-card__excerpt');
  const original = await excerpt.textContent();
  await excerpt.evaluate((element) => {
    element.textContent =
      'A longer article description with more to say. '.repeat(24);
  });
  const positions = () =>
    cards.evaluateAll((elements) =>
      elements.map((element) => {
        const { x, y, width, height, bottom } = element.getBoundingClientRect();
        return { x, y, width, height, bottom };
      }),
    );
  await expect
    .poll(async () => {
      const [long, short, next] = await positions();
      return (
        long.height > short.height + 100 &&
        Math.abs(next.x - short.x) < 1 &&
        next.y >= short.bottom &&
        next.y < long.bottom
      );
    })
    .toBe(true);

  await excerpt.evaluate((element, text) => {
    element.textContent = text;
  }, original);
  await expect
    .poll(async () => {
      const [first, second, third] = await positions();
      return Math.abs(first.x - third.x) < 1
        ? third.y >= first.bottom && third.y < second.bottom
        : Math.abs(second.x - third.x) < 1 &&
            third.y >= second.bottom &&
            third.y < first.bottom;
    })
    .toBe(true);

  await page
    .getByRole('button', { name: 'Life & learning', exact: true })
    .click();
  await expect
    .poll(async () => {
      const first = await cards.first().boundingBox();
      const collection = await grid.boundingBox();
      return Math.abs(first!.y - collection!.y);
    })
    .toBeLessThan(1);
  await page.getByRole('button', { name: 'All topics', exact: true }).click();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect
    .poll(async () => {
      const boxes = await positions();
      return boxes.every(
        (box, index) =>
          index === 0 ||
          (box.x === boxes[0].x && box.y >= boxes[index - 1].bottom),
      );
    })
    .toBe(true);
  expect(
    await grid
      .locator('[data-publication]')
      .evaluateAll((items) =>
        items.map((item) => item.getAttribute('data-publication')),
      ),
  ).toEqual(order);
});

test('list playback expands the player and switching layouts preserves it', async ({
  page,
  context,
}) => {
  const embeds: string[] = [];
  await context.route('https://www.youtube-nocookie.com/embed/**', (route) => {
    embeds.push(route.request().url());
    return route.fulfill({
      contentType: 'text/html',
      body: '<title>Player</title>',
    });
  });
  await page.goto('/blog/');
  const card = page.getByRole('article', {
    name: videos[0].title,
    exact: true,
  });
  const player = card.locator('[data-video-player]');
  const view = page.locator('[data-publication-view]');
  await view.click();
  const thumbnail = await player.boundingBox();
  await card.getByRole('button', { name: `Play ${videos[0].title}` }).click();
  const frame = player.locator('iframe');
  const original = await frame.elementHandle();
  await expect(frame).toBeFocused();
  const playing = await player.boundingBox();
  const row = await card.boundingBox();
  expect(playing!.width).toBeGreaterThan(thumbnail!.width * 2);
  expect(playing!.width).toBeGreaterThan(row!.width * 0.85);
  for (const layout of ['grid', 'list']) {
    await view.click();
    await expect(page.locator('#publications')).toHaveAttribute(
      'data-view',
      layout,
    );
    expect(await original!.evaluate((element) => element.isConnected)).toBe(
      true,
    );
  }
  await expect.poll(() => embeds.length).toBe(1);
  const formats = page.getByRole('group', { name: 'Filter by format' });
  await formats.getByRole('button', { name: 'Read', exact: true }).click();
  await expect(frame).toHaveCount(0);
  await formats.getByRole('button', { name: 'Watch', exact: true }).click();
  expect((await player.boundingBox())!.width).toBeCloseTo(thumbnail!.width, 0);
  await card.getByRole('button', { name: `Play ${videos[0].title}` }).click();
  await expect(frame).toBeFocused();
});

test.describe('content without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the published cover loads locally on cards and the article without JavaScript', async ({
    page,
    context,
  }) => {
    const externalImageRequests: string[] = [];
    context.on('request', (request) => {
      if (new URL(request.url()).hostname.endsWith('unsplash.com')) {
        externalImageRequests.push(request.url());
      }
    });
    for (const path of ['/', '/blog/']) {
      await page.goto(path);
      const card = page.getByRole('article', {
        name: "Hello, world: why I'm starting this blog",
        exact: true,
      });
      const cover = card.locator('.publication-card__cover');
      await cover.scrollIntoViewIfNeeded();
      await expect(cover).toHaveAttribute('srcset', /480w.*960w.*1600w/);
      await cover.evaluate((image: HTMLImageElement) => image.decode());
      const bounds = await cover.boundingBox();
      expect(bounds!.width / bounds!.height).toBeCloseTo(16 / 9, 1);
      await expect(cover).toHaveAttribute('loading', 'lazy');
    }

    await page.goto('/blog/hello-world/');
    const cover = page.getByRole('img', {
      name: 'An open notebook, pens, coffee and a plant on a wooden desk.',
    });
    await expect(cover).toBeVisible();
    await cover.evaluate((image: HTMLImageElement) => image.decode());
    await expect(cover).toHaveAttribute('fetchpriority', 'high');
    await expect(cover).toHaveAttribute('loading', 'eager');
    await expect(cover).toHaveAttribute('srcset', /480w.*960w.*1600w/);
    await expect(page.locator('.cover-credit')).toHaveText(
      'Photo: Kelly Sikkema / Unsplash',
    );
    expect(externalImageRequests).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(page.viewportSize()!.width);
  });

  test('video thumbnails retain usable YouTube links without play buttons', async ({
    page,
  }) => {
    for (const path of ['/', '/blog/']) {
      await page.goto(path);
      const cards = page.locator('[data-publication]:has([data-video-id])');
      await expect(cards).toHaveCount(videos.length);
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
    await page.goto('/blog/explain-analyze/');
    const player = page.getByRole('region', { name: 'Watch this story' });
    await expect(
      player.getByRole('link', { name: /^Watch on YouTube/ }),
    ).toHaveAttribute('href', 'https://www.youtube.com/watch?v=5g_KPD0Jik8');
    await expect(player.getByRole('button')).toHaveCount(0);
    await expect(player.locator('iframe')).toHaveCount(0);
  });

  test('the old content address redirects without JavaScript and native article links still work', async ({
    page,
  }) => {
    await page.goto('/content/');
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://iamcee.com/blog/',
    );
    await expect(
      page.getByRole('group', { name: 'Filter by format' }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('button', { name: 'List view', exact: true }),
    ).toHaveCount(0);
    await expect(page.locator('#publications')).toHaveAttribute(
      'data-view',
      'grid',
    );
    await expect(page.locator('a[href="/blog/jest-to-vitest/"]')).toHaveCount(
      0,
    );
    await page
      .getByRole('link', {
        name: "Read about Hello, world: why I'm starting this blog",
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
    await expect(page.locator('.prose h2')).toHaveCount(2);
    await page.locator('.back').click();
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(
      page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'The Lab', exact: true }),
    ).toHaveAttribute('href', '/lab/');
  });
});

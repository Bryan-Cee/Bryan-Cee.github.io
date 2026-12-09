import { expect, test } from '@playwright/test';

const engineUrl =
  'https://cdn.jsdelivr.net/npm/@electric-sql/pglite@0.6.1/dist/index.js';

const engineStub = `
export class PGlite {
  static async create() {
    return {
      async exec(sql) {
        if (sql === 'broken') throw new Error('Example SQL error');
        if (sql.includes('delayed')) await new Promise(resolve => setTimeout(resolve, 150));
        if (sql.startsWith('SELECT')) {
          return [{
            fields: [{ name: 'answer' }],
            rows: [{ answer: sql.includes('unsafe') ? '<img src=x onerror=alert(1)>' : 42 }]
          }];
        }
        return [];
      }
    };
  }
}
`;

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('ordinary pages do not load the playground runtime', async ({ page }) => {
  for (const path of ['/', '/blog/', '/blog/hello-world/']) {
    await page.goto(path);
    await expect(
      page.locator('script[src="/scripts/explain-playground.js"]'),
    ).toHaveCount(0);
  }
});

test('the published article is discoverable and loads its playground without downloading Postgres', async ({
  page,
  context,
}) => {
  const title =
    'Finding slow queries with EXPLAIN ANALYZE (and when to ask an AI)';
  const downloads: string[] = [];
  context.on('request', (request) => {
    if (request.url().includes('pglite')) downloads.push(request.url());
  });
  for (const path of ['/', '/blog/']) {
    await page.goto(path);
    const card = page.getByRole('article', { name: title, exact: true });
    await expect(card).toBeVisible();
    await expect(
      card.getByRole('link', { name: `Read about ${title}`, exact: true }),
    ).toHaveAttribute('href', '/blog/explain-analyze/');
  }
  await page
    .getByRole('link', { name: `Read about ${title}`, exact: true })
    .click();
  await expect(page).toHaveURL(/\/blog\/explain-analyze\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://iamcee.com/blog/explain-analyze/',
  );
  await expect(page.locator('.article-meta')).not.toContainText('DRAFT');
  await expect(
    page.getByRole('button', { name: 'Start playground', exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('textbox', { name: 'SQL to run' }).first(),
  ).toHaveValue(/EXPLAIN \(ANALYZE, BUFFERS\)/);
  await page
    .locator('img.cover')
    .evaluate((image: HTMLImageElement) => image.decode());
  const seed = page.locator('a[href="/examples/explain-analyze/seed.sql"]');
  await expect(seed).toBeVisible();
  const response = await page.request.get((await seed.getAttribute('href'))!);
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('CREATE TABLE');
  expect(downloads).toEqual([]);
});

test.describe('playground controls', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/blog/hello-world/');
    await page.evaluate(() => {
      Object.assign(window, {
        EXPLAIN_PLAYGROUND: {
          sizes: [{ rows: 20, label: 'Test dataset' }],
          chunk: 10,
        },
      });
      document.querySelector('.prose')!.innerHTML = `
        <pg-playground></pg-playground>
        <pre><code>SELECT 42;</code></pre>
        <p><pg-run></pg-run></p>`;
    });
  });

  test('enhances SQL without downloading Postgres and follows the selected theme', async ({
    page,
    context,
  }) => {
    const downloads: string[] = [];
    context.on('request', (request) => {
      if (request.url().includes('pglite')) downloads.push(request.url());
    });
    await page.addScriptTag({
      type: 'module',
      url: '/scripts/explain-playground.js',
    });
    await expect(page.getByRole('textbox', { name: 'SQL to run' })).toHaveValue(
      'SELECT 42;',
    );
    await expect(page.locator('.prose pre')).toBeHidden();
    expect(downloads).toEqual([]);
    await page.emulateMedia({ colorScheme: 'dark' });
    for (const theme of ['light', 'dark']) {
      await page.evaluate((theme) => {
        document
          .querySelector('meta[name="color-scheme"]')!
          .setAttribute('content', theme);
      }, theme);
      const colors = await page.evaluate(() => ({
        page: getComputedStyle(document.body).color,
        playground: getComputedStyle(document.querySelector('.pgp')!).color,
      }));
      expect(colors.playground).toBe(colors.page);
      const selection = await page
        .getByRole('textbox', { name: 'SQL to run' })
        .evaluate((element) => {
          const style = getComputedStyle(element, '::selection');
          return {
            color: style.color,
            background: style.backgroundColor,
          };
        });
      expect(selection).toEqual({
        color: 'rgb(14, 17, 22)',
        background: 'rgb(233, 162, 59)',
      });
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });

  test('runs through the worker, escapes results, recovers from SQL errors and resets', async ({
    page,
    context,
  }) => {
    await context.route(engineUrl, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: engineStub }),
    );
    await page.addScriptTag({
      type: 'module',
      url: '/scripts/explain-playground.js',
    });
    const editor = page.getByRole('textbox', { name: 'SQL to run' });
    const run = page
      .locator('pg-run')
      .getByRole('button', { name: 'Run', exact: true });
    await run.click();
    const results = page.getByRole('region', { name: 'Query results' });
    await expect(results.getByRole('cell')).toHaveText('42');
    await expect(page.locator('.pgp-status')).toContainText('Ready: 20 orders');

    await editor.fill('SELECT unsafe');
    await editor.press('Control+Enter');
    await expect(results).toContainText('<img src=x onerror=alert(1)>');
    await expect(results.locator('img')).toHaveCount(0);
    await editor.fill('broken');
    await run.click();
    await expect(results).toContainText('Example SQL error');
    await expect(run).toBeEnabled();

    await page.getByRole('button', { name: 'Undo my edits' }).click();
    await expect(editor).toHaveValue('SELECT 42;');
    await run.click();
    await expect(results.getByRole('cell')).toHaveText('42');
    await editor.fill('SELECT delayed');
    await run.click();
    await expect(run).toBeDisabled();
    await page.getByRole('button', { name: 'Reset database' }).click();
    await expect(results).toBeEmpty();
    await expect(page.locator('.pgp-status')).toContainText('Ready: 20 orders');
    await expect(editor).toHaveValue('SELECT delayed');
    await run.click();
    await expect(results.getByRole('cell')).toHaveText('42');
  });

  test('offers a retry after the engine download fails', async ({
    page,
    context,
  }) => {
    await context.route(engineUrl, (route) => route.abort());
    await page.addScriptTag({
      type: 'module',
      url: '/scripts/explain-playground.js',
    });
    await page.getByRole('button', { name: 'Start playground' }).click();
    await expect(page.locator('.pgp-status')).toContainText(
      'Could not start the playground',
    );
    await context.unroute(engineUrl);
    await context.route(engineUrl, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: engineStub }),
    );
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.locator('.pgp-status')).toContainText('Ready: 20 orders');
  });
});

import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://cloud.umami.is/**', (route) => route.abort());
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('production pages load the previous Umami tracker without a hostname filter', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/blog/hello-world/']) {
    const trackerRequest = page.waitForRequest(
      'https://cloud.umami.is/script.js',
    );
    await page.goto(path);
    await trackerRequest;
    const tracker = page.locator(
      'script[src="https://cloud.umami.is/script.js"]',
    );
    await expect(tracker).toHaveCount(1);
    await expect(tracker).toHaveAttribute(
      'data-website-id',
      '71252371-26d9-4dd5-85c7-551f3c225d86',
    );
    expect(await tracker.getAttribute('data-domains')).toBeNull();
  }
});

test('portfolio links navigate to sections and the new blog', async ({
  page,
}) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator('#work')).toBeInViewport();
  await nav.getByRole('link', { name: 'Blog', exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(
    nav.getByRole('link', { name: 'Blog', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
});

test('topic filters hide posts and restore the featured post', async ({
  page,
}) => {
  await page.goto('/blog/');
  const featured = page.locator('.featured');
  await expect(featured).toBeVisible();
  await page
    .getByRole('button', { name: 'Developer tools', exact: true })
    .click();
  await expect(featured).toBeHidden();
  await expect(page.getByText('No posts in this topic yet.')).toBeVisible();
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(featured).toBeVisible();
  await expect(page.getByText('No posts in this topic yet.')).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'All', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('external web links open new tabs while internal and email links do not', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/blog/hello-world/']) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((anchors) =>
      anchors.map((anchor) => {
        const link = anchor as HTMLAnchorElement;
        const url = new URL(link.href);
        return {
          href: link.getAttribute('href'),
          external:
            ['http:', 'https:'].includes(url.protocol) &&
            url.origin !== window.location.origin &&
            url.origin !== 'https://iamcee.com',
          target: link.getAttribute('target'),
          rel: [...link.relList],
        };
      }),
    );
    expect(
      links.some((link) => link.external),
      path,
    ).toBe(true);
    for (const link of links) {
      if (link.external) {
        expect(link.target, link.href ?? path).toBe('_blank');
        expect(link.rel, link.href ?? path).toEqual(
          expect.arrayContaining(['noopener', 'noreferrer']),
        );
      } else {
        expect(link.target, link.href ?? path).toBeNull();
      }
    }
  }
});

test('an external link opens a separate tab without access to the portfolio', async ({
  page,
  context,
}) => {
  await context.route('https://github.com/Bryan-Cee', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<title>External destination</title>',
    }),
  );
  await page.goto('/');
  const originalUrl = page.url();
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'GitHub', exact: true }).first().click();
  const popup = await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL('https://github.com/Bryan-Cee');
  expect(await popup.evaluate(() => window.opener)).toBeNull();
  expect(page.url()).toBe(originalUrl);
  await popup.close();
});

test('published Markdown renders and links back to the portfolio', async ({
  page,
}) => {
  await page.goto('/blog/');
  await page.locator('.featured').getByRole('link').click();
  await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
  await expect(page.locator('.prose h2')).toHaveCount(2);
  await expect(page.locator('.prose blockquote')).toBeVisible();
  await page
    .locator('.prose')
    .getByRole('link', { name: 'get in touch' })
    .click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator('#contact')).toBeInViewport();
});

test('newsletter shows coming soon instead of accepting email addresses', async ({
  page,
}) => {
  await page.goto('/blog/');
  const newsletter = page.locator('#subscribe');
  await expect(
    newsletter.getByText('Newsletter coming soon.', { exact: false }),
  ).toBeVisible();
  await expect(newsletter.getByRole('textbox')).toHaveCount(0);
  await expect(
    newsletter.getByRole('button', { name: 'Subscribe' }),
  ).toHaveCount(0);
});

test('production excludes drafts, templates, and previous-version routes', async ({
  page,
}) => {
  await page.goto('/blog/');
  await expect(page.locator('a[href="/blog/jest-to-vitest/"]')).toHaveCount(0);
  for (const path of [
    '/blog/jest-to-vitest/',
    '/blog/_template/',
    '/writing/',
    '/resume/',
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test('long contact addresses wrap without overflowing narrow screens', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto('/');
  const email = page.locator('#contact a[href^="mailto:"]');
  await email.evaluate((link) => {
    link.textContent = 'averylongportfoliocontactaddress@example.com';
  });
  await expect(email).toBeVisible();
  const layout = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.clientWidth);
});

test('pages use the production domain and fit narrow screens', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/blog/hello-world/']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://iamcee.com${path}`,
    );
    for (const width of [320, 300]) {
      await page.setViewportSize({ width, height: 812 });
      const layout = await page.evaluate(() => {
        const clientWidth = document.documentElement.clientWidth;
        return {
          clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          overflowingElements: [...document.querySelectorAll('body *')]
            .filter((element) => {
              const box = element.getBoundingClientRect();
              return box.width > 0 && box.right > clientWidth;
            })
            .map((element) => ({
              tag: element.tagName,
              className: element.getAttribute('class'),
              right: element.getBoundingClientRect().right,
              width: element.getBoundingClientRect().width,
              font: getComputedStyle(element).fontFamily,
              text: element.textContent?.trim().slice(0, 80),
            })),
        };
      });
      expect(
        layout.scrollWidth,
        `${path} overflows at ${width}px: ${JSON.stringify(layout)}`,
      ).toBeLessThanOrEqual(layout.clientWidth);
    }
  }
});

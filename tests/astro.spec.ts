import { expect, test } from '@playwright/test';
import { site } from '../src/data/site';

test.beforeEach(async ({ page }) => {
  await page.route('https://cloud.umami.is/**', (route) => route.abort());
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('branding and personal names stay distinct on published pages', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
    await page.goto(path);
    await expect(page).toHaveTitle(/Bryce Cee/);
    await expect(page.locator('.footer')).toContainText('Brian Cheruiyot');
    await expect(page.locator('body')).not.toContainText('Bryce Cheruiyot');
    if (path === '/') {
      await expect(page.locator('.portrait figcaption')).toHaveText(
        /^Brian Cheruiyot\s+\u2014\s+Bryce Cee$/,
      );
    }
    if (path === '/blog/hello-world/') {
      await expect(page.locator('.author__name')).toHaveText('Brian Cheruiyot');
    }
  }
});

test.describe('portrait', () => {
  test.use({ javaScriptEnabled: false });

  test('the added portrait renders in the hero without JavaScript', async ({
    page,
  }) => {
    const imageResponse = page.waitForResponse('**/images/portrait.jpg');
    await page.goto('/');
    const response = await imageResponse;
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('image/jpeg');
    const image = page.getByRole('img', {
      name: `Portrait of ${site.name}`,
    });
    await expect(image).toBeVisible();
    await expect(page.locator('.portrait__placeholder')).toHaveCount(0);
    const dimensions = await image.evaluate(async (element) => {
      const image = element as HTMLImageElement;
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    expect(dimensions.width).toBeGreaterThan(0);
    expect(dimensions.height).toBeGreaterThan(0);
    await expect(image).toHaveAttribute('width', String(dimensions.width));
    await expect(image).toHaveAttribute('height', String(dimensions.height));
  });
});

test('published pages do not load the unused brand assets', async ({
  page,
}) => {
  const assetRequests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/bryce-cee-assets/')) {
      assetRequests.push(request.url());
    }
  });
  for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
    await page.goto(path);
  }
  expect(assetRequests).toEqual([]);
});

test.describe('social sharing', () => {
  test.use({ javaScriptEnabled: false });

  test('cards expose Bryce Cee branding and the logo without JavaScript', async ({
    page,
  }) => {
    for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
      await page.goto(path);
      await expect(page).toHaveTitle(/Bryce Cee/);
      const title = await page.title();
      expect(title).not.toContain('Cheruiyot');
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');
      for (const selector of [
        'meta[property="og:title"]',
        'meta[name="twitter:title"]',
      ]) {
        await expect(page.locator(selector)).toHaveAttribute('content', title);
      }
      for (const selector of [
        'meta[property="og:description"]',
        'meta[name="twitter:description"]',
      ]) {
        await expect(page.locator(selector)).toHaveAttribute(
          'content',
          description!,
        );
      }
      await expect(
        page.locator('meta[property="og:site_name"]'),
      ).toHaveAttribute('content', 'Bryce Cee');
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        'content',
        `https://iamcee.com${path}`,
      );
      for (const selector of [
        'meta[property="og:image"]',
        'meta[name="twitter:image"]',
      ]) {
        await expect(page.locator(selector)).toHaveAttribute(
          'content',
          'https://iamcee.com/social-card.png',
        );
      }
      for (const selector of [
        'meta[property="og:image:alt"]',
        'meta[name="twitter:image:alt"]',
      ]) {
        await expect(page.locator(selector)).toHaveAttribute(
          'content',
          'Bryce Cee brand logo',
        );
      }
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );
    }
  });

  test('the sharing logo is a publicly served, decodable PNG', async ({
    page,
  }) => {
    await page.goto('/');
    const imageUrl = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content');
    const width = await page
      .locator('meta[property="og:image:width"]')
      .getAttribute('content');
    const height = await page
      .locator('meta[property="og:image:height"]')
      .getAttribute('content');
    const response = await page.goto(new URL(imageUrl!).pathname);
    expect(response?.status()).toBe(200);
    expect(response?.headers()['content-type']).toContain('image/png');
    const dimensions = await page.locator('img').evaluate(async (element) => {
      const image = element as HTMLImageElement;
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight };
    });
    expect(dimensions).toEqual({ width: 1200, height: 630 });
    expect(dimensions).toEqual({
      width: Number(width),
      height: Number(height),
    });
  });
});

test('production pages load the previous Umami tracker without a hostname filter', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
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
  await page
    .locator('.hero')
    .getByRole('link', { name: 'See selected work', exact: true })
    .click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator('#work')).toBeInViewport();
  const nav = page.getByRole('navigation', { name: 'Main' });
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await nav.getByRole('link', { name: 'Blog & videos', exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  if (await menu.isVisible()) await menu.click();
  await expect(
    nav.getByRole('link', { name: 'Blog & videos', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
});

test.describe('native contact links', () => {
  test.use({ javaScriptEnabled: false });

  test('Get in touch links open the configured email address without JavaScript', async ({
    page,
  }) => {
    for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
      await page.goto(path);
      const links = page.getByRole('link', {
        name: /^get in touch$/i,
      });
      expect(await links.count()).toBeGreaterThan(0);
      for (const link of await links.all()) {
        await expect(link).toHaveAttribute('href', `mailto:${site.email}`);
        expect(await link.getAttribute('target')).toBeNull();
      }
      const icon = page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Get in touch' })
        .locator('svg');
      await expect(icon).toBeVisible();
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
      const bounds = await icon.evaluate((element) => {
        const bounds = (element as SVGSVGElement).getBBox();
        return { width: bounds.width, height: bounds.height };
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.height).toBeGreaterThan(0);
    }
  });

  test('the portfolio CV button prepares a native email request without JavaScript', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.locator('.hero');
    const link = hero.getByRole('link', { name: 'Request CV', exact: true });
    await expect(hero.getByRole('link').first()).toHaveAccessibleName(
      'See selected work',
    );
    await expect(
      hero.getByRole('link', { name: 'Get in touch', exact: true }),
    ).toHaveCount(0);
    await expect(link).toBeVisible();
    const draft = new URL((await link.getAttribute('href'))!);
    expect(draft.protocol).toBe('mailto:');
    expect(draft.pathname).toBe(site.email);
    expect(draft.searchParams.get('subject')).toBe(
      `CV request - ${site.brand}`,
    );
    const body = draft.searchParams.get('body');
    expect(body).toContain('request a copy of your CV');
    expect(body).toContain('Role or opportunity: [brief description]');
    expect(body).toContain('Company or organisation: [name]');
    expect(body).toContain('[Your name]');
    expect(body).toContain('\r\n\r\n');
    expect(await link.getAttribute('target')).toBeNull();
    await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  test('social buttons render decorative logos in the hero and contact section', async ({
    page,
  }) => {
    await page.goto('/');
    for (const href of [site.linkedin, site.github]) {
      const buttons = page.locator(
        `.hero a.btn[href="${href}"], #contact a.btn[href="${href}"]`,
      );
      await expect(buttons).toHaveCount(2);
      for (const button of await buttons.all()) {
        const icon = button.locator('svg');
        await expect(icon).toBeVisible();
        await expect(icon).toHaveAttribute('aria-hidden', 'true');
        const bounds = await icon.evaluate((element) => {
          const bounds = (element as SVGSVGElement).getBBox();
          return { width: bounds.width, height: bounds.height };
        });
        expect(bounds.width).toBeGreaterThan(0);
        expect(bounds.height).toBeGreaterThan(0);
      }
    }
  });
});

test('topic filters include life writing and restore the featured post', async ({
  page,
}) => {
  await page.goto('/blog/');
  const featured = page.locator('[data-publication="article-hello-world"]');
  await expect(featured).toBeVisible();
  const life = page.getByRole('button', {
    name: 'Life & learning',
    exact: true,
  });
  await life.click();
  await expect(life).toHaveAttribute('aria-pressed', 'true');
  await expect(featured).toBeVisible();
  await expect(page.getByText('No entries match these filters.')).toBeHidden();
  await page
    .getByRole('button', { name: 'Developer tools', exact: true })
    .click();
  await expect(featured).toBeHidden();
  await expect(
    page.getByRole('article', {
      name: 'Postgres Indexes Explained',
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Design & frontend', exact: true })
    .click();
  await expect(page.getByText('No entries match these filters.')).toBeVisible();
  await page.getByRole('button', { name: 'All topics', exact: true }).click();
  await expect(featured).toBeVisible();
  await expect(page.getByText('No entries match these filters.')).toBeHidden();
  await expect(
    page.getByRole('button', { name: 'All topics', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
});

test('external web links open new tabs while internal and email links do not', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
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

test('published Markdown renders and links back to the blog', async ({
  page,
}) => {
  await page.goto('/blog/');
  await page
    .getByRole('heading', {
      name: "Hello, world: why I'm starting this blog",
      exact: true,
    })
    .getByRole('link')
    .click();
  await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
  await expect(page.locator('.prose h2')).toHaveCount(2);
  await expect(page.locator('.prose blockquote')).toBeVisible();
  await page.locator('.back').click();
  await expect(page).toHaveURL(/\/blog\/$/);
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
  for (const path of ['/', '/blog/', '/lab/', '/blog/hello-world/']) {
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

import { expect, test } from '@playwright/test';

const platformIcons: Record<string, string> = {
  'github.com': 'github',
  'www.linkedin.com': 'linkedin',
  'www.youtube.com': 'youtube',
  'x.com': 'x',
};

test.use({ javaScriptEnabled: false });

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('all external links, including footers, have the correct decorative icon without JavaScript', async ({
  page,
}) => {
  for (const path of [
    '/',
    '/content/',
    '/lab/',
    '/blog/',
    '/blog/hello-world/',
  ]) {
    await page.goto(path);
    const origin = new URL(page.url()).origin;
    for (const link of await page.getByRole('link').all()) {
      const href = await link.getAttribute('href');
      if (!href) continue;
      const url = new URL(href, page.url());
      if (
        !['http:', 'https:'].includes(url.protocol) ||
        [origin, 'https://iamcee.com'].includes(url.origin)
      )
        continue;
      const icon = link.locator('svg');
      await expect(icon, `${path}: ${href}`).toHaveCount(1);
      await expect(icon).toBeVisible();
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
      await expect(icon).toHaveAttribute('focusable', 'false');
      const platform = platformIcons[url.hostname] ?? 'external';
      await expect(icon.locator('use')).toHaveAttribute(
        'href',
        new RegExp(`-${platform}$`),
      );
      const bounds = await icon.evaluate((element) => {
        const bounds = (element as SVGSVGElement).getBBox();
        return { width: bounds.width, height: bounds.height };
      });
      expect(bounds.width, `${path}: ${href}`).toBeGreaterThan(0);
      expect(bounds.height, `${path}: ${href}`).toBeGreaterThan(0);
    }
  }
});

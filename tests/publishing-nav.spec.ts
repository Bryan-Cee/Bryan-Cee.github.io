import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('publishing has one direct navigation destination and the Lab remains separate', async ({
  page,
}) => {
  for (const path of ['/', '/blog/', '/blog/hello-world/', '/lab/']) {
    await page.goto(path);
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.click();
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(
      nav.getByRole('link', { name: 'Blog & videos', exact: true }),
    ).toHaveAttribute('href', '/blog/');
    await expect(
      nav.getByRole('link', { name: 'The Lab', exact: true }),
    ).toHaveAttribute('href', '/lab/');
    await expect(nav.locator('a[href="/content/"]')).toHaveCount(0);
    await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
    if (path.startsWith('/blog/')) {
      await expect(
        nav.getByRole('link', { name: 'Blog & videos', exact: true }),
      ).toHaveAttribute('aria-current', 'page');
    }
    if (path === '/lab/') {
      await expect(
        nav.getByRole('link', { name: 'The Lab', exact: true }),
      ).toHaveAttribute('aria-current', 'page');
    }
  }
});

test('direct publishing links work after switching between compact and wide navigation', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page
    .getByRole('dialog', { name: 'Navigation menu' })
    .getByRole('link', { name: 'Blog & videos', exact: true })
    .click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await page.setViewportSize({ width: 1440, height: 900 });
  const lab = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'The Lab', exact: true });
  await lab.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/lab\/$/);
});

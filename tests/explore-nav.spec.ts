import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('the navigation disclosure supports keyboard navigation, Escape and light dismiss', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Blog, videos & lab' });
  const submenu = page.locator('#explore-menu');
  const alignment = await page.locator('.nav__list').evaluate((list) => {
    const centers = [...list.querySelectorAll(':scope > li .nav__label')].map(
      (label) => {
        const box = label.getBoundingClientRect();
        return box.y + box.height / 2;
      },
    );
    return Math.max(...centers) - Math.min(...centers);
  });
  expect(alignment).toBeLessThanOrEqual(2);
  await expect(submenu).toBeHidden();
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(submenu).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(
    submenu.getByRole('link', { name: 'Blog', exact: true }),
  ).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(submenu).toBeHidden();
  await expect(trigger).toBeFocused();
  await page.keyboard.press('Space');
  await expect(submenu).toBeVisible();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(submenu).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

test('Blog listings and articles share the Content and Lab navigation', async ({
  page,
}) => {
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const path of ['/blog/', '/blog/hello-world/']) {
    await page.goto(path);
    await expect(nav.locator('.nav__label')).toHaveText([
      'Portfolio',
      'Blog',
      'Videos & posts',
      'The Lab',
    ]);
    await expect(
      nav.getByRole('link', { name: 'Blog', exact: true }),
    ).toHaveAttribute('aria-current', 'page');
  }
  await nav.getByRole('link', { name: 'Portfolio', exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('the same submenu becomes an inline disclosure in the compact menu and restores on resize', async ({
  page,
}) => {
  await page.goto('/');
  const submenu = page.locator('#explore-menu');
  await page.getByRole('button', { name: 'Blog, videos & lab' }).click();
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(submenu).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await dialog.getByRole('button', { name: 'Blog, videos & lab' }).click();
  await expect(submenu).not.toHaveAttribute('popover');
  await expect(
    submenu.getByRole('link', { name: 'The Lab', exact: true }),
  ).toBeVisible();
  expect(await page.locator('nav[aria-label="Main"]').count()).toBe(1);
  const layout = await dialog.evaluate((element) => ({
    width: element.clientWidth,
    scroll: element.scrollWidth,
  }));
  expect(layout.scroll).toBeLessThanOrEqual(layout.width);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(dialog).toBeHidden();
  await expect(submenu).toBeHidden();
  await page.getByRole('button', { name: 'Blog, videos & lab' }).click();
  await expect(submenu).toHaveAttribute('popover', 'auto');
  await submenu.getByRole('link', { name: 'The Lab', exact: true }).click();
  await expect(page).toHaveURL(/\/lab\/$/);
});

test('older browsers keep the destination links when native popovers are unavailable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(HTMLElement.prototype, 'popover');
  });
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: 'Blog, videos & lab' }),
  ).toBeHidden();
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'The Lab', exact: true })
    .click();
  await expect(page).toHaveURL(/\/lab\/$/);
});

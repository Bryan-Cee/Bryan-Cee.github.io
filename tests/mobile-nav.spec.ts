import { expect, test } from '@playwright/test';
import { site } from '../src/data/site';

test.use({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('the compact header opens one numbered navigation tree and restores focus on close', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('.nav')).toHaveCSS('height', '68px');
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => element.matches(':modal'))).toBe(
    true,
  );
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog.locator('.nav__number')).toHaveText([
    '01',
    '02',
    '03',
    '04',
    '05',
  ]);
  await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
  await expect(
    dialog.getByRole('link', { name: 'Get in touch' }),
  ).toHaveAttribute('href', `mailto:${site.email}`);
  await expect(dialog.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
    'rel',
    'noopener noreferrer',
  );
  await expect(page.locator('html')).toHaveCSS('overflow', 'hidden');
  await dialog.getByRole('button', { name: 'Close menu' }).click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('keyboard focus stays in the modal and Escape restores the header', async ({
  page,
}) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open menu' });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(
    dialog.getByRole('button', { name: 'Close menu' }),
  ).toBeFocused();
  for (let index = 0; index < 14; index++) {
    await page.keyboard.press('Tab');
    expect(
      await page.evaluate(
        () =>
          document.activeElement === document.body ||
          !!document.activeElement?.closest('#mobile-menu'),
      ),
    ).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('Portfolio and section links dismiss the menu and keep their destinations', async ({
  page,
}) => {
  await page.goto('/blog/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(
    dialog.getByRole('link', { name: 'Blog', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  await dialog.getByRole('link', { name: 'Portfolio', exact: true }).click();
  await expect(page).toHaveURL('/');
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await dialog.getByRole('link', { name: 'Work', exact: true }).click();
  await expect(page).toHaveURL(/\/#work$/);
  await expect(page.locator('#work')).toBeInViewport();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await dialog.getByRole('link', { name: 'Design', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/#design$/);
  await expect(page.locator('#design')).toBeInViewport();
});

test('the menu theme button toggles immediately and stays in sync with the header', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await dialog.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('background-color', 'rgb(14, 17, 22)');
  await expect(
    dialog.getByRole('link', { name: 'Work', exact: true }),
  ).toHaveCSS('color', 'rgb(245, 243, 238)');
  await expect(
    dialog.getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(
    dialog.getByRole('button', { name: 'Switch to dark theme' }),
  ).toBeVisible();
});

test('social and contact icons render on every published mobile menu', async ({
  page,
}) => {
  for (const path of [
    '/',
    '/blog/',
    '/content/',
    '/lab/',
    '/blog/hello-world/',
  ]) {
    await page.goto(path);
    await page.getByRole('button', { name: 'Open menu' }).click();
    const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
    for (const name of ['LinkedIn', 'GitHub', 'Get in touch']) {
      const link = dialog.getByRole('link', { name, exact: true });
      const icon = link.locator('svg');
      await expect(icon).toBeVisible();
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
      const bounds = await icon.evaluate((element) => {
        const bounds = (element as SVGSVGElement).getBBox();
        return { width: bounds.width, height: bounds.height };
      });
      expect(bounds.width).toBeGreaterThan(0);
      expect(bounds.height).toBeGreaterThan(0);
      await expect(icon).toHaveCSS('fill', 'rgb(14, 17, 22)');
    }
    await dialog.getByRole('button', { name: 'Switch to dark theme' }).click();
    for (const name of ['LinkedIn', 'GitHub']) {
      await expect(
        dialog.getByRole('link', { name, exact: true }).locator('svg'),
      ).toHaveCSS('fill', 'rgb(245, 243, 238)');
    }
    await dialog.getByRole('button', { name: 'Switch to light theme' }).click();
  }
});

test('resizing to desktop restores inline links and short screens can scroll the menu', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await dialog.locator('.mobile-menu__meta').scrollIntoViewIfNeeded();
  await expect(dialog.locator('.mobile-menu__meta')).toBeInViewport();
  await expect(dialog.locator('.mobile-menu__header')).toBeInViewport();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
  await expect(
    page.getByRole('navigation', { name: 'Main' }).getByRole('button', {
      name: 'Blog, videos & lab',
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('nav[aria-label="Main"]')).toHaveCount(1);
});

test('navigation collapses when enlarged desktop links would not fit', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
  const style = await page.addStyleTag({
    content: '.nav__link { font-size: 40px; }',
  });
  await page.getByRole('button', { name: 'Open menu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Navigation menu' });
  await expect(dialog).toBeVisible();
  await style.evaluate((element) => (element as HTMLStyleElement).remove());
  await dialog.getByRole('button', { name: 'Close menu' }).click();
  await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});

test.describe('navigation without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the original navigation links remain usable without a menu script', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', {
        name: 'Blog',
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/blog\/$/);
  });
});

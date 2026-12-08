import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'light' });

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('text selection stays orange and readable in both themes', async ({
  page,
}) => {
  for (const path of ['/', '/blog/hello-world/']) {
    await page.goto(path);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((theme) => {
        document
          .querySelector('meta[name="color-scheme"]')!
          .setAttribute('content', theme);
      }, theme);
      const selections = await page
        .locator('h1, h1 span, main p, .prose strong, .prose a, .footer a')
        .evaluateAll((elements) =>
          elements.map((element) => {
            const style = getComputedStyle(element, '::selection');
            return {
              color: style.color,
              background: style.backgroundColor,
            };
          }),
        );
      for (const selection of selections) {
        expect(selection).toEqual({
          color: 'rgb(14, 17, 22)',
          background: 'rgb(233, 162, 59)',
        });
      }
    }
  }
});

for (const scheme of ['light', 'dark'] as const) {
  test(`one click switches away from the ${scheme} system theme and another restores it`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    const opposite = scheme === 'light' ? 'dark' : 'light';
    const initialBackground =
      scheme === 'dark' ? 'rgb(14, 17, 22)' : 'rgb(245, 243, 238)';
    const oppositeBackground =
      opposite === 'dark' ? 'rgb(14, 17, 22)' : 'rgb(245, 243, 238)';
    for (const path of [
      '/',
      '/blog/',
      '/content/',
      '/lab/',
      '/blog/hello-world/',
    ]) {
      await page.goto(path);
      await expect(page.locator('body')).toHaveCSS(
        'background-color',
        initialBackground,
      );
      await expect(
        page.getByRole('button', { name: `Switch to ${opposite} theme` }),
      ).toBeVisible();
    }
    await page
      .getByRole('button', { name: `Switch to ${opposite} theme` })
      .click();
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      oppositeBackground,
    );
    await expect(page.locator('html')).toHaveCSS('color-scheme', opposite);
    expect(
      await page.evaluate(() => localStorage.getItem('color-scheme')),
    ).toBe(opposite);
    await page
      .getByRole('button', { name: `Switch to ${scheme} theme` })
      .click();
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      initialBackground,
    );
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      'content',
      'light dark',
    );
    expect(
      await page.evaluate(() => localStorage.getItem('color-scheme')),
    ).toBeNull();
    await page.emulateMedia({ colorScheme: opposite });
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      oppositeBackground,
    );
    await expect(
      page.getByRole('button', { name: `Switch to ${scheme} theme` }),
    ).toBeVisible();
  });
}

test('a selected theme persists across portfolio, blog, and reloads', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('.card:not(.card--dark)').first()).toHaveCSS(
    'background-color',
    'rgb(22, 27, 34)',
  );
  for (const path of [
    '/',
    '/blog/',
    '/content/',
    '/lab/',
    '/blog/hello-world/',
  ]) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      'rgb(14, 17, 22)',
    );
    await expect(page.locator('h1')).toHaveCSS('color', 'rgb(245, 243, 238)');
  }
  await expect(page.locator('.prose')).toHaveCSS('color', 'rgb(201, 206, 214)');
  await page.reload();
  await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
    'content',
    'dark',
  );
  expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBe(
    'dark',
  );
});

test('system changes update the default but do not discard a saved override', async ({
  page,
}) => {
  await page.goto('/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await expect(
    page.getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible();
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.emulateMedia({ colorScheme: 'dark' });
  expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBe(
    'dark',
  );
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBe(
    'dark',
  );
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  expect(
    await page.evaluate(() => localStorage.getItem('color-scheme')),
  ).toBeNull();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await expect(
    page.getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await page.reload();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  expect(await page.evaluate(() => localStorage.getItem('color-scheme'))).toBe(
    'light',
  );
});

test('the stored theme is applied even when client modules cannot load', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => localStorage.setItem('color-scheme', 'dark'));
  await context.route('**/', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await route.fulfill({
      response,
      body: body.replace(
        /<script\b[^>]*type="module"[^>]*>[\s\S]*?<\/script>/g,
        '',
      ),
    });
  });
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await expect(page.locator('.theme-control').first()).toBeHidden();
});

test('invalid stored preferences fall back to the system theme', async ({
  page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem('color-scheme', 'invalid'),
  );
  await page.goto('/');
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await expect(
    page.getByRole('button', { name: 'Switch to dark theme' }),
  ).toBeVisible();
});

test('theme changes work when browser storage is unavailable', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    for (const method of ['getItem', 'setItem', 'removeItem']) {
      Object.defineProperty(Storage.prototype, method, {
        value: () => {
          throw new DOMException('Storage unavailable', 'SecurityError');
        },
      });
    }
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  expect(errors).toEqual([]);
});

test('theme preferences synchronize between tabs, including cleared storage', async ({
  page,
  context,
}) => {
  await page.goto('/');
  const other = await context.newPage();
  await other.goto('/blog/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(other.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await expect(
    other.getByRole('button', { name: 'Switch to light theme' }),
  ).toBeVisible();
  await other.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(other.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await page.evaluate(() => localStorage.clear());
  await expect(other.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await expect(
    other.getByRole('button', { name: 'Switch to dark theme' }),
  ).toBeVisible();
  await other.close();
});

test('the theme toggle supports Enter and Space without moving keyboard focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  const trigger = page.locator('.nav > .nav__actions > .theme-control button');
  await expect(trigger).toHaveAccessibleName('Switch to dark theme');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(14, 17, 22)',
  );
  await expect(trigger).toHaveAccessibleName('Switch to light theme');
  await expect(trigger).toBeFocused();
  const bounds = await trigger.boundingBox();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(320);
  await page.keyboard.press('Space');
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    'rgb(245, 243, 238)',
  );
  await expect(trigger).toHaveAccessibleName('Switch to dark theme');
  await expect(trigger).toBeFocused();
});

test('the signal cursor updates contrast when the theme changes without pointer movement', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('h1').hover();
  await expect(page.locator('.sc-ring')).toHaveClass(/is-light/);
  await page
    .getByRole('button', { name: 'Switch to dark theme' })
    .evaluate((button) => (button as HTMLButtonElement).click());
  await expect(page.locator('.sc-ring')).not.toHaveClass(/is-light/);
  await page
    .getByRole('button', { name: 'Switch to light theme' })
    .evaluate((button) => (button as HTMLButtonElement).click());
  await expect(page.locator('.sc-ring')).toHaveClass(/is-light/);
});

test.describe('themes without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('published pages follow system colors without client-side enhancement', async ({
    page,
  }) => {
    for (const path of [
      '/',
      '/blog/',
      '/content/',
      '/lab/',
      '/blog/hello-world/',
    ]) {
      await page.emulateMedia({ colorScheme: 'light' });
      await page.goto(path);
      await expect(page.locator('body')).toHaveCSS(
        'background-color',
        'rgb(245, 243, 238)',
      );
      await expect(page.locator('.theme-control').first()).toBeHidden();
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(page.locator('body')).toHaveCSS(
        'background-color',
        'rgb(14, 17, 22)',
      );
      await expect(page.locator('h1')).toHaveCSS('color', 'rgb(245, 243, 238)');
    }
  });
});

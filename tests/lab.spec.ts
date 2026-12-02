import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('the portfolio Lab callout opens the new page and its browse link reaches experiments', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#follow')).toContainText('Follow along');
  await expect(
    page
      .locator('#follow')
      .getByRole('link', { name: 'See all videos & posts' }),
  ).toHaveAttribute('href', '/content/');
  await page.getByRole('link', { name: 'Visit the lab', exact: true }).click();
  await expect(page).toHaveURL(/\/lab\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Experiments in design and code.',
  );
  const menu = page.getByRole('button', { name: 'Open menu' });
  if (await menu.isVisible()) await menu.click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'The Lab', exact: true }),
  ).toHaveAttribute('aria-current', 'page');
  if (await menu.isVisible())
    await page.getByRole('button', { name: 'Close menu' }).click();
  await page.getByRole('link', { name: 'Browse experiments' }).click();
  await expect(page).toHaveURL(/\/lab\/#experiments$/);
  await expect(page.locator('#experiments')).toBeInViewport();
});

test('experiment filters update cards, pressed state and the result announcement', async ({
  page,
}) => {
  await page.goto('/lab/');
  const cards = page.locator('.experiment:visible');
  await expect(cards).toHaveCount(3);
  await page.getByRole('button', { name: 'App', exact: true }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('Small app builds');
  await expect(page.getByRole('status')).toHaveText('1 experiment shown.');
  await page.getByRole('button', { name: 'Web design', exact: true }).click();
  await expect(cards).toHaveCount(2);
  await expect(page.getByRole('status')).toHaveText('2 experiments shown.');
  await page.getByRole('button', { name: 'All', exact: true }).click();
  await expect(cards).toHaveCount(3);
  await expect(
    page.getByRole('button', { name: 'All', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'App', exact: true }),
  ).toHaveAttribute('aria-pressed', 'false');
  for (const card of await cards.all()) {
    await expect(card).toContainText('Coming soon');
    await expect(card.getByRole('link')).toHaveCount(0);
    await expect(card.getByRole('button')).toHaveCount(0);
  }
});

test.describe('Lab without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('all experiments remain readable and navigation remains usable', async ({
    page,
  }) => {
    await page.goto('/lab/');
    await expect(page.locator('.experiment')).toHaveCount(3);
    await expect(
      page.getByRole('group', { name: 'Filter experiments' }),
    ).toBeHidden();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Portfolio', exact: true })
      .click();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'The Lab', exact: true })
      .click();
    await expect(page).toHaveURL(/\/lab\/$/);
  });
});

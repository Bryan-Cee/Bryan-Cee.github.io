import { expect, test } from '@playwright/test';

test.beforeEach(async ({ context }) => {
  await context.route('https://cloud.umami.is/**', (route) => route.abort());
  await context.route('https://fonts.googleapis.com/**', (route) =>
    route.abort(),
  );
  await context.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('all experience counts show completed years from November 2018 at visit time', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const [date, years] of [
    ['2026-06-01T12:00:00Z', 7],
    ['2026-12-09T12:00:00Z', 8],
    ['2031-12-09T12:00:00Z', 13],
  ] as const) {
    await page.clock.setFixedTime(new Date(date));
    await page.goto('/');
    await expect(page.locator('[data-experience-years]')).toHaveText([
      `${years}+ years`,
      `for ${years}+ years`,
      `for ${years}+ years`,
    ]);
    await expect(page.locator('.hero .lead')).toContainText(
      `I've been building software for ${years}+ years.`,
    );
    await expect(
      page.locator('.card').filter({
        has: page.getByRole('heading', {
          name: 'Work & learning',
          exact: true,
        }),
      }),
    ).toContainText(`Lessons from building software for ${years}+ years,`);

    await page.goto('/blog/hello-world/');
    await expect(page.locator('[data-experience-years]')).toHaveText(
      `for ${years}+ years`,
    );
    await expect(page.locator('.prose')).toContainText(
      `been building software for ${years}+ years:`,
    );
  }
  expect(errors).toEqual([]);
});

test.describe('UTC month boundaries', () => {
  test.use({ timezoneId: 'America/Los_Angeles' });

  test('restored and newly visible pages increment in November but not January', async ({
    page,
  }) => {
    await page.clock.setFixedTime(new Date('2031-10-31T23:59:59Z'));
    await page.goto('/');
    const years = page.locator('[data-experience-years]').first();
    await expect(years).toHaveText('12+ years');

    await page.clock.setFixedTime(new Date('2031-11-01T00:00:01Z'));
    await page.evaluate(() =>
      window.dispatchEvent(
        new PageTransitionEvent('pageshow', { persisted: true }),
      ),
    );
    await expect(years).toHaveText('13+ years');

    await page.clock.setFixedTime(new Date('2032-01-01T00:00:01Z'));
    await page.evaluate(() =>
      document.dispatchEvent(new Event('visibilitychange')),
    );
    await expect(years).toHaveText('13+ years');

    await page.clock.setFixedTime(new Date('2032-11-01T00:00:01Z'));
    await page.evaluate(() =>
      document.dispatchEvent(new Event('visibilitychange')),
    );
    await expect(years).toHaveText('14+ years');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('experience references stay accurate without a build-year number', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator('[data-experience-years]')).toHaveText([
      'since November 2018',
      'since November 2018',
      'since November 2018',
    ]);
    await expect(page.locator('.hero .lead')).toContainText(
      "I've been building software since November 2018.",
    );
    await expect(
      page.locator('.card').filter({
        has: page.getByRole('heading', {
          name: 'Work & learning',
          exact: true,
        }),
      }),
    ).toContainText('Lessons from building software since November 2018,');
    await page.goto('/blog/hello-world/');
    await expect(page.locator('[data-experience-years]')).toHaveText(
      'since November 2018',
    );
    await expect(page.locator('.prose')).toContainText(
      'been building software since November 2018:',
    );
  });
});

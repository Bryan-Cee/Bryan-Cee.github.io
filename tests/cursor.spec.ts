import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://cloud.umami.is/**', (route) => route.abort());
  await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
  await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
});

test('signal cursor tracks the mouse and changes with hover and press states', async ({
  page,
}) => {
  await page.goto('/');
  const root = page.locator('html');
  const ring = page.locator('.sc-ring');
  const dot = page.locator('.sc-dot');
  await page.mouse.move(4, 4);
  await expect(root).toHaveClass(/sc-enabled/);
  await page.mouse.move(-1, -1);
  await expect(root).not.toHaveClass(/sc-enabled/);
  await page.mouse.move(4, 4);
  await expect(root).toHaveClass(/sc-enabled/);
  await expect(dot).toHaveCSS('pointer-events', 'none');
  await expect(ring).toHaveCSS('pointer-events', 'none');
  await page.locator('h1').hover();
  await expect(ring).toHaveClass(/is-text/);
  await expect(ring).toHaveClass(/is-light/);
  await expect(dot).toHaveCSS('opacity', '0');
  await page.locator('.card:not(.card--dark) h3').first().hover();
  await expect(ring).toHaveClass(/is-light/);
  await page.locator('.card--dark .body').first().hover();
  await expect(ring).not.toHaveClass(/is-light/);
  const button = page.locator('.contact__links .btn--amber');
  await button.evaluate((element) => {
    element.addEventListener('click', (event) => event.preventDefault(), {
      once: true,
    });
  });
  await button.hover();
  await expect(ring).toHaveClass(/is-link/);
  const background = await button.evaluate(
    (element) => getComputedStyle(element).backgroundColor,
  );
  await expect(dot).not.toHaveCSS('background-color', background);
  await page.mouse.down();
  await expect(ring).toHaveClass(/is-down/);
  await expect(ring).not.toHaveCSS('border-color', background);
  await page.mouse.up();
  await expect(ring).not.toHaveClass(/is-down/);
  const width = page.viewportSize()!.width;
  await page.mouse.move(width - 1, 250);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`expanded cursor keeps the dot centered during movement and presses (${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.mouse.move(4, 4);
    const button = page.locator('.contact__links .btn--amber');
    await button.hover();
    const samples = await button.evaluate(async (element) => {
      const ring = document.querySelector<HTMLElement>('.sc-ring')!;
      const dot = document.querySelector<HTMLElement>('.sc-dot')!;
      const bounds = element.getBoundingClientRect();
      const y = bounds.top + bounds.height / 2;
      const samples: {
        distance: number;
        dotRadius: number;
        ringRadius: number;
      }[] = [];
      const measure = () => {
        const ringBounds = ring.getBoundingClientRect();
        const dotBounds = dot.getBoundingClientRect();
        samples.push({
          distance: Math.hypot(
            dotBounds.left +
              dotBounds.width / 2 -
              (ringBounds.left + ringBounds.width / 2),
            dotBounds.top +
              dotBounds.height / 2 -
              (ringBounds.top + ringBounds.height / 2),
          ),
          dotRadius: Math.max(dotBounds.width, dotBounds.height) / 2,
          ringRadius:
            Math.min(ringBounds.width, ringBounds.height) / 2 -
            parseFloat(getComputedStyle(ring).borderLeftWidth),
        });
      };
      const capture = async () => {
        measure();
        do {
          await new Promise<void>((resolve) =>
            requestAnimationFrame(() => resolve()),
          );
          measure();
        } while (
          [...ring.getAnimations(), ...dot.getAnimations()].some(
            (animation) => animation.playState === 'running',
          )
        );
      };
      const move = (target: Element, x: number) =>
        target.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            pointerType: 'mouse',
            clientX: x,
            clientY: y,
          }),
        );
      move(element, bounds.left + 8);
      await capture();
      move(element, bounds.right - 8);
      await capture();
      element.dispatchEvent(
        new PointerEvent('pointerdown', {
          bubbles: true,
          pointerType: 'mouse',
        }),
      );
      await capture();
      element.dispatchEvent(
        new PointerEvent('pointerup', {
          bubbles: true,
          pointerType: 'mouse',
        }),
      );
      move(document.documentElement, bounds.left + 8);
      window.dispatchEvent(new Event('scroll'));
      await capture();
      return samples;
    });
    for (const sample of samples) {
      expect(sample.distance).toBeLessThanOrEqual(0.5);
      expect(sample.distance + sample.dotRadius).toBeLessThanOrEqual(
        sample.ringRadius + 0.5,
      );
    }
  });
}

test('editable fields and pointer exits restore the native cursor', async ({
  page,
}) => {
  await page.goto('/');
  let point = 4;
  const activate = async () => {
    point += 1;
    await page.mouse.move(point, point);
    await expect(page.locator('html')).toHaveClass(/sc-enabled/);
  };
  await page.evaluate(() => {
    const fields = document.createElement('div');
    fields.id = 'cursor-fields';
    Object.assign(fields.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '180px',
      display: 'grid',
      gap: '8px',
      zIndex: '20000',
    });
    for (const tag of ['input', 'textarea', 'select']) {
      const field = document.createElement(tag);
      field.id = `cursor-${tag}`;
      field.style.height = '32px';
      fields.append(field);
    }
    for (const [name, value] of [
      ['empty', ''],
      ['plain', 'plaintext-only'],
      ['true', 'true'],
    ]) {
      const field = document.createElement('div');
      field.setAttribute('contenteditable', value);
      field.style.background = 'white';
      const child = document.createElement('span');
      child.id = `cursor-editable-${name}`;
      child.textContent = 'Editable text';
      field.append(child);
      fields.append(field);
    }
    document.body.append(fields);
  });
  for (const selector of [
    '#cursor-input',
    '#cursor-textarea',
    '#cursor-select',
    '#cursor-editable-empty',
    '#cursor-editable-plain',
    '#cursor-editable-true',
  ]) {
    await activate();
    await page.locator(selector).hover();
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
    await expect(page.locator(selector)).not.toHaveCSS('cursor', 'none');
  }
  for (const [target, type, properties] of [
    ['html', 'pointerdown', { pointerType: 'touch' }],
    ['html', 'pointermove', { pointerType: 'pen' }],
  ] as const) {
    await activate();
    await page.dispatchEvent(target, type, properties);
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
  }
  for (const event of ['blur', 'pointerleave', 'pointercancel']) {
    await activate();
    await page.mouse.down();
    await expect(page.locator('.sc-ring')).toHaveClass(/is-down/);
    await page.evaluate((type) => {
      if (type === 'pointerleave')
        document.dispatchEvent(new PointerEvent(type));
      else window.dispatchEvent(new Event(type));
    }, event);
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
    await expect(page.locator('.sc-ring')).not.toHaveClass(/is-down/);
    await page.mouse.up();
  }
});

test('reduced motion snaps the trailing ring and removes spatial transitions', async ({
  page,
}) => {
  await page.goto('/');
  await page.mouse.move(40, 250);
  const lag = await page.evaluate(() => {
    window.dispatchEvent(
      new PointerEvent('pointermove', {
        pointerType: 'mouse',
        clientX: 180,
        clientY: 280,
      }),
    );
    return (
      document.querySelector<HTMLElement>('.sc-ring')!.style.translate !==
      document.querySelector<HTMLElement>('.sc-dot')!.style.translate
    );
  });
  expect(lag).toBe(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.move(120, 310);
  const state = await page.evaluate(() => {
    const ring = document.querySelector<HTMLElement>('.sc-ring')!;
    const dot = document.querySelector<HTMLElement>('.sc-dot')!;
    return {
      ring: ring.style.translate,
      dot: dot.style.translate,
      ringTransitions: getComputedStyle(ring).transitionProperty,
      dotTransitions: getComputedStyle(dot).transitionProperty,
    };
  });
  expect(state.ring).toBe(state.dot);
  expect(state.ringTransitions).not.toMatch(
    /width|height|margin|border-radius/,
  );
  expect(state.dotTransitions).not.toContain('scale');
});

test('forced colors keep the operating system cursor', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName !== 'chromium',
    'Forced-colors emulation is checked in Chromium.',
  );
  await page.goto('/');
  await page.mouse.move(4, 4);
  await expect(page.locator('html')).toHaveClass(/sc-enabled/);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
  await page.mouse.move(80, 250);
  await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
  await expect(page.locator('body')).not.toHaveCSS('cursor', 'none');
  await page.emulateMedia({ forcedColors: 'none' });
  await page.mouse.move(90, 250);
  await expect(page.locator('html')).toHaveClass(/sc-enabled/);
});

test.describe('touch cursor fallback', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('touch navigation does not activate a mouse cursor', async ({
    page,
  }) => {
    await page.goto('/');
    await page.mouse.move(40, 250);
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
    await expect(page.locator('.sc-ring')).toBeHidden();
    const menu = page.getByRole('button', { name: 'Open menu' });
    if (await menu.isVisible()) await menu.tap();
    await page.getByRole('button', { name: 'Blog, videos & lab' }).tap();
    await page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Blog', exact: true })
      .tap();
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
  });
});

test.describe('cursor without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('the native cursor remains available before enhancement', async ({
    page,
  }) => {
    await page.goto('/');
    await page.mouse.move(40, 250);
    await expect(page.locator('html')).not.toHaveClass(/sc-enabled/);
    await expect(page.locator('.sc-ring')).toHaveCSS('opacity', '0');
    await expect(page.locator('body')).not.toHaveCSS('cursor', 'none');
  });
});

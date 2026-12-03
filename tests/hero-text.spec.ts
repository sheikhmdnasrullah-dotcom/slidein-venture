import { expect, test, type Page } from '@playwright/test';

/* A software renderer stands in for a computer without graphics acceleration. */
test.use({ launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } });

/* The HyperSo headline and sentence must never wait for scripts or for the 3D robot. */
const settled = (page: Page) => page.evaluate(() =>
  [...document.querySelectorAll('.hh-title .hm-w__in, .hh-line .hm-w__in, .hh-roll__word')]
    .filter((el) => { const t = getComputedStyle(el).transform; return t !== 'none' && Math.abs(new DOMMatrix(t).m42) > 1; }).length);

test('there is no sound button', async ({ page }) => {
  await page.goto('/hyperso');
  await expect(page.locator('[data-testid="hero"] button')).toHaveCount(0);
});

test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('headline and sentence appear', async ({ page }) => {
    await page.goto('/hyperso');
    await expect.poll(() => settled(page), { timeout: 4000 }).toBe(0);
  });
});

test.describe('without graphics acceleration', () => {
  test('text appears quickly and the still robot is used', async ({ page }) => {
    await page.goto('/hyperso', { waitUntil: 'load' });
    await expect.poll(() => settled(page), { timeout: 10_000 } /* a software-drawn browser answers slowly */).toBe(0);
    await expect(page.locator('html')).toHaveAttribute('data-hs-lite', '');
    await expect(page.locator('.hs-one canvas')).toHaveCount(0);
  });
});

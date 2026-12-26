import { expect, test, type Page } from '@playwright/test';

/* The live robot needs graphics acceleration, so these run in installed Chrome. */
test.use({ channel: 'chrome', viewport: { width: 1440, height: 900 }, launchOptions: { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } });

const robot = (page: Page) => page.getByTestId('hyperso-robot');
const feeling = (page: Page, name: string, timeout = 8000) => expect(robot(page)).toHaveAttribute('data-feeling', name, { timeout });
const shot = async (page: Page, name: string) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png`, clip: { x: 780, y: 160, width: 600, height: 620 } }); };
const him = async (page: Page) => { const b = (await page.locator('.hs-hero').boundingBox())!; return { x: b.x + b.width / 2, y: b.y + b.height * 0.62 }; };
const glide = async (page: Page, from: [number, number], to: [number, number], frames: number, ms: number) => {
  for (let i = 0; i <= frames; i++) { await page.mouse.move(from[0] + (to[0] - from[0]) * (i / frames), from[1] + (to[1] - from[1]) * (i / frames)); await page.waitForTimeout(ms); }
};

test.beforeEach(async ({ page }, info) => {
  info.setTimeout(info.timeout + 60_000); /* the robot is a 5 MB download on a slow line */
  await page.goto('/hyperso');
  await page.waitForFunction(() => 'hsReady' in document.documentElement.dataset, null, { timeout: 60_000 });
  await page.waitForTimeout(6000); /* his greeting */
});

test('he looks where the pointer goes: left, right, up and down', async ({ page }) => {
  const c = await him(page);
  const look = async (x: number, y: number, name: string) => {
    await glide(page, [x - 30, y], [x, y], 6, 40); await page.waitForTimeout(700); await shot(page, `look-${name}`);
    return (await robot(page).getAttribute('data-look'))!.split(',').map(Number);
  };
  expect((await look(60, c.y, 'left'))[0]).toBeLessThan(-0.6);
  expect((await look(1420, c.y, 'right'))[0]).toBeGreaterThan(0.4);
  expect((await look(c.x, 70, 'up'))[1]).toBeLessThan(-0.6);
  expect((await look(c.x, 890, 'down'))[1]).toBeGreaterThan(0.4);
});

test('a rushing pointer frightens him', async ({ page }) => {
  const c = await him(page);
  await page.mouse.move(100, c.y); await page.waitForTimeout(500);
  await glide(page, [100, c.y], [c.x - 40, c.y], 9, 20);
  await feeling(page, 'scared'); await page.waitForTimeout(900); await shot(page, 'scared');
});

test('gentle strokes melt him', async ({ page }) => {
  const c = await him(page);
  await page.mouse.move(c.x - 70, c.y); await page.waitForTimeout(1500);
  for (let n = 0; n < 4; n++) await glide(page, [c.x + (n % 2 ? 70 : -70), c.y], [c.x + (n % 2 ? -70 : 70), c.y], 10, 30);
  await feeling(page, 'love'); await page.waitForTimeout(700); await shot(page, 'love');
});

test('he misses the visitor who leaves, and is relieved when they return', async ({ page }) => {
  await page.mouse.move(300, 300); await page.waitForTimeout(400);
  await page.evaluate(() => window.dispatchEvent(new PointerEvent('pointerout', { pointerType: 'mouse' })));
  await feeling(page, 'sad'); await page.waitForTimeout(2200); await shot(page, 'sad');
  await page.mouse.move(320, 310); await feeling(page, 'relieved');
});

test('too much poking makes him dizzy, then cross', async ({ page }) => {
  const c = await him(page);
  for (let i = 0; i < 3; i++) { await page.mouse.click(c.x, c.y); await page.waitForTimeout(150); }
  await feeling(page, 'dizzy');
  for (let i = 0; i < 4; i++) { await page.mouse.click(c.x, c.y); await page.waitForTimeout(150); }
  await feeling(page, 'annoyed'); await page.waitForTimeout(500); await shot(page, 'annoyed');
});

test('left alone he gets bored, then works overtime, then dozes off', async ({ page }) => {
  test.setTimeout(100_000);
  await page.mouse.move(300, 300);
  await feeling(page, 'bored', 30_000); await page.waitForTimeout(1500); await shot(page, 'bored');
  await feeling(page, 'workaholic', 20_000); await page.waitForTimeout(4200); await shot(page, 'workaholic');
  await feeling(page, 'sleepy', 40_000); await page.waitForTimeout(3500); await shot(page, 'sleepy');
});

test('every remaining feeling can be shown', async ({ page }) => {
  test.setTimeout(70_000);
  for (const name of ['happy', 'curious', 'shy', 'surprised', 'excited', 'proud']) {
    await page.evaluate((n) => window.dispatchEvent(new CustomEvent('hs:feel', { detail: n })), name);
    await feeling(page, name);
    await page.waitForTimeout(900); await shot(page, name);
    await page.waitForTimeout(3600);
  }
});

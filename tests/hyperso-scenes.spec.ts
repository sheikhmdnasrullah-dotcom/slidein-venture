import { expect, test } from '@playwright/test';

const headline = 'AI safety and operations layer for commercial CCTV.';

test('the exact headline fits alongside one silent looping simulation', async ({ page }) => {
  await page.goto('/hyperso');
  const hero = page.getByTestId('hero');
  const title = hero.getByRole('heading', { level: 1, name: headline, exact: true });
  await expect(title).toHaveText(headline);
  const video = hero.locator('video');
  await expect(video).toHaveAttribute('aria-label', /Planned simulation/);
  await expect(video).toHaveAttribute('poster', '/hyperso/exit-poster.webp');
  await expect.poll(() => video.evaluate(el => { const v = el as HTMLVideoElement; return v.loop && v.muted && v.playsInline && v.currentTime > 0; })).toBe(true);
  await expect(hero.getByText('Planned. Illustrative simulation.')).toBeVisible();
  const pause = hero.getByRole('button', { name: 'Pause simulation' });
  const film = (await video.boundingBox())!;
  expect((await pause.boundingBox())!.y).toBeGreaterThanOrEqual(film.y + film.height);
  await pause.click();
  await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(true);
  await page.locator('#workflow').scrollIntoViewIfNeeded();
  await hero.scrollIntoViewIfNeeded();
  await expect(hero.getByRole('button', { name: 'Play simulation' })).toBeVisible();
  await hero.getByRole('button', { name: 'Play simulation' }).click();
  await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).paused)).toBe(false);
  for (const width of [1440, 1024, 999, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    const h = (await title.boundingBox())!;
    const stage = (await hero.locator('.hh-stage').boundingBox())!;
    expect(h.x + h.width <= stage.x + 1 || h.y + h.height <= stage.y + 1).toBe(true);
  }
});

test('reduced motion waits for explicit playback without fetching a movie', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', request => { if (/exit-loop(-small)?\.(webm|mp4)/.test(request.url())) requests.push(request.url()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hyperso');
  const video = page.getByTestId('hero').locator('video');
  const play = page.getByRole('button', { name: 'Play simulation' });
  await expect(play).toBeVisible();
  await expect(video).toHaveJSProperty('paused', true);
  expect(requests).toEqual([]);
  await play.click();
  await expect.poll(() => video.evaluate(el => (el as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await expect(page.getByRole('button', { name: 'Pause simulation' })).toBeVisible();
});

test('a failed movie leaves the poster and no broken control', async ({ page }) => {
  await page.route(/exit-loop(-small)?\.(webm|mp4)/, route => route.abort());
  await page.goto('/hyperso');
  const hero = page.getByTestId('hero');
  await expect(hero.getByRole('img', { name: /blocked exit/i })).toBeVisible();
  await expect(hero.locator('button')).toHaveCount(0);
});

test('mobile industry dialogs show each simulated camera view', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/hyperso/use-cases');
  const tiles = page.locator('.uc-tile');
  const files = ['dock', 'cold', 'machine', 'stock', 'stairs'];
  await expect(tiles).toHaveCount(files.length);
  for (const [i, file] of files.entries()) {
    await tiles.nth(i).click();
    const image = page.locator('dialog .uc-stack .uc-fact img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute('src', `/hyperso/${file}.webp`);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBe(960);
    await page.keyboard.press('Escape');
  }
});

test('one workflow, one illustration per step, no repeated CTAs', async ({ page }) => {
  await page.goto('/hyperso');
  const main = page.locator('main');
  const steps = main.locator('#workflow button');
  await expect(steps).toHaveCount(7);
  const images = new Set();
  for (const step of await steps.all()) {
    await step.click();
    await expect(step).toHaveAttribute('aria-expanded', 'true');
    const image = main.locator('#workflow img:visible');
    await expect(image).toHaveCount(1);
    images.add(await image.getAttribute('src'));
  }
  expect(images.size).toBe(7);
  const links = await main.locator('a').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
  expect(new Set(links).size).toBe(links.length);
});

test('the dashboard and the hero fit small screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 680 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/hyperso');
  const mascot = await page.locator('.hs-hero').boundingBox();
  const screen = await page.locator('.hh-monitor').boundingBox();
  expect(mascot!.y + mascot!.height).toBeLessThanOrEqual(screen!.y + 1);
  await page.locator('#workflow').scrollIntoViewIfNeeded();
  const demo = page.getByTestId('dashboard');
  for (const tab of ['Alerts', 'Reports', 'Privacy', 'Today']) {
    await demo.getByRole('button', { name: new RegExp(tab) }).click();
    await expect.poll(() => demo.locator('.dbx-main').evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
  }
});

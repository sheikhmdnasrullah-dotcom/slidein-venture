import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/* The origin is configurable because another app may already hold :3000 on
   this machine. Default stays the documented local server. */
const ORIGIN = process.env.TEST_ORIGIN ?? 'http://localhost:3000';

/**
 * Visual + a11y harness.
 *
 * Screenshots are deterministic snapshots, not assertions — they are the
 * artefact we squint-test and diff between stages (see scripts/squint.mjs).
 * Workers are pinned to 1 in playwright.config.ts so animation timing stays
 * comparable run to run.
 *
 * One theme. The day/night pair and the `siv-theme` toggle were removed from
 * the site (see app/styles/tone.css) — the page is made of paper, period.
 * Capturing a `night` variant here would just re-screenshot day mode under a
 * misleading label.
 */

const VIEWPORTS = [
  { name: 'mobile',  width: 390,  height: 844  },
  { name: 'tablet',  width: 768,  height: 1024 },
  { name: 'desktop', width: 1440, height: 900  },
  { name: 'wide',    width: 1920, height: 1080 },
];

const ROUTES = ['/', '/hyperso', '/hyperso/use-cases', '/hyperso/pricing', '/contact'];

for (const vp of VIEWPORTS) {
  for (const route of ROUTES) {
    test(`${vp.name} ${route}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${ORIGIN}${route}`);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      await page.screenshot({
        path: `screenshots/${vp.name}${route.replace(/\//g, '_')}.png`,
        fullPage: true,
      });
    });
  }
}

for (const route of ROUTES) {
  test(`no critical a11y violations — ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${ORIGIN}${route}`);
    await page.waitForTimeout(700);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    const serious = results.violations.filter((v) =>
      ['critical', 'serious'].includes(v.impact ?? '')
    );
    expect(
      serious,
      serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`).join('\n')
    ).toHaveLength(0);
  });
}

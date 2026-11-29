import { test, expect } from '@playwright/test';
import { sel } from './utils/selectors';

test.describe('Calculator - a11y interaction styling + layout sanity', () => {
  test.beforeEach(async ({ page }) => {
    // Uses PLAYWRIGHT_BASE_URL if provided, else defaults to Vite dev server URL.
    await page.goto('/');
  });

  test('Basic UI is present (display + buttons grid + key buttons)', async ({ page }) => {
    await expect(page.locator(sel.display), 'Display should exist').toBeVisible();
    await expect(page.locator(sel.buttonsGrid), 'Buttons grid container should exist').toBeVisible();

    await expect(page.locator(sel.btnByText('C')), 'Clear button should exist').toBeVisible();
    await expect(page.locator(sel.btnByText('=')), 'Equals button should exist').toBeVisible();
    await expect(page.locator(sel.btnByText('0')), 'Zero button should exist').toBeVisible();
  });

  test('Keyboard focus ring is visible (focus-visible)', async ({ page, browserName }) => {
    // Ensure focus starts from body
    await page.locator('body').click({ force: true });

    // Tab to a known button
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim() || '');
      if (focusedText === '7') break;
    }

    const active = page.locator(':focus');
    await expect(active).toHaveText('7');

    // Assert a visible outline is applied (CSS in PR  sets outline-style: solid).
    const outlineStyle = await active.evaluate((el) => getComputedStyle(el).outlineStyle);
    const outlineWidth = await active.evaluate((el) => getComputedStyle(el).outlineWidth);
    const outlineOffset = await active.evaluate((el) => getComputedStyle(el).outlineOffset);

    expect(outlineStyle, `Expected focus outline style to be 'solid' (browser=${browserName})`).toBe('solid');
    expect(parseFloat(outlineWidth), `Expected outline width > 0 (browser=${browser=browserName})`).toBeGreaterThan(0);
    expect(parseFloat(outlineOffset), `Expected outline offset > 0 (browser=${browserName})`).toBeGreaterThan(0);
  });

  test('Layout-critical buttons keep intended grid spans', async ({ page }) => {
    // These checks intentionally catch the PR regressions:
    // - .buttons selector broken => container not grid
    // - .clear selector broken or grid-column typo => clear span fails
    const grid = page.locator(sel.buttonsGrid);
    await expect(grid).toBeVisible();

    const gridDisplay = await grid.evaluate((el) => getComputedStyle(el).display);
    expect(gridDisplay).toBe('grid');

    const clearBtn = page.locator(sel.btnByText('C'));
    const zeroBtn = page.locator(sel.btnByText('0'));
    const equalsBtn = page.locator(sel.btnByText('='));

    const clearColEnd = await clearBtn.evaluate((el) => getComputedStyle(el).gridColumnEnd);
    // Tolerant assertion: the computed value may differ per engine, but shouldn't be auto.
    expect(clearColEnd).not.toBe('auto');

    const zeroColEnd = await zeroBtn.evaluate((el) => getComputedStyle(el).gridColumnEnd);
    expect(zeroColEnd).not.toBe('auto');

    const equalsRowEnd = await equalsBtn.evaluate((el) => getComputedStyle(el).gridRowEnd);
    expect(equalsRowEnd).not.toBe('auto');
  });

  test('Hover styling changes background or shadow (best-effort)', async ({ page, browserName }) => {
    const btn = page.locator(sel.btnByText('7'));
    await expect(btn).toBeVisible();

    const beforeBg = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
    const beforeShadow = await btn.evaluate((el) => getComputedStyle(el).boxShadow);

    await btn.hover();

    const afterBg = await btn.evaluate((el) => getComputedStyle(el).backgroundColor);
    const afterShadow = await btn.evaluate((el) => getComputedStyle(el).boxShadow);

    // Do not hardcode exact RGBA; just ensure a change happened in at least one property.
    expect(
      afterBg !== beforeBg || afterShadow !== beforeShadow,
      `Expected hover to change background or shadow (browser=${browser=browserName}). beforeBg=${beforeBg}, afterBg=${afterBg}, beforeShadow=${beforeShadow}, afterShadow=${afterShadow}`
    `).toBeTruthy();
  });
});

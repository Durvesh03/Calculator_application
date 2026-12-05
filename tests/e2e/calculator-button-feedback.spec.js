import { test, expect } from '@playwright/test';

test.describe('Calculator button interaction feedback (SCRUM-26)', () => {
  test('smoke: app loads and shows default display 0', async ({ page }) => {
    await page.goto('/');

    // ASSUMPTION: calculator display is a div with class "display" (from source code).
    await expect(page.locator('.display')).toHaveText('0');
  });

  test('hover: hovering a button changes its visual style', async ({ page }) => {
    await page.goto('/');

    // ASSUMPTION (from source): calculator buttons are plain <button> elements with visible text.
    const btn7 = page.getByRole('button', { name: '7' });

    // capture key style props before hover
    const before = await btn7.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        filter: s.filter,
        boxShadow: s.boxShadow,
      };
    });

    await btn7.hover();

    const after = await btn7.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        filter: s.filter,
        boxShadow: s.boxShadow,
      };
    });

    // Expect at least one of the properties to change. This is resilient across rendering differences.
    expect(after.filter !== before.filter || after.boxShadow !== before.boxShadow).toBeTruthy();
  });

  test('focus-visible: keyboard tab shows visible focus indicator', async ({ page, browserName }) => {
    await page.goto('/');

    const btn7 = page.getByRole('button', { name: '7' });

    // Move focus into the page; we tab until button "7" is focused.
    // There are multiple buttons; cap to avoid infinite loop.
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      if (await btn7.evaluate((el) => el === document.activeElement)) break;
    }

    await expect(btn7).toBeFocused();

    // Validate focus-visible styling by checking outline style/width.
    // Some browsers may not expose focus-visible via computedStyle reliably; checking outline width is pragmatic.
    const outline = await btn7.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        outlineStyle: s.outlineStyle,
        outlineWidth: s.outlineWidth,
        outlineColor: s.outlineColor,
        boxShadow: s.boxShadow,
      };
    });

    // We expect a visible outline OR additional box-shadow glow.
    const outlineVisible = outline.outlineStyle !== 'none' && outline.outlineWidth !== '0px';
    const glowVisible = outline.boxShadow && outline.boxShadow !== 'none';

    expect(outlineVisible || glowVisible).toBeTruthy();
  });

  test('active: pressing and holding a button shows pressed state', async ({ page }) => {
    await page.goto('/');

    const btn7 = page.getByRole('button', { name: '7' });

    const before = await btn7.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        transform: s.transform,
        filter: s.filter,
        boxShadow: s.boxShadow,
      };
    });

    // Press and hold
    await btn7.hover();
    await page.mouse.down();

    const during = await btn7.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        transform: s.transform,
        filter: s.filter,
        boxShadow: s.boxShadow,
      };
    });

    await page.mouse.up();

    // Expect pressed state differs from before (transform or box-shadow or filter)
    expect(
      during.transform !== before.transform ||
        during.filter !== before.filter ||
        during.boxShadow !== before.boxShadow,
    ).toBeTruthy();
  });
});

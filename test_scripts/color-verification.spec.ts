import { expect, test } from "@playwright/test";

test("UT-01 calculator key color mapping", async ({ page }, testInfo) => {
  await page.goto("http://127.0.0.1:5173/");
  const buttons = {
    "7": page.getByRole("button", { name: "7", exact: true }),
    "+": page.getByRole("button", { name: "+", exact: true }),
    C: page.getByRole("button", { name: "C", exact: true }),
    "=": page.getByRole("button", { name: "=", exact: true }),
  };
  await testInfo.attach("UT-01", { body: await page.screenshot(), contentType: "image/png" });
  const colors = {
    "7": await buttons["7"].evaluate((element) => getComputedStyle(element).backgroundColor),
    "+": await buttons["+"].evaluate((element) => getComputedStyle(element).backgroundColor),
    C: await buttons.C.evaluate((element) => getComputedStyle(element).backgroundColor),
    "=": await buttons["="].evaluate((element) => getComputedStyle(element).backgroundColor),
  };
  console.log("UT-01 computed colors:", JSON.stringify(colors));
  expect(colors).toEqual({
    "7": "rgb(255, 255, 0)",
    "+": "rgb(255, 0, 0)",
    C: "rgb(255, 0, 0)",
    "=": "rgb(255, 0, 0)",
  });
});

test("UT-02 keyboard focus-visible style", async ({ page }, testInfo) => {
  await page.goto("http://127.0.0.1:5173/");
  const seven = page.getByRole("button", { name: "7", exact: true });
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  await testInfo.attach("UT-02", { body: await page.screenshot(), contentType: "image/png" });
  const state = await seven.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      focused: document.activeElement === element,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
    };
  });
  console.log("UT-02 computed focus:", JSON.stringify(state));
  expect(state.focused).toBe(true);
  expect(state.outlineStyle).not.toBe("none");
  expect(parseFloat(state.outlineWidth)).toBeGreaterThanOrEqual(3);
  expect(state.outlineColor).toBe("rgb(255, 255, 255)");
});

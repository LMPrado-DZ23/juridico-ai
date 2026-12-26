import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

for (const width of [360, 390, 768]) {
  test(`foco público não fica sob a barra fixa em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const bar = page.getByRole("navigation", { name: "Acesso ao piloto no celular" });
    await expect(bar).toBeVisible();
    for (let i = 0; i < 240; i++) {
      const key = i < 120 ? "Tab" : "Shift+Tab";
      await page.keyboard.press(key);
      const obscured = await page.evaluate(async () => {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const active = document.activeElement;
        const bar = document.querySelector(".public-mobile-cta");
        if (
          !(active instanceof HTMLElement) ||
          active === document.body ||
          active === document.documentElement ||
          !bar ||
          bar.contains(active)
        )
          return false;
        const rect = active.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight)
          return false;
        const barRect = bar.getBoundingClientRect();
        return (
          barRect.width > 0 &&
          barRect.height > 0 &&
          rect.left < barRect.right &&
          rect.right > barRect.left &&
          rect.top < barRect.bottom &&
          rect.bottom > barRect.top
        );
      });
      expect(obscured, `controle focado coberto pela barra, ${key} ${i + 1}`).toBe(false);
    }
  });
}

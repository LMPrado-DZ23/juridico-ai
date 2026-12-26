import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

for (const width of [360, 390, 768]) {
  test(`foco público não fica sob a barra fixa em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const bar = page.getByRole("navigation", { name: "Acesso ao piloto no celular" });
    await expect(bar).toBeVisible();
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press("Tab");
      const obscured = await page.evaluate(async () => {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        const active = document.activeElement;
        const bar = document.querySelector(".public-mobile-cta");
        if (!(active instanceof HTMLElement) || !bar || bar.contains(active)) return false;
        const rect = active.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= 0 || rect.top >= innerHeight)
          return false;
        const hit = document.elementFromPoint(
          Math.min(innerWidth - 1, Math.max(0, rect.left + rect.width / 2)),
          Math.min(innerHeight - 1, Math.max(0, rect.top + rect.height / 2)),
        );
        return !!hit && bar.contains(hit);
      });
      expect(obscured, `controle focado coberto pela barra, Tab ${i + 1}`).toBe(false);
    }
  });
}

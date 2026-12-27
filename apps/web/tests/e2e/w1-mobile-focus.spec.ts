import { expect, test } from "@playwright/test";

test.setTimeout(120_000);

test("painel ilustrativo permite rolagem por teclado em tela baixa", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 390 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const panel = page.getByRole("tabpanel", { name: "Autos" });
  await panel.focus();
  await expect(panel).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Tab");
  await expect(panel).not.toBeFocused();
});

for (const width of [360, 390, 768]) {
  test(`foco público não fica sob a barra fixa em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const bar = page.getByRole("navigation", { name: "Acesso ao piloto no celular" });
    await expect(bar).toBeVisible();
    for (let i = 0; i < 240; i++) {
      const key = i < 120 ? "Tab" : "Shift+Tab";
      await page.keyboard.press(key);
      const focusState = await page.evaluate(async () => {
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
          return null;
        const rect = active.getBoundingClientRect();
        if (!rect.width || !rect.height) return null;
        const barRect = bar.getBoundingClientRect();
        const visible =
          rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
        const obscured =
          barRect.width > 0 &&
          barRect.height > 0 &&
          rect.left < barRect.right &&
          rect.right > barRect.left &&
          rect.top < barRect.bottom &&
          rect.bottom > barRect.top;
        return { visible, obscured };
      });
      if (focusState) {
        expect(focusState.visible, `foco fora da tela, ${key} ${i + 1}`).toBe(true);
        expect(focusState.obscured, `controle focado coberto pela barra, ${key} ${i + 1}`).toBe(
          false,
        );
      }
    }
  });
}

import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  for (const path of [
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/auth/google-callback",
  ]) {
    test(`marca oficial preserva proporção em ${path} com ${width}px`, async ({
      page,
      request,
    }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width, height: 900 });
      const asset = await request.get("/dz23-brand.svg");
      expect(asset.status()).toBe(200);
      expect(asset.headers()["content-type"]).toContain("image/svg+xml");
      expect(await asset.text()).toContain('viewBox="0 0 2086 660"');
      await page.goto(path, { waitUntil: "domcontentloaded" });
      const logo = page.getByRole("img", { name: "DZ23 Jurídico.IA", exact: true });
      await expect(logo).toBeVisible();
      await expect
        .poll(() =>
          logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0),
        )
        .toBe(true);
      const box = await logo.boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width / box!.height - 2086 / 660)).toBeLessThan(0.03);
    });
  }
}

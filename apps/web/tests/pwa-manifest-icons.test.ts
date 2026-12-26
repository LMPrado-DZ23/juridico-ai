import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const publicFile = (name: string) => readFileSync(resolve(process.cwd(), "public", name));

describe("ícones instaláveis do PWA", () => {
  it("declara imagens PNG quadradas com dimensões reais", () => {
    const manifest = JSON.parse(publicFile("manifest.json").toString("utf8"));
    for (const size of [192, 512]) {
      const icon = manifest.icons.find(
        (item: { sizes: string }) => item.sizes === `${size}x${size}`,
      );
      expect(icon).toBeDefined();
      expect(icon.purpose.split(/\s+/)).toContain("maskable");
      const bytes = publicFile(icon.src.slice(1));
      expect(bytes.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(bytes.readUInt32BE(16)).toBe(size);
      expect(bytes.readUInt32BE(20)).toBe(size);
    }
    const apple = publicFile("dz23-pwa-180.png");
    expect(apple.readUInt32BE(16)).toBe(180);
    expect(apple.readUInt32BE(20)).toBe(180);
  });
});

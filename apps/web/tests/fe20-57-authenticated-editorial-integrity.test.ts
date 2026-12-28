import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (relativePath: string) => readFileSync(resolve(process.cwd(), relativePath), "utf8");

describe("FE-20-57: superfícies autenticadas com composição editorial", () => {
  const surfaces = [
    {
      path: "src/routes/whatsapp/index.tsx",
      kicker: "Comunicação / integrações",
      tracking: "tracking-tight",
      kickerTracking: "tracking-[0.18em]",
    },
    {
      path: "src/routes/ocr/index.tsx",
      kicker: "Documentos / processamento",
      tracking: "tracking-tight",
      kickerTracking: "tracking-[0.18em]",
    },
    {
      path: "src/routes/minha-empresa.tsx",
      kicker: "Conta / organização",
      tracking: "tracking-tight",
      kickerTracking: "tracking-[0.18em]",
    },
    // Minutas usa tracking amplo no contexto e espaçamento padrão no título.
    {
      path: "src/modules/legal-documents/pages/LegalDraftsPage.tsx",
      kicker: "Documentos / revisão humana",
      tracking: null,
      kickerTracking: "tracking-widest",
    },
    {
      path: "src/modules/reports/components/FinOpsDashboard.tsx",
      kicker: "Relatórios / governança",
      tracking: "tracking-tight",
      kickerTracking: "tracking-[0.18em]",
    },
  ] as const;

  it("preserva título e espaçamento editorial em cada superfície autenticada", () => {
    for (const { path, kicker, tracking, kickerTracking } of surfaces) {
      const source = read(path);
      const header = source.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
      expect(header, path).toBeDefined();
      const context = [...(header ?? "").matchAll(/<p className="([^"]*)">([^<]*)<\/p>/g)].find(
        (match) => match[2]?.trim() === kicker,
      );
      expect(context, path).toBeDefined();
      const contextClasses = context?.[1]?.split(/\s+/) ?? [];
      expect(contextClasses, path).toEqual(
        expect.arrayContaining(["uppercase", "font-semibold", kickerTracking]),
      );
      const titles = [...(header ?? "").matchAll(/<h1\b[^>]*className="([^"]*)"[^>]*>/g)];
      expect(titles, path).toHaveLength(1);
      const classes = titles[0]?.[1]?.split(/\s+/) ?? [];
      expect(classes, path).toEqual(
        expect.arrayContaining(["font-serif", "text-3xl", "font-semibold"]),
      );
      if (tracking) {
        expect(classes, path).toContain(tracking);
      } else {
        expect(
          classes.filter((value) => value.startsWith("tracking-")),
          path,
        ).toEqual([]);
      }
      expect(classes, path).not.toContain("font-bold");
    }
  });

  it("preserva os bloqueios de integração e os contratos fail-closed", () => {
    expect(read("src/routes/whatsapp/index.tsx")).toContain("IntegrationDisabledBanner");
    expect(read("src/routes/ocr/index.tsx")).toContain("OCRWidget");
    expect(read("src/routes/minha-empresa.tsx")).toContain('permission="settings.view"');
    expect(read("src/modules/legal-documents/pages/LegalDraftsPage.tsx")).toContain(
      'permission="draft.view"',
    );
    expect(read("src/modules/reports/components/FinOpsDashboard.tsx")).toContain(
      "IntegrationUnavailableNotice",
    );
  });
});

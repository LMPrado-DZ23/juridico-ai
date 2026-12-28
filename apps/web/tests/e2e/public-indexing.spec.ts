import { expect, test } from "@playwright/test";

test("HTML público e privado emite diretivas de indexação coerentes", async ({ request }) => {
  for (const path of ["/", "/ajuda", "/areas-juridicas", "/planos", "/privacidade", "/termos"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()["x-robots-tag"], path).toBeUndefined();
    const tags = (await response.text()).match(/<meta\b[^>]*name="robots"[^>]*>/g) ?? [];
    expect(tags, path).toHaveLength(1);
    expect(tags[0], path).toContain('content="index, follow"');
  }
  for (const path of ["/dashboard", "/auth/login", "/pagina-inexistente"]) {
    const response = await request.get(path);
    expect(response.headers()["x-robots-tag"], path).toBe("noindex, nofollow");
    const tags = (await response.text()).match(/<meta\b[^>]*name="robots"[^>]*>/g) ?? [];
    expect(tags, path).toHaveLength(1);
    expect(tags[0], path).toContain('content="noindex, nofollow"');
  }
});

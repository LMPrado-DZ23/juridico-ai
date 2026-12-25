import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../src/", import.meta.url));
const read = (name) => readFile(path.join(root, name), "utf8");

function assertPublicAuthRoute(source, name) {
  assert.doesNotMatch(source, /\bbeforeLoad\s*[:(]/, name);
  assert.doesNotMatch(
    source,
    /\b(?:getSession|getUser|useSession|useAuth|onAuthStateChange|createServerFn)\s*\(/,
    name,
  );
}

test("rotas de autenticação não consultam sessão em beforeLoad", async () => {
  for (const route of ["login", "register"]) {
    const routePath = `routes/auth/${route}.tsx`;
    assertPublicAuthRoute(await read(routePath), routePath);
    const source = await read(`pages/auth/${route === "login" ? "LoginPage" : "RegisterPage"}.tsx`);
    assert.doesNotMatch(source, /beforeLoad\s*:/);
    assert.match(source, /isAuthConfigured/);
    assert.match(source, /useEffect\(/);
    assert.match(source, /autoComplete="(?:current|new)-password"/);
    assert.match(source, /aria-pressed=/);
    assert.match(source, /h-11 w-11/);
  }
  const register = await read("pages/auth/RegisterPage.tsx");
  assert.match(register, /aria-describedby=\{passwordError/);
  assert.match(register, /id="password-error" role="alert"/);
});

test("fronteira rejeita exemplos de carregamento e consulta de sessão", () => {
  for (const source of [
    "beforeLoad: async () => {}",
    "beforeLoad() {}",
    "const session = await supabase.auth.getSession()",
    "useAuth()",
  ]) {
    assert.throws(() => assertPublicAuthRoute(source, "exemplo"), assert.AssertionError);
  }
});

test("cliente legado não expõe sessão nem cliente global", async () => {
  const source = await read("integrations/supabase/client.ts");
  assert.match(source, /storage: memoryStorage/);
  assert.match(source, /localStorage\.removeItem/);
  assert.doesNotMatch(source, /window\.__supabase|storage:\s*localStorage/);
});

test("frontend não grava diretamente na tabela de auditoria", async () => {
  async function visit(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await visit(full);
      else if (/\.[jt]sx?$/.test(entry.name) && !entry.name.endsWith(".d.ts")) {
        const source = await readFile(full, "utf8");
        assert.doesNotMatch(source, /\.from\(\s*["'`]core_audit_logs["'`]\s*\)/, full);
      }
    }
  }
  await visit(root);
});

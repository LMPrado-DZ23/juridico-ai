import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");

test("listener de rede é removido e ignora eventos após desmontagem", async () => {
  const source = await readFile(
    resolve(root, "src/hooks/useNetworkStatus.ts"),
    "utf8",
  );
  assert.match(source, /const unsubscribe = NetInfo\.addEventListener/);
  assert.match(source, /let mounted = true/);
  assert.match(source, /if \(mounted\) setIsOnline/);
  assert.match(source, /mounted = false/);
  assert.match(source, /unsubscribe\(\)/);
});

test("painel de estado é anunciado sem transformar indisponibilidade em sucesso", async () => {
  const panel = await readFile(
    resolve(root, "src/components/StatePanel.tsx"),
    "utf8",
  );
  const app = await readFile(resolve(root, "App.tsx"), "utf8");
  assert.match(panel, /accessibilityLiveRegion="polite"/);
  assert.match(
    panel,
    /accessibilityRole=\{tone === ["']danger["'] \? ["']alert["'] : undefined\}/,
  );
  assert.match(app, /network\.isOnline !== true/);
  assert.match(app, /Nenhuma ação foi executada/);
});

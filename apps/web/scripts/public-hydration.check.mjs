import assert from "node:assert/strict";
import test from "node:test";
import { preparePublicHydration } from "./public-hydration.mjs";

test("preserva conteúdo e prepara somente a entrada pública", () => {
  const html = '<link rel="modulepreload" href="/assets/chunk.js"><link rel="stylesheet" href="/assets/style.css"><h1>Texto</h1><script type="module" async="" src="/assets/index-abc.js"></script>';
  const result = preparePublicHydration(html);
  assert.match(result, /<h1>Texto<\/h1>/);
  assert.match(result, /rel="stylesheet"/);
  assert.doesNotMatch(result, /modulepreload/);
  assert.match(result, /data-entry="\/assets\/index-abc.js"/);
});

test("falha quando a entrada não pode ser identificada", () => {
  assert.throws(() => preparePublicHydration('<script type="module" src="https://example.org/app.js"></script>'));
});

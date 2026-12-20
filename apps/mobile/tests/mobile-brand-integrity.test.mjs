import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const app = fs.readFileSync(new URL('../App.tsx', import.meta.url), 'utf8');
const login = fs.readFileSync(new URL('../src/screens/LoginScreen.tsx', import.meta.url), 'utf8');

test('mobile uses the official DZ23 Jurídico.IA naming in visible headers', () => {
  assert.match(app, /DZ23 Jurídico\.IA/);
  assert.match(login, /DZ23 Jurídico\.IA/);
  assert.doesNotMatch(app, /DZ23 JURÍDICO AI/);
  assert.doesNotMatch(login, /DZ23 JURÍDICO AI/);
});

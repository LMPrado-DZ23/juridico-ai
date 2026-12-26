import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const index = fs.readFileSync(new URL('../web/index.html', import.meta.url), 'utf8');
const readme = fs.readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const tauri = fs.readFileSync(new URL('../src-tauri/tauri.conf.json', import.meta.url), 'utf8');
const cargo = fs.readFileSync(new URL('../src-tauri/Cargo.toml', import.meta.url), 'utf8');

test('desktop shell uses the official brand and institutional theme color', () => {
  assert.match(index, /application-name" content="DZ23 Jurídico\.IA"/);
  assert.match(index, /theme-color" content="#0B1F33"/);
  assert.match(index, /<title>DZ23 Jurídico\.IA<\/title>/);
  assert.match(readme, /# DZ23 Jurídico\.IA — Desktop Windows-first/);
  assert.doesNotMatch(readme, /# DZ23 Jurídico AI/);
  assert.match(tauri, /"productName": "DZ23 Jurídico\.IA"/);
  assert.match(tauri, /"title": "DZ23 Jurídico\.IA"/);
  assert.match(cargo, /Shell desktop Windows-first do DZ23 Jurídico\.IA/);
  assert.doesNotMatch(tauri, /DZ23 Jurídico AI/);
});

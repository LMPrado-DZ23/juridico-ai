import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = readFileSync(new URL('../../../.github/workflows/frontend.yml', import.meta.url), 'utf8');

test('iOS Simulator CI builds Release so the app embeds its JavaScript bundle', () => {
  assert.match(workflow, /-configuration Release\s/);
  assert.match(workflow, /Build\/Products\/Release-iphonesimulator\/\$IOS_SCHEME\.app/);
});

test('iOS Simulator CI rejects an app without main.jsbundle before Maestro starts', () => {
  assert.match(workflow, /\[\[ ! -s "\$app_path\/main\.jsbundle" \]\]/);
  assert.match(workflow, /Release iOS app is missing its embedded JavaScript bundle/);
});

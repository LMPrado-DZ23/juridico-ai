import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = readFileSync(new URL('../../../.github/workflows/frontend.yml', import.meta.url), 'utf8');
const iosFlow = readFileSync(new URL('../e2e/maestro/login-unavailable-ios.yaml', import.meta.url), 'utf8');

test('iOS Simulator CI builds Release so the app embeds its JavaScript bundle', () => {
  assert.match(workflow, /mobile-ios-build:[\s\S]*?runs-on: macos-26/);
  assert.match(workflow, /Select Xcode 26\.5 for iOS Simulator compatibility[\s\S]*?xcode-select --switch \/Applications\/Xcode_26\.5\.app/);
  assert.match(workflow, /-configuration Release\s/);
  assert.match(workflow, /Build\/Products\/Release-iphonesimulator\/\$IOS_SCHEME\.app/);
});

test('iOS Simulator CI rejects an app without main.jsbundle before Maestro starts', () => {
  assert.match(workflow, /\[\[ ! -s "\$app_path\/main\.jsbundle" \]\]/);
  assert.match(workflow, /Release iOS app is missing its embedded JavaScript bundle/);
});

test('iOS smoke asserts the unavailable state using separately accessible text nodes', () => {
  assert.match(iosFlow, /assertVisible: "Não foi possível entrar"/);
  assert.match(iosFlow, /assertVisible: "Nenhuma ação foi executada\."/);
  assert.doesNotMatch(iosFlow, /O servidor do piloto está indisponível\. Nenhuma ação foi executada\./);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = readFileSync(new URL('../../../.github/workflows/frontend.yml', import.meta.url), 'utf8');
const iosFlow = readFileSync(new URL('../e2e/maestro/login-unavailable-ios.yaml', import.meta.url), 'utf8');
const androidOfflineFlow = readFileSync(new URL('../e2e/maestro/login-offline.yaml', import.meta.url), 'utf8');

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

test('iOS smoke matches the combined accessible text for the unavailable alert', () => {
  assert.match(iosFlow, /visible: "E-mail profissional"/);
  assert.match(iosFlow, /assertVisible: "E-mail profissional"/);
  assert.match(iosFlow, /text: 'Não foi possível entrar\.\*Nenhuma ação foi executada\[\.\]'/);
});

test('Android offline smoke enables airplane mode before app startup', () => {
  assert.match(androidOfflineFlow, /- setAirplaneMode: enabled[\s\S]*?- launchApp:\s+clearState: true/);
  assert.match(androidOfflineFlow, /visible: "Você está offline"/);
  assert.match(androidOfflineFlow, /enabled: false/);
});

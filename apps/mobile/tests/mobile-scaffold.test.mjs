import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');

test('scaffold declara armazenamento seguro e não armazenamento comum', async () => {
  const pkg = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
  const session = await readFile(resolve(root, 'src/services/secure-session.ts'), 'utf8');
  assert.ok(pkg.dependencies['expo-secure-store']);
  assert.match(session, /expo-secure-store/);
  assert.doesNotMatch(session, /@react-native-async-storage\/async-storage/);
});

test('aprovação não possui implementação local nem dados de exemplo', async () => {
  const api = await readFile(resolve(root, 'src/services/api.ts'), 'utf8');
  const screen = await readFile(resolve(root, 'src/screens/ApprovalQueueScreen.tsx'), 'utf8');
  assert.match(api, /BackendUnavailableError/);
  assert.match(api, /approveVersion/);
  assert.match(api, /Nenhuma ação foi executada/);
  assert.match(screen, /Nenhuma aprovação é feita/);
  assert.match(screen, /disabled/);
  assert.doesNotMatch(screen, /versionHash|processo|CPF|CNPJ/);
});

test('somente a superfície autorizada está presente nesta fatia', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  assert.match(app, /Aprovações/);
  assert.match(app, /Auditoria/);
  assert.match(app, /offline/);
});

test('sessão segura rejeita conteúdo inválido e conectividade desconhecida é explícita', async () => {
  const session = await readFile(resolve(root, 'src/services/secure-session.ts'), 'utf8');
  const network = await readFile(resolve(root, 'src/hooks/useNetworkStatus.ts'), 'utf8');
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  assert.match(session, /Date\.parse/);
  assert.match(session, /clearSession/);
  assert.match(network, /status: isOnline === null \? 'unknown'/);
  assert.match(app, /Conexão não verificada/);
});

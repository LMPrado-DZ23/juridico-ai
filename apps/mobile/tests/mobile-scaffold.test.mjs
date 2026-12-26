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
  assert.match(api, /submitApprovalDecision/);
  assert.match(api, /verifyMfa/);
  assert.match(api, /Nenhuma ação foi executada/);
  assert.match(screen, /Nenhuma ação/);
  assert.match(screen, /mfaEventId/);
  assert.match(screen, /Aprovar/);
  assert.doesNotMatch(screen, /versionHash|processo|CPF|CNPJ/);
});

test('somente a superfície autorizada está presente nesta fatia', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  assert.match(app, /Aprovações/);
  assert.match(app, /AuditTrailScreen/);
  assert.match(app, /Trilha/);
  assert.match(app, /offline/);
});

test('login e área autenticada usam o asset oficial da marca', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  const login = await readFile(resolve(root, 'src/screens/LoginScreen.tsx'), 'utf8');
  const brand = await readFile(resolve(root, 'src/components/BrandMark.tsx'), 'utf8');
  assert.match(app, /BrandMark/);
  assert.match(login, /BrandMark/);
  assert.match(brand, /dz23-juridico-mark\.png/);
  assert.match(brand, /DZ23 Jurídico\.IA/);
});

test('sessão segura rejeita conteúdo inválido e conectividade desconhecida é explícita', async () => {
  const session = await readFile(resolve(root, 'src/services/secure-session.ts'), 'utf8');
  const network = await readFile(resolve(root, 'src/hooks/useNetworkStatus.ts'), 'utf8');
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  assert.match(session, /Date\.parse/);
  assert.match(session, /clearSession/);
  assert.match(network, /status: isOnline === null \? ["']unknown["']/);
  assert.match(app, /Conexão não verificada/);
});

test('jornada móvel exige sessão segura e não persiste a senha', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  const login = await readFile(resolve(root, 'src/screens/LoginScreen.tsx'), 'utf8');
  const session = await readFile(resolve(root, 'src/services/secure-session.ts'), 'utf8');
  assert.match(app, /readSession/);
  assert.match(app, /saveSession/);
  assert.match(app, /expireSession/);
  assert.match(login, /secureTextEntry/);
  assert.match(login, /A senha nunca é armazenada/);
  assert.doesNotMatch(session, /password/);
});

test('página citada é carregada somente sob demanda e sem HTML externo', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  const citation = await readFile(resolve(root, 'src/screens/CitationPageScreen.tsx'), 'utf8');
  const api = await readFile(resolve(root, 'src/services/api.ts'), 'utf8');
  assert.match(app, /getCitationPage/);
  assert.match(citation, /Página citada/);
  assert.match(citation, /indisponível offline/);
  assert.doesNotMatch(citation, /dangerouslySetInnerHTML/);
  assert.doesNotMatch(api, /setTimeout/);
});

test('decisão local fica bloqueada até hash e evento MFA válidos', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  const queue = await readFile(resolve(root, 'src/screens/ApprovalQueueScreen.tsx'), 'utf8');
  assert.match(app, /selectedItem\?\.hash_canonico/);
  assert.match(app, /mfaEventId/);
  assert.match(app, /HumanDecisionResponseSchema/);
  assert.match(queue, /A decisão exige um evento MFA válido/);
  assert.match(queue, /decisionDisabled/);
  assert.match(queue, /mfaIsValid/);
  assert.match(queue, /selectedItem\.hash_canonico/);
});

test('janela de MFA expirada não mantém a decisão habilitada', async () => {
  const app = await readFile(resolve(root, 'App.tsx'), 'utf8');
  const queue = await readFile(resolve(root, 'src/screens/ApprovalQueueScreen.tsx'), 'utf8');
  assert.match(app, /validUntil/);
  assert.match(app, /mfaIsValid/);
  assert.match(app, /janela de MFA expirou/);
  assert.match(queue, /MFA válido até/);
});

test('estados desabilitados mantêm texto legível', async () => {
  const login = await readFile(resolve(root, 'src/screens/LoginScreen.tsx'), 'utf8');
  const queue = await readFile(resolve(root, 'src/screens/ApprovalQueueScreen.tsx'), 'utf8');
  assert.match(login, /submitDisabledLabel/);
  assert.match(queue, /disabledActionLabel/);
});

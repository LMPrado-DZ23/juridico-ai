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
  assert.match(source, /unsubscribe = NetInfo\.addEventListener/);
  assert.match(source, /subscribe\(\);\s*const fetchGeneration = eventGeneration/);
  assert.match(source, /void NetInfo\.fetch\(\)\.then/);
  assert.match(source, /eventGeneration === fetchGeneration/);
  assert.match(source, /let mounted = true/);
  assert.match(source, /if \(mounted\) \{/);
  assert.match(source, /eventGeneration \+= 1/);
  assert.match(source, /mounted = false/);
  assert.match(source, /unsubscribe\?\.\(\)/);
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

test("resposta de decisão do servidor encerra o contexto local e anuncia o resultado", async () => {
  const app = await readFile(resolve(root, "App.tsx"), "utf8");
  const queue = await readFile(
    resolve(root, "src/screens/ApprovalQueueScreen.tsx"),
    "utf8",
  );
  assert.match(app, /const parsedResult = HumanDecisionResponseSchema\.safeParse\(result\)/);
  assert.match(app, /setDecisionOutcome\(parsedResult\.data\.status\)/);
  assert.match(app, /setSelectedItem\(undefined\)/);
  assert.match(app, /setMfaEventId\(undefined\)/);
  assert.match(app, /decisionOutcome=\{decisionOutcome\}/);
  assert.match(queue, /Decisão registrada pelo servidor/);
  assert.match(queue, /removidos da sessão local para impedir repetição/);
  assert.match(queue, /accessibilityHint="Valida o código MFA com o servidor/);
});

test("controles que exigem servidor ficam desabilitados quando o celular está offline", async () => {
  const queue = await readFile(
    resolve(root, "src/screens/ApprovalQueueScreen.tsx"),
    "utf8",
  );
  const summary = await readFile(
    resolve(root, "src/screens/CaseSummaryScreen.tsx"),
    "utf8",
  );
  assert.match(queue, /const offline = isOnline !== true/);
  assert.match(queue, /const decisionDisabled = offline \|\|/);
  assert.match(queue, /const mfaDisabled = offline \|\|/);
  assert.match(queue, /disabled=\{mfaDisabled\}/);
  assert.match(queue, /actionLabel=\{isOnline === true \? 'Tentar novamente' : undefined\}/);
  assert.match(summary, /disabled=\{isOnline !== true\}/);
  assert.match(summary, /actionLabel=\{isOnline === true \? 'Tentar novamente' : undefined\}/);
  assert.match(summary, /Consulta a página citada somente quando a conexão estiver disponível/);
});

test("retorno ao app revalida a janela MFA e anuncia a expiração", async () => {
  const app = await readFile(resolve(root, "App.tsx"), "utf8");
  const queue = await readFile(
    resolve(root, "src/screens/ApprovalQueueScreen.tsx"),
    "utf8",
  );
  assert.match(app, /AppState\.addEventListener\(["']change["']/);
  assert.match(app, /nextAppState !== ["']active["']/);
  assert.match(app, /expiresAt > Date\.now\(\)/);
  assert.match(app, /mfaExpiresAt <= Date\.now\(\)/);
  assert.match(queue, /Platform\.OS === ["']ios["']\) AccessibilityInfo\.announceForAccessibility\(mfaErrorMessage\)/);
  assert.match(queue, /accessibilityLiveRegion=\{Platform\.OS === ["']android["'] \? ["']assertive["'] : ["']none["']\}/);
});

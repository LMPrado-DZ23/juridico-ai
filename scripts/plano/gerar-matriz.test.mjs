import assert from "node:assert/strict";
import test from "node:test";
import { gerarRegistros, serializarMatriz, verificarMatriz } from "./gerar-matriz.mjs";

const plano = `
## 28 Título
### 28.2 Título
#### 28.2.1 M01 Jurídico
| ID | Requisito | Persona | Prioridade | Portão | Teste de aceite |
|---|---|---|---|---|---|
| RQ-01 | isolamento | P1 | MUST | G-APP-2 e G-NUVEM | teste |
### 28.3 Título
**Motor de cada linha na matriz:** ADV-01: M04. Persona: P1.
| ID | Capacidade | Meta | Prova | Portão | Prioridade |
|---|---|---|---|---|---|
| ADV-01 | conversa | meta | prova | G-APP-2 | MUST |
## 29 Título
Todas as linhas são MUST, valem para todas as personas e entram na matriz com o motor transversal.
| ID | Requisito | Meta | Como se prova | Portão |
|---|---|---|---|---|
| NF-01 | carga | meta | prova | G-APP-2 |
`;

test("gera uma linha por requisito e portão, sem marcar conclusão", () => {
  const { registros } = gerarRegistros(plano);
  assert.deepEqual(registros.map(linha => linha.id), ["RQ-01@G-APP-2", "RQ-01@G-NUVEM", "ADV-01", "NF-01"]);
  assert.equal(registros[0].estado, "NAO_VERIFICADO");
  assert.equal(registros[0].nivel_ci, "NOT_RUN");
});

test("compara matriz nos dois sentidos e detecta linha extra", () => {
  const { registros } = gerarRegistros(plano);
  const matriz = serializarMatriz([...registros, { ...registros[0], id: "EXTRA" }]);
  const resultado = verificarMatriz(plano, matriz);
  assert.equal(resultado.ok, false);
  assert.match(resultado.erros.join("\n"), /linha extra: EXTRA/);
});

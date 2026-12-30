# AP-10b — Auditoria determinística de licenças

**Estado:** `PARTIAL` · gate de licenças fechado
**Escopo:** os seis lockfiles versionados abaixo, na árvore desta branch
**Método:** inspeção local dos campos de licença; nenhum valor foi inferido pelo nome do componente, pacote, URL ou ecossistema.

## Regra aplicada

- `PASS`: a licença está declarada no lockfile e todos os identificadores da expressão estão na lista permitida da política existente.
- `NOT_VERIFIED`: a licença está ausente, tem formato não reconhecido ou contém identificador fora da lista permitida. Requer revisão manual; não equivale a aprovação.
- `FAIL`: somente valores explicitamente proibidos pela política são classificados assim. Nenhum componente real desta execução apresentou esse estado.

Licenças permitidas pela política atual: `MIT`, `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC`, `MPL-2.0`, `GPL-2.0-only`, `GPL-2.0-or-later`, `GPL-3.0-only`, `GPL-3.0-or-later`, `LGPL-2.1-only`, `LGPL-2.1-or-later`, `LGPL-3.0-only`, `LGPL-3.0-or-later`, `AGPL-3.0-only`, `AGPL-3.0-or-later`, `Unlicense`, `CC0-1.0`, `Zlib` e `Python-2.0`.

Valores explicitamente proibidos para o teste de política: `UNLICENSED`, `Proprietary`, `Commercial`, `BUSL-1.1`, `SSPL-1.0`, `PolyForm-Noncommercial-1.0.0`, `CC-BY-NC-4.0` e `CC-BY-NC-SA-4.0`. Valores desconhecidos não são reclassificados como proibidos.

## Resultado reproduzível

Foram examinados `3.851` componentes: `3.723 PASS`, `0 FAIL` e `128 NOT_VERIFIED`. Portanto, o gate permanece fechado. A ausência de `FAIL` real não compensa os `128` itens sem prova suficiente.

Comando de reprodução usado para a classificação: `node --input-type=module -` com leitura somente dos seis lockfiles e importação de `scripts/seguranca/licencas.mjs`.

## Componentes que permanecem sem aprovação

`declaração` usa `—` quando o lockfile não possui campo de licença.

### `programa/backend/package-lock.json`

| Componente | Versão | Declaração | Estado | Motivo |
|---|---:|---|---|---|
| @isaacs/nonrecursive-glob-match | 1.1.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.9.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| caniuse-lite | 1.0.30001819 | CC-BY-4.0 | NOT_VERIFIED | identificador não reconhecido |
| duck | 0.1.12 | BSD | NOT_VERIFIED | identificador não reconhecido |
| glob | 14.0.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 11.0.8 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| json-schema | 0.4.0 | (AFL-2.1 OR BSD-3-Clause) | NOT_VERIFIED | formato não reconhecido |
| jszip | 3.10.2 | (MIT OR GPL-3.0-or-later) | NOT_VERIFIED | formato não reconhecido |
| lru-cache | 11.5.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 10.2.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minipass | 7.1.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| pako | 1.0.11 | (MIT AND Zlib) | NOT_VERIFIED | formato não reconhecido |
| path-scurry | 3.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| sax | 1.6.1 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| sentry | 0.49.0 | FSL-1.1-Apache-2.0 | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |

### `programa/frontend/package-lock.json`

| Componente | Versão | Declaração | Estado | Motivo |
|---|---:|---|---|---|
| @docx-editor.dev/fonts | 2.37.0 | Apache-2.0 AND OFL-1.1 AND LicenseRef-GUST-Font-License | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 11.0.8 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| @isaacs/nonrecursive-glob-match | 1.1.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| @docx-editor.dev/fonts | 2.45.1 | Apache-2.0 AND OFL-1.1 AND LicenseRef-GUST-Font-License | NOT_VERIFIED | identificador não reconhecido |
| glob | 14.0.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| lru-cache | 11.5.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 11.0.8 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| path-scurry | 3.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| caniuse-lite | 1.0.30001810 | CC-BY-4.0 | NOT_VERIFIED | identificador não reconhecido |
| dompurify | 3.5.1 | (MPL-2.0 OR Apache-2.0) | NOT_VERIFIED | formato não reconhecido |
| minimatch | 10.2.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 11.0.8 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| glob | 13.0.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 10.2.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| lru-cache | 11.5.2 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| jstat | 1.9.6 | — | NOT_VERIFIED | ausente no lockfile |
| jszip | 3.10.1 | (MIT OR GPL-3.0-or-later) | NOT_VERIFIED | formato não reconhecido |
| minipass | 7.1.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| type-fest | 5.9.0 | (MIT OR CC0-1.0) | NOT_VERIFIED | formato não reconhecido |
| only | 0.0.2 | — | NOT_VERIFIED | ausente no lockfile |
| pako | 1.0.11 | (MIT AND Zlib) | NOT_VERIFIED | formato não reconhecido |
| path-scurry | 2.0.2 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| lru-cache | 11.5.2 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| sentry | 0.49.0 | FSL-1.1-Apache-2.0 | NOT_VERIFIED | identificador não reconhecido |
| type-fest | 0.7.1 | (MIT OR CC0-1.0) | NOT_VERIFIED | formato não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| type-fest | 4.41.0 | (MIT OR CC0-1.0) | NOT_VERIFIED | formato não reconhecido |

### `programa/desktop/package-lock.json`

| Componente | Versão | Declaração | Estado | Motivo |
|---|---:|---|---|---|
| chownr | 3.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| isexe | 3.1.5 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 10.2.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minipass | 7.1.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| isexe | 4.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| sanitize-filename | 1.6.4 | WTFPL OR ISC | NOT_VERIFIED | identificador não reconhecido |
| sax | 1.6.1 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| tar | 7.5.24 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| yallist | 5.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| truncate-utf8-bytes | 1.0.2 | WTFPL | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| type-fest | 0.13.1 | (MIT OR CC0-1.0) | NOT_VERIFIED | formato não reconhecido |
| utf8-byte-length | 1.0.5 | (WTFPL OR MIT) | NOT_VERIFIED | formato não reconhecido |

### `programa/word-addin/package-lock.json`

| Componente | Versão | Declaração | Estado | Motivo |
|---|---:|---|---|---|
| @isaacs/nonrecursive-glob-match | 1.1.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| glob | 14.0.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 11.0.8 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| path-scurry | 3.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| caniuse-lite | 1.0.30001810 | CC-BY-4.0 | NOT_VERIFIED | identificador não reconhecido |
| chownr | 3.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| expand-template | 2.0.3 | (MIT OR WTFPL) | NOT_VERIFIED | formato não reconhecido |
| glob | 13.0.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| lru-cache | 11.5.2 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minimatch | 10.2.6 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| minipass | 7.1.3 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| node-forge | 1.4.2 | (BSD-3-Clause OR GPL-2.0) | NOT_VERIFIED | formato não reconhecido |
| opener | 1.5.2 | (WTFPL OR MIT) | NOT_VERIFIED | formato não reconhecido |
| path-scurry | 2.0.2 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| rc | 1.2.8 | (BSD-2-Clause OR MIT OR Apache-2.0) | NOT_VERIFIED | formato não reconhecido |
| sax | 1.6.1 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| sentry | 0.49.0 | FSL-1.1-Apache-2.0 | NOT_VERIFIED | identificador não reconhecido |
| tar | 7.5.24 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |
| tslib | 2.8.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| tslib | 1.14.1 | 0BSD | NOT_VERIFIED | identificador não reconhecido |
| type-fest | 0.21.3 | (MIT OR CC0-1.0) | NOT_VERIFIED | formato não reconhecido |
| union | 0.5.0 | — | NOT_VERIFIED | ausente no lockfile |
| yallist | 5.0.0 | BlueOak-1.0.0 | NOT_VERIFIED | identificador não reconhecido |

### `apps/api/uv.lock`

Todos os 47 blocos `[[package]]` deste lockfile permanecem `NOT_VERIFIED` porque não possuem campo `license`: `annotated-types@0.8.0`, `anyio@4.16.0`, `boto3@1.43.87`, `botocore@1.43.127`, `certifi@2026.11.20`, `cffi@2.1.1`, `click@8.5.1`, `colorama@0.4.6`, `coverage@7.18.0`, `cryptography@51.0.1`, `dz23-juridico-ai-api@0.1.0`, `fastapi@0.115.6`, `h11@0.16.0`, `httpcore@1.0.9`, `httptools@0.9.0`, `httpx@0.28.1`, `idna@3.22`, `iniconfig@2.3.1`, `jmespath@1.1.0`, `packaging@26.4`, `pillow@11.1.0`, `pluggy@1.7.0`, `psycopg@3.2.3`, `psycopg-binary@3.2.3`, `pycparser@3.12`, `pydantic@2.10.5`, `pydantic-core@2.27.2`, `pydantic-settings@2.7.1`, `pyjwt@2.10.1`, `pypdf@7.4.1`, `pypdfium2@5.15.2`, `pytest@8.3.4`, `pytest-cov@6.0.0`, `python-dateutil@2.9.0.post0`, `python-dotenv@1.2.4`, `pyyaml@6.0.5`, `ruff@0.9.2`, `s3transfer@0.19.4`, `six@1.17.0`, `starlette@0.41.3`, `typing-extensions@4.16.0`, `tzdata@2026.6`, `urllib3@2.8.1`, `uvicorn@0.34.0`, `uvloop@0.24.0`, `watchfiles@1.3.0`, `websockets@17.4`.

### `programa/package-lock.json`

Não há componentes `NOT_VERIFIED` neste lockfile segundo a política aplicada.

## Limitações e decisão

O relatório não comprova a licença jurídica efetiva dos pacotes; ele classifica apenas a declaração presente no lockfile segundo a política existente. A lista de 128 itens requer revisão manual ou uma fonte de licença verificável antes de qualquer aprovação. Nenhum lockfile foi alterado. O workflow, `CHECKPOINT.md` e `MATRIZ_ACEITE.csv` não foram alterados, portanto a NF-13 continua fechada.

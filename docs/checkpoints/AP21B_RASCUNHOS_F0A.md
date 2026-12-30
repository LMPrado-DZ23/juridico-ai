# AP-21b — Rascunhos F0-A-01, F0-A-03, F0-A-05 e F0-A-06

**Estado:** `STATIC/NOT_VERIFIED` — rascunhos controlados; não-PASS, sem
alterar matriz ou fechar portão.

## Escopo e separação

Esta subfatia acrescenta quatro documentos preliminares:

- `docs/f0/F0A01_REVISAO_LICENCAS.md`;
- `docs/f0/F0A03_CUSTO_QUALIDADE.md`;
- `docs/f0/F0A05_ROPA_FLUXO_DADOS.md`;
- `docs/f0/F0A06_MODELO_DE_AMEACAS.md`.

O parecer do Carver e o PR #28 cobrem somente a AP-21a (`F0A02` e `F0A04`);
eles não cobrem os quatro documentos desta subfatia. A AP-21a permanece
registrada em `AP21A_PREPARACAO.md` sem ser reescrita por este arquivo.

## Verificações executadas

| Verificação | Resultado | Escopo |
|---|---|---|
| `npm.cmd run check:plano` | 8/8 PASS, exit 0 | plano e testes do verificador no estado final desta subfatia |
| `Get-ChildItem docs/f0 -Filter '*.md'` + verificação PowerShell de links relativos | PASS, 7 arquivos F0 | destinos relativos existentes; não valida conteúdo jurídico |
| `git diff --cached --check` | PASS, sem saída, exit 0 | cinco arquivos staged nesta subfatia, após as correções desta rodada |
| Qwen adversarial `qwen-review.mjs --base origin/fatia/ap-21-fontes --adversarial --project dz23-ap21b-final3` | aprovado no estado anterior; não é prova do estado atual | somente leitura; nota externa identificada como `2026-12-30-002213-546-59bf3d-dz23-ap21b-final3-qwen-adversarial.md`; nova rodada obrigatória após este ajuste |
| Antigravity, tentativa 1 | sem veredito explícito | revisão interrompida por indisponibilidade de leitura complementar; não conta como aprovação |
| Antigravity, tentativa 2 | `VEREDITO: REPROVADO` por conteúdo indisponível | tentativa somente leitura; não conta como aprovação; revisor substituto também encontrou achados altos antes das últimas correções |
| Qwen adversarial final | `BLOCKED_BY_EXTERNAL_DEPENDENCY` | CLI informou créditos semanais esgotados; não houve veredito e nenhuma aprovação foi registrada |
| Claude substituto independente final | `VEREDITO: APROVADO` | sessão independente `1602`, somente leitura sobre os cinco arquivos atuais; sem achados críticos/altos; apontou apenas médios/baixos e confirmou o caráter `STATIC/NOT_VERIFIED` |

### Evidência do estado corrigido antes da nova revisão final

Os cinco arquivos foram adicionados ao índice antes da verificação, para que o
diff realmente os inclua. SHA-256 dos quatro documentos de conteúdo, calculado
com `Get-FileHash -Algorithm SHA256` no estado corrigido:

```text
F0A01_REVISAO_LICENCAS.md  5763D9D92CD220282953D27EE99AECB8E6B2D6208571CB3C6D886D5BD25F13E6
F0A03_CUSTO_QUALIDADE.md   3AA5B3EA124DA343D6C2993C6486F6CB48C697BC1E09976D717A0C4CB64E3AAA
F0A05_ROPA_FLUXO_DADOS.md  0CA4260BFB8612228849F78C645F0B5DCC70756C5BC7A31363938A23CF5C6CA8
F0A06_MODELO_DE_AMEACAS.md 9C30D4D59BFC81F55EABB78A12E168259592931C13F6F09FABA03CFD6BE9FB1F
```

O `git diff --cached --check` foi executado depois do stage e não teve saída;
isso verifica whitespace, não validade jurídica. O comando de links relativos
foi a verificação PowerShell registrada na tabela acima; ela confirma destinos
existentes, não validade jurídica.

Após o último ajuste, `npm.cmd run check:plano` foi executado novamente:
8/8 testes, exit 0. O Qwen permaneceu bloqueado por créditos; a revisão
substituta final da sessão `1602` leu os cinco arquivos atuais e aprovou os
rascunhos sem crítico/alto. O parecer não fecha portão nem transforma os
documentos em `PASS`.

## Registro de achados e correções

| Revisor/ID | Achado | Correção nesta subfatia | Evidência de reteste |
|---|---|---|---|
| Antigravity A-01/A-02 | afirmação factual sem lastro; ROPA não distinguia produção/teste nem superfícies | F0A05 passou a dizer fluxo-alvo, incluiu categorias, papéis, `%TEMP%`, logs, índices, backups, ACL e criptografia pendentes | Qwen aprovou estado intermediário; nova revisão final pendente |
| Antigravity A-03 | licenças sem SHA completo e omissão de Mike/runtime/modelos | F0A01 incluiu SHAs registrados, Mike com risco presente, runtime/OCR/banco/empacotador/modelos pendentes e licença de saída não escolhida | inspeção estática e Qwen posterior |
| Antigravity A-04 | protocolo de custo ordenava medição depois da escolha e não congelava limiares | F0A03 exige baseline antes da LOC-0, repetição após fixação e limiares congelados no ADR | inspeção estática e `check:plano` |
| Antigravity A-05/A-06 | threat model e rastreabilidade incompletos | F0A06 padronizado, com T-11–T-24; T-15 cobre navegador/processo local, T-16 PDF/OCR, T-17 dumps, T-18–T-20 sessão/modelo/backup e T-21–T-24 interface/chaves/furto/privilégio | inspeção estática; Claude final aprovado sem crítico/alto |
| Claude M-01/M-02 | hashes e correções sem âncora final clara | checkpoint informa o comando, hashes do estado corrigido, stage, resultado do diff e sessão final; a revisão final foi executada após os últimos ajustes dos documentos | `git diff --cached --check` PASS; Claude sessão `1602` aprovou sem crítico/alto |
| Claude M-03/M-06 | furto de equipamento e elevação local não modelados | F0A06 acrescentou T-23/T-24, com controles de BitLocker/DPAPI, ACL, diretório protegido e DLL search path | inspeção estática; nova revisão final |
| Claude M-04/M-05 | papel da DZ23 e egress do Windows incompletos | F0A05 separou a tendência de controlador da DZ23 e incluiu OneDrive/Windows Backup/antivírus como tratamento e risco | inspeção estática; Claude sessão `1602` aprovou sem crítico/alto |
| Claude finais | saídas WER/Defender/Recall, exportação sem critério de cifra, cenário de IA, fontes embutidas e metadados de exportação ainda precisam de decisão da LOC-0 | permanecem como pendências explícitas de implementação/homologação; não são declaradas como resolvidas por esta documentação | revisão final aprovada sem crítico/alto; pendências permanecem abertas |
| Antigravity A-07/A-08 | AP-21a misturada com AP-21b e checkpoint inconsistente | AP-21b ganhou checkpoint próprio; AP-21a não é reescrita por esta fatia | `git diff --check`; integração ainda pendente |

## Limites

Não foram feitas consultas externas, medição da LOC-0, prova em Windows limpo,
RIPD/ROPA assinado, pentest, validação jurídica ou verificação de licença no
commit efetivo. O SHA desta entrega será registrado no CHECKPOINT após o
commit; antes disso, não há SHA de entrega a citar.

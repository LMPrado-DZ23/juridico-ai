# AP-31 — Leitura de página e OCR local

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-APP-2.

## Correção

`process_page_job()` agora trata imagens suportadas (`PNG`, `JPG`, `JPEG`,
`TIF` e `TIFF`) como páginas sem camada de texto e encaminha a decisão para o
OCR. Antes, `_read_text_layer()` rejeitava a imagem imediatamente e a tarefa
ficava em `failed`, embora o fluxo de OCR já tivesse suporte ao arquivo.

Documentos não suportados continuam sendo rejeitados explicitamente; a
correção não transforma qualquer extensão em entrada OCR.

## Evidências locais

| Verificação | Resultado |
|---|---|
| Ruff focal | PASS, exit 0 |
| testes focais de OCR, processamento e renderização | 6 passed, exit 0 |
| suíte API não integrada | 44 passed, 1 warning, exit 0 |
| `git diff --check` | PASS, exit 0 |

## Limitações

- Não houve PostgreSQL real nesta fatia; a publicação tenant-scoped e a
  transação do worker continuam `NOT_TESTED` aqui.
- Não houve execução do binário Tesseract no Windows limpo. O teste cobre a
  decisão de fluxo e a regressão da imagem, não a qualidade do OCR real.
- O limiar de confiança e a exigência de conferência humana continuam os
  definidos na configuração existente; nenhum texto OCR é tratado como
  confirmado automaticamente.

## Revisão independente

- Qwen adversarial (`qwen3.7-max`), executado sobre a correção AP-31 e seus
  testes: **APROVADO**, sem achados e sem bloqueio.
- Evidência: nota do vault
  `C:\Users\lmpra\DZ23-Memoria\60-auditorias\2026-12-30-014120-510-9dc037-dz23-ap31-final-qwen-adversarial.md`.
- Antigravity e Claude não produziram parecer válido neste checkpoint; a fatia
  permanece sem homologação independente completa.

## Indicador

O indicador oficial permanece **0/209 MUST = 0,00%**; esta fatia ainda não
passa um requisito da matriz para `PASS`.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
homologação do worker com PostgreSQL, Tesseract e Windows limpo.

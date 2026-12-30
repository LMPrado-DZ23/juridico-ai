# AP-34 — Fronteira de dados não confiáveis

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-APP-2.

## Entrega

- Separação explícita entre instrução de sistema e trechos dos autos.
- Conteúdo externo é encapsulado com identificador de documento e página,
  tratado como dado não confiável e não pode fechar o marcador do envelope.
- Limite de bytes e origem obrigatória evitam contexto ilimitado ou sem fonte.
- A instrução de sistema também possui limite explícito; o envelope escapado é
  exclusivo para o modelo e a interface mantém o texto original para revisão.
- A função não concede ferramentas nem permissões; o gateway e os controles de
  sigilo continuam obrigatórios. A integração com um modelo fecha somente na
  AP-55.

## Evidências locais

Ainda pendentes neste checkpoint: ruff, testes, CI e revisão independente.

## Revisão independente

- Qwen adversarial (`qwen3.7-max`), após as correções de marcadores, controles
  e limite da instrução: **APROVADO**, sem achados e sem bloqueio.
- Evidência: `C:\Users\lmpra\DZ23-Memoria\60-auditorias\2026-12-30-021033-992-e6bedf-dz23-ap34-final-3-qwen-adversarial.md`.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. A parte de leitura da AP-34 foi
implementada localmente, mas ainda não está homologada no G-APP-2.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
garantir que todo chamador futuro do gateway use esta fronteira, sem caminho
alternativo que envie autos como instruções.

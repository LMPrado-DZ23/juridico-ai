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

- `pytest -q apps/api/tests/test_prompt_boundary.py`: 6 passed, exit code 0.
- `ruff check apps/api/src apps/api/tests`: PASS, exit code 0.
- `ruff format --check` nos arquivos Python tocados: PASS, exit code 0.
- `git diff --check`: PASS, exit code 0.
- CI do PR #41 no SHA `e96dab35dab115ff9c208b1d201628b99f39d09f`: gates de API e
  Plano/GOAL verdes.
- Revisão independente focal: aprovada isoladamente, sem crítico/alto novo.

Limitações que permanecem: não existe chamador de produção ou gateway de IA
nesta árvore; a integração obrigatória e o teste de caminho único continuam na
AP-55. Portanto, esta fatia não está homologada no G-APP-2.

## Revisão independente

- Revisor independente somente leitura: **APROVADO ISOLADAMENTE**, sem
  crítico/alto novo.
- Achado residual médio: integração de produção ausente, mas documentada em
  `docs/f0/AP34_CALLER_AUDIT.md`.
- Não há evidência disponível nesta sessão para atribuir parecer a Qwen,
  Antigravity ou Claude; eles não são declarados como revisores desta entrega.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. A parte de leitura da AP-34 foi
implementada localmente, mas ainda não está homologada no G-APP-2.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
garantir que todo chamador futuro do gateway use esta fronteira, sem caminho
alternativo que envie autos como instruções.

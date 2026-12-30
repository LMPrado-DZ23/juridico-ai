# AP-33 — Inventário e completude (primeira fatia)

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED`; não fecha G-APP-2.

## Entrega

- O endpoint de inventário agora expõe um gate determinístico de liberação.
- Arquivo aceito mas não enumerado, página pendente/processando, falha/ilegível
  sem aceite e autos sem página pronta aparecem como bloqueios explícitos.
- A liberação só é `true` quando todos os arquivos e páginas conhecidos estão
  contabilizados e existe ao menos uma página pronta.
- Nenhum aceite humano, classificação de peça ou documento citado ausente foi
  inventado nesta fatia; esses fluxos continuam pendentes da próxima fatia.

## Evidências locais

Ainda pendentes: ruff, suíte de testes, CI, PostgreSQL real e revisão
independente.

## Indicador

Indicador oficial: **0/209 MUST = 0,00%**. Esta fatia melhora o contrato de
completude, mas não promove RQ-21 para `PASS` sem os testes do portão G-APP-2.

Estimativa do próximo checkpoint: **1–2 dias úteis [H]**. Risco principal:
aceite com MFA, estados de sigilo e integração com a classificação ainda não
existem no contrato atual.

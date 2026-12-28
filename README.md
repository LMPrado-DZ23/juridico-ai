# juridico-ai

**Escopo planejado** (ainda não implementado): copiloto jurídico multi-agente auditável da DZ23 para contencioso de massa, com ingestão de autos grandes, matriz alegação × prova, base legal verificada com vigência temporal, debate entre provedores de IA distintos e minutas DOCX com trilha de decisão humana. Multiempresa com RLS, LGPD e revisão humana obrigatória. Não protocola, não assina e não decide estratégia.

## Documentos

| Documento | Para quê |
|---|---|
| [`GOAL.md`](GOAL.md) | **Como executar**: documento único com papéis, ciclo, revisões, Git, checkpoints, fases e decisões |
| [`docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md`](docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md) | **O que construir**: plano mestre único, conferido por `npm run check:plano` |
| [`docs/checkpoints/CHECKPOINT.md`](docs/checkpoints/CHECKPOINT.md) | Estado atual |

## Estado

Fase **F0-A** (descoberta local). Nenhum código de produto ainda; começa na F1.

## Comandos

```powershell
npm test
```

Simulação do revisor externo (sai com código 4), no PowerShell:

```powershell
$env:REVISOR_EXTRA_DRY_RUN='1'; node scripts/revisao/revisor-extra.mjs --lote teste; Remove-Item Env:REVISOR_EXTRA_DRY_RUN
```

Para iniciar a execução, siga [`GOAL.md` §4 e §5](GOAL.md).

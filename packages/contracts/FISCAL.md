# Catálogo fiscal

O motor prioritário é [open_notas_br](https://github.com/LMPrado-DZ23/open_notas_br),
projeto de motor local. [OpenNota](https://opennota.com.br/planos) é uma API
comercial independente. Fiscal Contora é outra alternativa comercial.
Os identificadores são `open_notas_br`, `opennota` e `fiscal_contora`.
O identificador antigo `open_notas` é ambíguo e é recusado. Uma configuração
existente deve ser migrada após identificar o fornecedor efetivamente contratado.

O contrato exige `tenantId` e seleção explícita. O identificador autorizado
deve vir da identidade validada pelo servidor. A ausência de política desabilita
o recurso. Prioridade é orientação de arquitetura e não seleção automática.
Não há failover automático, inclusive em timeout ou resultado fiscal incerto.
Alterar provedor exige autorização, registro da decisão e reconciliação de
operações pendentes no provedor original.

O catálogo mantém `operacional=false` para todos. Não há rotas públicas fiscais,
fluxo de emissão homologado nem integração executada com o motor local.
Os adaptadores internos têm alcance limitado, descrito na documentação do backend.
O README do motor local descreve infraestrutura e contratos próprios. Antes de
integrá-lo, verificar versão implantada, OpenAPI, autenticação, isolamento,
certificados, persistência e processamento de eventos em ambiente controlado.

## Fiscal Contora

Referências do fornecedor [documentação](https://fiscal.contora.com.br/documentacao),
[OpenAPI](https://fiscal.contora.com.br/openapi/v1.json) e
[idempotência](https://fiscal.contora.com.br/documentacao/resiliencia).
Na consulta de 26/12/2026, o plano gratuito informava 500 eventos mensais em
produção e 100 em homologação, em cotas separadas. Rejeição oficial de emissão
conta como evento; leituras e falhas técnicas locais não contam, segundo o
fornecedor. As condições podem mudar. Consulte os
[limites vigentes](https://fiscal.contora.com.br/documentacao/limites).
O adaptador interno de rascunho e consulta está documentado em
`apps/api/FISCAL_CONTORA.md`.

## Verificação local

```powershell
node --experimental-strip-types --test packages/contracts/tests/fiscal.test.mjs
```

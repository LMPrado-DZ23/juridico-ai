# Catálogo fiscal

O contrato compartilhado identifica Open Notas e Fiscal Contora. A ausência
de seleção mantém o provedor desabilitado. A seleção indica apenas um item
catalogado. Ambos têm `operacional=false` e não possuem adaptador de emissão
neste checkout. Não há rotas fiscais, envio de documentos, credenciais ou
chamadas externas nesta fatia.

## Fiscal Contora

As referências consultadas foram a [documentação](https://fiscal.contora.com.br/documentacao),
a [OpenAPI v1](https://fiscal.contora.com.br/openapi/v1.json), os
[limites](https://fiscal.contora.com.br/documentacao/limites) e as regras de
[idempotência](https://fiscal.contora.com.br/documentacao/resiliencia).
O provedor documenta autenticação Bearer e processamento assíncrono. Para
NFS-e, há operações separadas de pré-validação, rascunho, despacho, consulta e
artefatos. A integração futura exige contrato autorizado por empresa,
credenciais no servidor, seleção segura do emitente, persistência de
idempotência e reconciliação de resultados incertos. A chave de idempotência
documentada tem janela de 24 horas. Uma nova tentativa deve reutilizar a chave
e o mesmo corpo. Nenhuma dessas operações está habilitada aqui.

Na consulta de 26/12/2026, o plano gratuito informava 500 eventos mensais em
produção e 100 em homologação, em cotas separadas. O provedor informa que uma
rejeição oficial de emissão conta como evento. Leituras e falhas técnicas
locais não contam. São informações do fornecedor sujeitas a alteração. O
catálogo não calcula faturamento, não promete uso gratuito ilimitado e não
substitui a consulta às condições vigentes da conta.

Antes de uma integração operacional, validar cobertura municipal, dados do
emitente, autorização por empresa, limites da conta e homologação com o
provedor. Certificados, tokens e dados fiscais reais permanecem fora do
repositório. Nenhuma emissão foi realizada nesta fatia.

## Verificação local

```powershell
node --experimental-strip-types --test packages/contracts/tests/fiscal.test.mjs
```

O backend possui um adaptador interno opcional de rascunho e consulta NFS-e.
Consulte `apps/api/FISCAL_CONTORA.md`. O catálogo continua com
`operacional=false` porque não há fluxo fiscal público ou emissão habilitada.

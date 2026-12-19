# ADR-011 — F2-01 inventário tenant-scoped de autos

**Status:** aceito para a fatia F2-01  
**Data:** 19/12/2026  

## Contexto

O frontend já possuía estados fail-closed para inventário, mas não havia contrato
FastAPI implementado. A regra do Plano Mestre exige inventário separado por
arquivo e página, com estados explícitos e dois contadores de completude que não
podem transformar `0/0` em evidência de autos completos.

## Decisão

F2-01 cria `f201_documents` e `f201_document_pages`, ambas com `tenant_id`, RLS
forçada e FK composta para impedir vínculo cruzado entre empresas. A API expõe
somente leitura em `GET /api/v1/casos/{case_id}/inventario`, derivando a empresa
do contexto autenticado. O endpoint retorna estados por arquivo, contagem de
estados por página e os contadores separados de arquivos e páginas contabilizados.

Um arquivo `enumerado` só é contabilizado quando possui páginas e todas estão em
`pronta`, `falhou` ou `ilegivel`. Arquivos `falhou` ou `ilegivel` são contabilizados
como unidade aceita, mas não tornam páginas inexistentes contabilizadas. Upload,
URLs assinadas, hash do objeto e processamento permanecem em fatias posteriores;
esta fatia não simula essas operações.

## Consequências

- A tela pode consultar dados reais quando a migration e o contrato estiverem
  instalados, sem escolher tenant ou inventar contagens.
- A API não revela um caso ou inventário de outro tenant: a consulta retorna 404.
- O endpoint ainda não inicia upload nem enumera arquivos; isso é deliberadamente
  bloqueado até a implementação do armazenamento e do worker de ingestão.

## Evidência

- `apps/api/tests/integration/test_f2_01_inventory_api.py`: dois testes PostgreSQL
  reais, incluindo isolamento entre Tenant A e Tenant B.
- Ruff, compileall e suíte de integração executados localmente.

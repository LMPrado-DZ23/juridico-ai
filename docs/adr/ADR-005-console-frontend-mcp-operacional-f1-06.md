# ADR-005 — Console frontend para MCP operacional

- Status: aceito para a fatia F1-06, parcial
- Data: 18/12/2026
- Escopo: `apps/web` e Central MCP

## Contexto

O backend F1-05 expõe duas operações reais e tenant-scoped:
`consultar_processo` e `atualizar_processo`. A Central MCP somente consultava o
overview e não possuía uma fronteira frontend verificável para executar essas
operações.

## Decisão

O frontend usa um serviço dedicado, `executeMcpOperation`, sobre `apiRequest`.
O serviço:

- obtém a sessão pelo cliente HTTP comum;
- não aceita tenant, papel ou escopo no formulário;
- transforma o modelo de formulário em `case_id`/`patch` compatíveis com FastAPI;
- gera uma chave UUID de idempotência por tentativa;
- conserva a mesma chave em retry;
- valida a resposta com hashes SHA-256, operação, status e resultado;
- deixa a API como autoridade para autorização e efeitos.

A tela só habilita a ação quando o overview retorna descriptor compatível com o
nome, tipo, escopo, tenant-scoping, idempotência e fronteira humana, e quando o
servidor está configurado e testado. Escrita exige confirmação explícita, mas
isso não substitui autorização server-side nem constitui aprovação humana.

URLs remotas MCP exigem HTTPS. `http://localhost` e `127.0.0.1` são permitidos
somente para desenvolvimento local.

## Consequências

O fluxo comum de retry pode recuperar uma operação que tenha produzido efeito
antes da resposta, desde que o backend persista e devolva a mesma chave. Se o
usuário editar ferramenta, processo, patch ou confirmação, o snapshot anterior
é descartado para impedir reenvio visualmente ambíguo.

Ainda não há E2E autenticado no navegador contra FastAPI/PostgreSQL real,
matriz completa de estados de erro no DOM ou fluxo de aprovação humana/MFA.
Esses itens permanecem pendentes e impedem declarar a fatia como homologada.

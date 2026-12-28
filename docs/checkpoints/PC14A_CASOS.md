# PC-14a — Lista e novo caso

## Estado

Implementação local parcial. Testes escritos, sem execução concluída neste ambiente.

## Contratos e limites

- A lista usa `GET /api/v1/casos` e o cadastro usa `POST /api/v1/casos`, por meio do serviço existente. A identidade e as permissões do servidor continuam responsáveis pelo acesso à empresa.
- O cadastro envia os campos disponíveis no contrato `CaseCreate`. A consulta de clientes do CRM está desabilitada, e as consultas de classes e assuntos também aguardam contrato verificado. O novo formulário não oferece seleção dessas entidades nem inventa identificadores.
- O contrato de criação não fornece chave de idempotência. Uma falha sem confirmação bloqueia novo envio no formulário e orienta a conferir a lista. A confirmação de descarte encerra o rascunho local.
- A referência local protegida `GOAL_PROGRAMA_PC.md` não foi localizada nos diretórios consultados. A correspondência integral com PC14 e §6 permanece pendente de leitura dessa referência.

## Verificações

- `git diff --check` passou para os arquivos rastreados. Os arquivos novos ainda exigem validação de formatação.
- `npm --workspace apps/web run test -- tests/pc14a-new-case.test.tsx` falhou com código 1 porque `vitest` não está disponível.
- `npm --workspace apps/web run typecheck` falhou com código 1 porque `tsc` não está disponível.
- Testes de acesso em `tests/pc14a-case-access.test.tsx` e de formulário em `tests/pc14a-new-case.test.tsx` aguardam execução. Navegador e integração com servidor permanecem sem verificação.

## Retomada

Localizar a referência protegida, conferir os critérios de PC14 e §6 e executar os testes focais e o typecheck em ambiente com dependências disponíveis. Homologar permissões e cadastro com servidor autorizado antes de declarar a fatia concluída.

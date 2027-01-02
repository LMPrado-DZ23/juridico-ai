# Auditoria de chamador da fronteira AP-34

## Resultado

Na árvore atual de `apps/api`, `build_grounded_input` não possui chamador de
produção. O símbolo é importado somente por `apps/api/tests/test_prompt_boundary.py`.
Não existe, nesta fatia, rota, serviço ou adaptador que monte mensagens para um
provedor de IA a partir de autos.

## Verificação

A busca foi feita em `apps/api/src` e `apps/api/tests` por `build_grounded_input`,
`prompt_boundary`, clientes de provedor, `completion`, `chat`, `messages`,
`system_instruction` e `excerpts`. O único caminho executável da função é o
teste focal; por isso não foi criado um chamador de produção, endpoint ou mock
de integração.

## Decisão de escopo

O ponto de integração real fica pendente do fluxo de IA da AP-55. Quando esse
fluxo existir, ele deverá passar pelo gateway autorizado e usar esta fronteira
antes de enviar qualquer trecho de autos ao modelo. Esta auditoria não altera
esse contrato futuro.

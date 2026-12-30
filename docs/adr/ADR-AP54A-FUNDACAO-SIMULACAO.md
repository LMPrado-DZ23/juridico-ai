# ADR AP-54a — Fundação isolada da simulação

**Status:** proposta para revisão independente
**Escopo:** AP-54a
**Contrato:** `apps/api/src/dz23_api/simulation_contract.py`, versão `v1`

## Decisão

A primeira fundação da simulação usa uma máquina de estados determinística em
Python e o schema PostgreSQL `simulacao`. A migração 015 cria somente `sessoes`,
`eventos` e `achados`; não há FK para tabelas do domínio real, rota, executor de
IA ou dados de autos.

Toda transição exige `command_id` e comandos repetidos são idempotentes. Teto de
rodadas/tokens pausa a sessão sem consumir o excedente. A retomada após teto exige
aumento de orçamento por pessoa identificada. A conclusão exige intervenção
humana identificada. A guarda de aplicação e a função SQL recusam qualquer alvo
fora das três tabelas do schema `simulacao`.

## Decisão ainda necessária antes de ligar a persistência

As migrações atuais recebem a role da aplicação por fora e não criam roles. A
migração 015, portanto, **não cria** `dz23_simulacao_app`: concede acesso somente
se essa role dedicada já existir; caso contrário, o schema permanece sem acesso,
fail-closed.

Antes de qualquer rota ou executor, o ambiente deve decidir e provar:

1. qual principal não proprietário será `dz23_simulacao_app`;
2. que ele é `NOSUPERUSER`, `NOBYPASSRLS`, sem herança de uma role com DML em
   `public`;
3. que a conexão de simulação usa essa role, e não `dz23_f102_app`;
4. que o principal não recebe `INSERT`, `UPDATE` ou `DELETE` em tabelas reais;
5. que a prova PostgreSQL de `INSERT`, `UPDATE` e `DELETE` em `public.f102_cases`
   falha com `InsufficientPrivilege`.

Enquanto esses cinco pontos não tiverem evidência em PostgreSQL real, esta fatia
fica em `IMPLEMENTED / LOCAL_VERIFIED`, e o G-APP-2 permanece aberto. A função
`assert_write_target` e a guarda Python não substituem a segregação de credencial.

## Não decidido nesta fatia

- rito jurídico `jec-consumo-piloto` e sua conferência G8;
- participantes, prompts, gateway, provedores, custo real ou dados de autos;
- rota de produção, executor, ata, exportação ou encaminhamento de achados;
- aprovação de advogado, revisão Claude/Qwen/Antigravity e homologação.

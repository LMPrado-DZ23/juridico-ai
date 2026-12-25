# Auditoria visual — telas autenticadas do piloto

Data da execução: 2026-12-19  
Fluxo alvo: `/processos` → ficha do caso → Inventário / Debate  
Captura: navegador Chrome local via auditoria Product Design

## Resultado geral

`PARCIAL — bloqueado para a ficha autenticada`

A captura atual confirmou que o shell não permite acessar `/processos` sem uma sessão autorizada.
Isso é um comportamento correto de segurança, mas impede avaliar visualmente a ficha, o inventário e
a sala de debate com dados autenticados neste ambiente. Não há homologação visual dessas telas neste
registro.

## Passos capturados

1. `/processos` sem sessão — `bloqueado corretamente`.
   - A tela mostra “Sessão necessária”, explica o motivo e oferece “Ir para o login”.
   - Não há lista de casos, dados de tenant ou conteúdo jurídico vazado.
   - O bloqueio foi observado em screenshot atual do navegador e não reutiliza captura antiga.

2. Ficha do caso — `não acessível nesta execução`.
   - Exige sessão autenticada e um caso autorizado.
   - A estrutura foi verificada por testes e inspeção de código, mas isso não substitui screenshot.

3. Inventário de autos — `não acessível nesta execução`.
   - Exige ficha autenticada e contrato de inventário respondendo.
   - Estados de loading, vazio, erro, 403, offline e completude indeterminada permanecem cobertos
     estruturalmente pelo componente e seus testes.

4. Sala de debate — `não acessível nesta execução`.
   - A implementação atual exibe somente preparação planejada e bloqueada até o contrato FastAPI
     tenant-scoped ser homologado.
   - Nenhuma chamada, seleção de modelo, rodada, custo ou resultado é apresentado como real.

## Correções aplicadas nesta fatia

- A sala deixou de carregar endpoints de debate inexistentes e deixou de mostrar controles sem
  backend verificado.
- Os quatro papéis — Defesa, Crítico, Avaliador e Auditor — continuam explicados como estrutura
  planejada.
- A matriz de estados marca como `not_proven` os estados que não podem existir antes da primeira
  chamada real do motor, em vez de atribuir evidência a um formulário fictício.

## Limites

- Screenshot não prova WCAG 2.2 AA, isolamento de tenant, autorização server-side ou performance.
- A captura autenticada depende do job E2E com seed FastAPI/PostgreSQL; a captura local desta
  execução não possui credencial autorizada.

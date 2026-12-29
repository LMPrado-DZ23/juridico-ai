# AP-30a — Atomicidade e reconciliação das tarefas de páginas

Estado: LOCAL_VERIFIED no escopo descrito; CI e revisão Qwen da correção final pendentes. Não fecha AP-30 nem portão.

## Comportamento entregue

- Inventário, páginas, tarefas de leitura e conclusão publicados na mesma unidade transacional.
- Publicação de texto/OCR e conclusão da tarefa protegidas por savepoint, identidade da tarefa, token da tentativa e lease medido pelo relógio atual do banco.
- Repetir o enfileiramento preserva estado, tentativas e diagnóstico existentes.
- Reconciliação limitada de páginas pendentes exige identidade e associação autorizada com permissão de escrita.
- Claim e processamento bloqueiam tarefa e página, revalidam o estado pendente e preservam páginas alteradas depois do claim.

## Evidência local

Antes da correção transacional, 13 regressões falharam; depois passaram. A correção de concorrência da página reproduziu quatro falhas representativas antes da alteração. O arquivo completo de integração passou com 76 testes após a correção (52 anteriores e 24 novos), em PostgreSQL real isolado. O revisor independente Boole reexecutou 64 cenários AP30, sem crítico ou alto, e encontrou somente formatação de uma assinatura de teste; a formatação foi corrigida com Ruff 0.9.2.

A regressão integral anterior à última correção de concorrência passou em 106 testes de integração. Esse número não é apresentado como repetição da árvore final: o CI deverá executar toda a suíte atualizada. Unitários são verificados separadamente. Casos OCR usam resposta sintética do adaptador; não comprovam Tesseract instalado. PDF, banco e conexões são reais.

Qwen aprovou a rodada anterior, com observações médias. A observação de alteração concorrente da página foi implementada e encaminhada a nova revisão. Duas chamadas Antigravity retornaram sem texto de parecer, apesar de código zero; não equivalem a aprovação. Aplica-se a contingência autorizada pelo dono, mediante revisão independente e Qwen aprovado no alvo final. Integração, quando autorizada pelos resultados, deverá manter "aguarda Antigravity" e "aguarda revisão do Claude".

## Trabalho obrigatório ainda aberto

AP-30b e AP-33 devem completar executor periódico, retentativas limitadas, diagnóstico durável, política de leases e limites de inventário. São obrigações mantidas, não dispensas de aceite. Esta fatia entrega as unidades transacionais e reconciliação; não afirma que falhas permanentes já possuem tratamento operacional completo. Processamento mantém locks durante a leitura/OCR; em transação externa, persistem até commit ou rollback do chamador. Desempenho sob carga, encerramento abrupto e instalação Windows ainda precisam de comprovação nos portões correspondentes.

## Progresso e previsão

Percentual oficial indisponível até AP-10. Nenhum portão fechado. Estimativa total de dias restantes não recalculável com evidência nesta fatia; a referência de dez dias de trabalho [H] vale apenas para toda a Etapa 0. Não descontar dias automaticamente nem usar os percentuais antigos da Web.

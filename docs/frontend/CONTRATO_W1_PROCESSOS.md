# Processos — contrato proposto de W-1

## Estado

Contrato de frontend em preparação. `PROCESS_CONTRACT_HOMOLOGADO` e `PROCESS_DEADLINE_CONTRACT_ENABLED` permanecem desligados. A API atual ainda não valida a empresa esperada nem autoriza esse cabeçalho no CORS. A habilitação exige a fatia de backend e testes integrados de W-2.

## Identidade e transporte

- Toda operação exige sessão válida. O servidor determina a empresa pela identidade autenticada e pela associação autorizada.
- O cliente envia `X-Expected-Company-Id` como precondição. O servidor rejeita divergência antes de consultar ou alterar dados. O cabeçalho não concede acesso.
- O cliente vincula a requisição ao usuário esperado, cancela leituras antigas e descarta respostas após troca de identidade.
- O CORS deve permitir os cabeçalhos necessários apenas nas origens autorizadas.

## Filtro de prazo

Proposta para `GET /api/v1/casos` com `prazo_confirmado_de` e `prazo_confirmado_ate`. Cada limite opcional é uma data civil `YYYY-MM-DD`, inclusive. Um filtro ativo exige ao menos um limite. Início posterior ao fim é inválido. A consulta inclui processos com pelo menos um prazo confirmado no intervalo e filtra antes da paginação. Prazos sugeridos ficam fora.

## Alterações e reconciliação

- Cada intenção de alteração recebe um UUID opaco no cabeçalho `Idempotency-Key`. O servidor reserva a chave atomicamente no escopo da empresa e do usuário e vincula a chave à operação e ao conteúdo. Reutilização com conteúdo diferente deve falhar.
- A consulta proposta `GET /api/v1/casos/operacoes/{id}` devolve `operacao_id`, `usuario_id`, `empresa_id` e `estado` com `PENDENTE`, `CONCLUIDO` ou `REJEITADO`. Operações alheias não devem ser reveladas. Um estado rejeitado terminal impede execução tardia.
- Uma resposta perdida após envio deixa o resultado incerto. O cliente não repete a mutação automaticamente. A reconciliação exige identidade autorizada e resultado verificável. A ausência de acesso não prova que a operação não ocorreu.
- O navegador conserva apenas identificadores opacos necessários à recuperação na sessão da aba. Isso não garante exclusão entre abas ou dispositivos. A garantia depende da reserva e da deduplicação no servidor.
- A descoberta de operações do contexto usa a proposta `GET /api/v1/casos/operacoes/recuperar`. A recuperação de marcadores legados usa `GET /api/v1/casos/operacoes/legado` e exige comprovação de estado terminal e cobertura completa antes de remover o marcador.
- A consulta ocorre por ação explícita. Recibos terminais permanecem disponíveis até reconhecimento local vinculado ao usuário e à empresa. Enquanto houver recibos não reconhecidos, uma nova mutação fica bloqueada. O reconhecimento local não substitui a idempotência e as regras de negócio do servidor.

## Testes necessários para habilitação

Validar preflight real, usuários e empresas A/B, troca de sessão durante obtenção de token e resposta, requisições concorrentes com a mesma chave, conteúdo divergente, timeout antes e depois do efeito, cancelamento, recuperação após recarga e ausência de acesso a operações alheias. Verificar filtro antes de paginação e exclusão de prazos sugeridos.

## Catálogos de seleção

A proposta usa `GET /api/v1/casos/catalogos/assuntos`, `GET /api/v1/casos/catalogos/classes` e `GET /api/v1/casos/catalogos/clientes`. A sessão determina a identidade e a associação autorizada à empresa. O servidor deve validar a precondição de empresa e retornar apenas opções que o usuário pode consultar e selecionar, inclusive clientes. O servidor também deve revalidar essas referências na criação ou edição do processo.

A resposta contém `usuario_id`, `empresa_id`, `completo: true` e `items` com `id` e `name`. Identificadores duplicados, identidade divergente, nomes vazios ou resposta incompleta são rejeitados. A proposta atual retorna o catálogo completo, sem paginação, com limite de 5.000 opções. Acima desse limite, o servidor deve responder com erro explícito e não truncar silenciosamente. Catálogos maiores exigem contrato paginado ou busca remota antes da habilitação.

`PROCESS_LOOKUP_CONTRACT_HOMOLOGADO` e `PROCESS_CONTRACT_HOMOLOGADO` permanecem desligadas. A proposta exige homologação de autorização, isolamento A/B, cancelamento e troca de sessão. Os testes locais usam transporte sintético e não comprovam o backend.

## Limpeza de campos na edição

No PATCH, campo ausente preserva o valor existente. Para os identificadores opcionais, texto vazio é enviado como `null`. Para `value`, `null` remove o valor e zero é convertido para zero centavos. O servidor deve distinguir ausência de `null` e validar as referências e valores.

# Integração da Sala de Debate

O componente `DebateRoomTab` recebe uma conexão opcional vinculada ao processo. Sem conexão validada, a sala permanece indisponível. O backend atual não oferece o contrato de execução do debate.

## Adaptador do servidor

Quando o contrato estiver publicado, o consumidor da ficha deve consultar o processo pela identidade autenticada e fornecer `DebateWorkspaceConnection` à aba. Use `createDebateWorkspaceConnection` para validar o estado recebido e os comandos antes de encaminhá-los ao transporte.

- Mapeie o identificador do processo, a revisão opaca do estado, a completude dos autos e as permissões efetivas do servidor para `DebateWorkspaceSnapshotSchema`.
- Forneça apenas provedores e modelos autorizados, limites de rodadas, tokens e centavos, sessão, referências, intervenções e controles retornados pelo servidor.
- Encaminhe cada comando pelo cliente comum da API, com a chave de idempotência recebida. A repetição conserva a mesma chave e conteúdo.
- Atualize o estado após a resposta. A interface aguarda a chave da operação em `acknowledgedOperationKeys` antes de permitir outro comando. Uma revisão sem essa confirmação não libera a ação.
- Vincule o transporte ao processo e ao usuário autenticados. A confirmação deve representar a operação aplicada naquele contexto. O servidor deve rejeitar reutilização da chave com outro conteúdo.
- O servidor deve validar identidade, empresa, acesso ao processo, completude, orçamento, separação dos provedores, autorização de intervenções e controles. Deve persistir a deduplicação e a trilha de auditoria.

O formato acima é o modelo interno da interface. Os caminhos HTTP e o mapeamento final dependem do contrato publicado. Os testes usam transporte e dados sintéticos. Homologar autorização entre empresas, custo real, retomada e cancelamento contra o serviço antes de habilitar a execução no piloto.

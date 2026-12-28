# Minutas — proposta de contrato W-1

A área de minutas possui listagem, paginação, criação, histórico e edição da versão atual. A integração permanece desabilitada por DRAFT_WORKSPACE_CONTRACT_VERIFIED até a confirmação das operações pelo backend. Esta proposta não comprova uma API publicada.

| Operação | Rota proposta | Permissão proposta |
| --- | --- | --- |
| Listar | GET /api/v1/minutas?cursor= | draft.view |
| Criar | POST /api/v1/minutas | draft.create |
| Histórico | GET /api/v1/minutas/{id}/versoes?cursor= | draft.view |
| Salvar versão | POST /api/v1/minutas/{id}/versoes | draft.edit |

Os schemas de entrada e saída estão em packages/contracts/src/draft-workspace.ts. As páginas devolvem company_id, items e next_cursor. O histórico inclui draft_id e current_version, que identifica a versão vigente global, e ordena versões da mais recente para a mais antiga. As respostas e referências são validadas no cliente.

O servidor deve derivar a empresa da sessão, verificar as permissões por operação e comparar X-Expected-Company-Id com a empresa autorizada. As mutações exigem Idempotency-Key, vinculada à identidade, empresa, operação e conteúdo. O salvamento exige base_version e deve rejeitar conflito de versão sem sobrescrever dados. Devem ser definidos retenção e recuperação de chaves de idempotência, inclusive após recarga. A interface mantém a mesma chave durante a tentativa pendente na sessão da tela. A reconciliação após recarga ainda depende de contrato do servidor.

A aprovação e a exportação permanecem em fluxos próprios, com validação de hash, alçada, citações e MFA no servidor. A liberação exige testes reais de integração e revisão antes de alterar a constante de habilitação.

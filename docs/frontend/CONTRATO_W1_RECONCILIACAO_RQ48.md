# Reconciliação proposta para RQ-48

A interface permanece desabilitada até a homologação do backend. As rotas abaixo são propostas para W-2 e exigem revisão de segurança.

| Método e caminho | Finalidade |
| --- | --- |
| GET `/api/v1/configuracoes/ia/chaves/operacoes/atual` | Descobrir bloqueio ativo da empresa sem revelar dados de outros administradores. |
| POST `/api/v1/configuracoes/ia/chaves/operacoes/reservar` | Reservar atomicamente um ID de operação na empresa autorizada. |
| POST `/api/v1/configuracoes/ia/chaves/operacoes` | Executar a operação vinculada à reserva e ao desafio MFA recente. |
| POST `/api/v1/configuracoes/ia/chaves/operacoes/resultado` | Consultar o estado autenticado do ID, inclusive após perda da resposta. |

O servidor deve conferir `X-Expected-Company-Id` contra a associação autenticada antes de qualquer efeito. A reserva deve impedir operações conflitantes entre abas e administradores. Repetições do mesmo ID devem ser idempotentes e conteúdo divergente deve ser rejeitado. IDs desconhecidos ou abandonados precisam de encerramento seguro que impeça execução tardia. A consulta retorna apenas metadados e o estado terminal ou pendente. Nenhuma chave ou código MFA pode ser armazenado pelo cliente.

Testar reserva concorrente, resposta perdida após persistência, reserva abandonada, repetição, mudança de empresa, MFA expirado e consulta de outro usuário antes de habilitar o fluxo.

O resumo deve identificar usuário e empresa para validação adicional no cliente. Quando outro administrador possui uma operação ativa, a consulta retorna bloqueio sem revelar a operação ou a identidade desse administrador. Uma reserva abandonada deve atingir estado terminal e impedir submissão tardia. O desafio MFA deve estar vinculado à sessão, empresa, ação e provedor e ser consumido uma única vez. O mesmo ID com conteúdo divergente deve ser rejeitado.

A reserva proposta recebe `operacao_id`, `desafio_id`, `acao` e `provedor`. O servidor deve conferir o vínculo antes de reservar e novamente antes de executar. Para cadastrar ou trocar, somente provedores atuais são aceitos. A consulta de resultado deve encerrar IDs desconhecidos de forma terminal; um erro HTTP genérico mantém o cliente bloqueado até confirmação. O cliente não recria reservas durante a recuperação.

# Contratos propostos de perfil e avisos

Estes contratos pertencem à W-1 e permanecem desabilitados até a homologação do backend em W-2. Os testes locais verificam o comportamento do cliente e os esquemas, sem comprovar integração real.

| Operação proposta | Validação necessária em W-2 |
| --- | --- |
| `PATCH /api/v1/usuarios/me` | Aceitar apenas o nome permitido pelo esquema e atualizar o perfil da identidade autenticada. |
| `GET /api/v1/notificacoes` | Paginar por cursor opaco e retornar apenas avisos do usuário e empresa ativos. |
| `PATCH /api/v1/notificacoes/{id}/lido` | Autorizar o aviso antes de marcar e tornar a operação idempotente. |
| `POST /api/v1/notificacoes/push/estado` | Validar a titularidade do dispositivo e retornar preferências e chave pública VAPID. |
| `PUT /api/v1/notificacoes/push/inscricoes` | Validar titularidade, destino e preferências antes de salvar a inscrição. |
| `DELETE /api/v1/notificacoes/push/inscricoes` | Revogar somente a inscrição autorizada, com retentativa segura. |

O servidor deve derivar usuário e empresa da sessão e da associação autorizada, validar o contexto ativo antes de qualquer alteração e rejeitar inscrições de outra identidade. As respostas incluem o escopo para permitir validação adicional no cliente. A troca de empresa deve invalidar operações pendentes e dados em cache. O servidor deve validar destinos push contra SSRF, incluindo resolução DNS no envio. Notificações não devem conter dados pessoais ou conteúdo processual.

O cabeçalho proposto `X-Expected-Company-Id` é uma precondição de concorrência. O servidor deve rejeitar ausência, formato inválido ou divergência com a empresa autorizada antes de ler ou alterar recursos. O cabeçalho não concede acesso à empresa. A política CORS da API deve permitir esse cabeçalho somente nas origens autorizadas.

Antes de habilitar as conexões, executar testes com duas empresas e usuários distintos, sessão expirada, troca de empresa durante a requisição, identificadores inválidos, falha de rede e repetição de operações. Validar também o ciclo de inscrição e revogação no navegador com o backend real.

Para push, a coordenação local por Web Locks cobre abas cooperantes da mesma origem. O servidor deve ordenar operações concorrentes entre dispositivos, tornar gravação e remoção idempotentes e oferecer reconciliação autenticada após timeout. Uma inscrição pode ter sido gravada mesmo quando a resposta se perde. A interface bloqueia novas alterações após resultado incerto na sessão da página, mas esse bloqueio local pode desaparecer ao recarregar. O backend precisa resolver a incerteza antes da habilitação.

A revisão local identificou que o bloqueio por incerteza ainda não tem recuperação autenticada na interface e que a opção de concluir a remoção local pode desaparecer ao navegar. W-2 deve fornecer reconciliação por operação e um estado autorizado de limpeza local, inclusive após remontagem. O Web Lock termina com a espera do cliente e não impede efeitos remotos tardios. Estes cenários precisam de testes reais antes de habilitar push.

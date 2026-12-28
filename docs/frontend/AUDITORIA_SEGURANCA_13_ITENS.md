# Auditoria dos 13 riscos de segurança

## Escopo

Inspeção local da referência `48a15fbbdaa1059175c1173d89e28f9edee4007f` com alterações locais em W-1. Os revisores de autenticação, dados e fluxos comerciais trabalharam em leitura. As referências abaixo indicam evidência de código e testes existentes. A leitura dos testes não comprova sua execução. Nenhum ambiente de produção foi testado.

| Item | Evidência e risco | Correção ou verificação necessária |
| --- | --- | --- |
| 1 | `apps/api/src/dz23_api/auth.py` valida JWT. `RegisterPage.tsx` usa cadastro no provedor legado. Verificação de e-mail e ingresso empresarial não comprovados ponta a ponta. | Em W-2, testar rejeição de identidade não verificada e convite expirado, reutilizado ou de outra empresa. |
| 2 | A política efetiva de hash, limitação de tentativas e checagem de credenciais comprometidas depende do provedor. MFA recente não foi comprovado no autorizador comum. | Validar configuração do provedor e testar abuso, senha comprometida e MFA ausente ou expirado no ambiente autorizado. |
| 3 | `legacy-logout.ts` encerra sessão local. A revogação global após mudança de credencial ou papel segue sem comprovação. | Em W-2, testar reutilização de tokens antigos após alteração e encerramento global. |
| 4 | `tenant_context.py` deriva a empresa de associações ativas. `test_cases_api.py` contém testes de isolamento. A administração completa de usuários e seu DTO ainda exigem verificação. | Testar rota de usuários sem sessão, papel insuficiente e empresa distinta. Validar campos explícitos da resposta. |
| 5 | Sofia permanece indisponível sem gateway homologado. A defesa contra injeção e exfiltração não está comprovada no gateway. | Em W-2, testar corpus adversarial, permissões mínimas de ferramentas e ausência de envio quando inspeção falhar. |
| 6 | A retenção e a exclusão lógica em consultas, cache, exportações e backups ainda não foram comprovadas de ponta a ponta. | Testar leitura após exclusão em cada superfície e documentar retenção e restauração autorizada. |
| 7 | `zip_safety.py` e `uploads.py` possuem controles de arquivos. Quarentena e antivírus não foram identificados na auditoria. | Testar tipos divergentes, arquivo de teste antivírus, isolamento e falha do verificador. Verificar segredos e acesso autenticado ao armazenamento. |
| 8 | Código web é público. Regras críticas e controles de acesso devem permanecer no servidor. | Testar limites e autorização server-side; avaliar proteção proporcional contra abuso antes da exposição. |
| 9 | Foram identificados caminhos de logging com contexto bruto em `services/logger` e `services/errors`. A correção local restringe mensagens, escopos e contexto e remove encaminhamento de erros brutos desses handlers. | Dois testes Node de sanitização passaram. Verificar a suíte de integração dos handlers e os logs do backend separadamente. |
| 10 | Migração legada aceita estado trial em `check_subscription_active` sem conferir a data de término no trecho examinado. Estado implantado desconhecido. | Antes de habilitar trial, validar identidade e expiração no servidor e testar reutilização e relógio controlado. |
| 11 | `stripe-webhook/index.ts` verifica assinatura no trecho examinado, mas a deduplicação e falhas de persistência exigem correção. Checkout legado usa Origin em URLs de retorno. | Manter cobrança desabilitada até validar autorização, destinos permitidos, assinatura, idempotência, eventos fora de ordem e revogação. |
| 12 | `billingService.ts` bloqueia operações. Há modelos legados de assinatura com estado efetivo não verificado. | Validar direitos de uso no servidor em cada operação e rejeitar alteração de flags locais. |
| 13 | Adaptador Gmail existe, mas envio transacional homologado e DNS do remetente não foram verificados. | Com domínio e provedor autorizados, conferir SPF, DKIM, DMARC e alinhamento de origem. Testar rejeição de remetente inválido. |

## Estado dos portões

Nenhum dos treze itens recebeu aprovação integral por esta auditoria. Os controles dependentes de backend, provedores e infraestrutura exigem testes próprios no portão aplicável. O estado de implantação das funções legadas precisa ser confirmado pelo proprietário antes de qualquer habilitação comercial. A ausência de teste em produção impede afirmar que não há vulnerabilidades.

Na correção local de logs, os handlers globais, o limite de erro de componentes e o limite de erro da rota raiz deixaram de encaminhar mensagens, pilhas e URLs brutas. A telemetria opcional recebe apenas mensagem constante e origem permitida. Os testes sintéticos cobrem o limite de componentes e o logger. A revisão encontrou também o caminho da rota raiz, corrigido posteriormente e ainda sujeito a revisão integrada.

O contrato proposto de perfil e notificações inclui a precondição `X-Expected-Company-Id`. Ela só protege contra troca concorrente de contexto quando o servidor rejeita divergências antes da operação. As integrações permanecem desabilitadas. Os riscos de persistência, revogação, pagamentos, autenticação e DNS exigem evidência específica do backend e dos provedores nos portões correspondentes.

## Evidência local adicional

- A suíte unitária da API passou em 42 testes, usando o ambiente Python existente e excluindo os testes de integração PostgreSQL. A variável de conexão do banco de teste não estava configurada.
- Passaram 42 testes Web focados em cliente HTTP, sessão, cache, RLS estrutural, limites da Sofia, envio de arquivos e logs. Também passaram 49 testes focados em chaves e limites de erro antes do último ajuste de escopo, 40 testes de chaves após o ajuste e 55 testes de perfil e avisos.
- Os testes Node de contratos e logs passaram em 12 casos. A guarda da matriz passou em 19 testes Python.
- Os testes locais não comprovam rotação de sessões no provedor, isolamento real do banco, entrega push, webhook de estorno, políticas de senha nem registros DNS. Esses itens continuam sem homologação integral.
- A consulta atual de vulnerabilidades via `npm audit` não terminou no prazo operacional e foi interrompida. O resultado histórico de instalação não substitui uma auditoria atual do lockfile.

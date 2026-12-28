# Procedimento de recuperação de MFA

Este procedimento exige operador de suporte autorizado e acesso administrativo
ao projeto Supabase correto. A solicitação e o código consumido são sinais
para atendimento. Eles não autenticam o titular nem elevam a sessão.

## Verificação e execução

1. Localize a solicitação pelo identificador e confirme a identidade pelo
   procedimento independente aprovado pelo proprietário. Verifique a conta e
   o projeto. Se a identidade não for comprovada, registre a rejeição com a
   referência da evidência do atendimento. Não solicite senhas, códigos TOTP,
   códigos de recuperação, JWTs ou chaves ao titular.
2. O operador Supabase autorizado consulta os fatores com a [API administrativa
   listFactors](https://supabase.com/docs/reference/javascript/auth-admin-listfactors).
   Identifique o fator perdido e preserve os demais. O operador, usando
   credencial administrativa em ambiente seguro, pode remover somente o fator
   confirmado com [deleteFactor](https://supabase.com/docs/reference/javascript/auth-admin-deletefactor).
   Confira o resultado e liste os fatores novamente. A chave administrativa
   permanece no ambiente operacional protegido.
3. Revogue as sessões anteriores pelo procedimento autorizado do provedor.
   Quando o titular dispõe de sessão legítima, o cliente pode executar
   [signOut global](https://supabase.com/docs/guides/auth/signout). A API
   [administrativa de signOut](https://supabase.com/docs/reference/javascript/auth-admin-signout)
   exige JWT de sessão válido. Use-a somente se uma ferramenta administrativa
   aprovada já possuir esse contexto de forma segura. Não solicite o token ao
   titular. Se não houver meio autorizado de revogar, escale ao administrador
   do projeto ou ao suporte Supabase e mantenha a solicitação pendente.
4. O titular entra novamente pelo provedor e cadastra um novo TOTP pela
   [cerimônia oficial](https://supabase.com/docs/guides/auth/auth-mfa/totp).
   O suporte confirma o fator verificado no provedor e o sucesso de um novo
   desafio TOTP. A API deve validar o JWT AAL2 e o instante AMR do TOTP para
   qualquer ação protegida. Reemita códigos somente após essa validação.
5. Confirme a revogação de refresh tokens e considere a expiração dos access
   tokens anteriores. O logout não invalida JWTs já emitidos imediatamente.
   Se a operação exigir invalidação imediata, mantenha o atendimento pendente
   até existir uma verificação de sessão/revogação efetiva no ambiente ou até
   expirar a janela residual documentada. Registre falhas parciais no sistema
   de suporte e reconcilie o estado no provedor antes de repetir ações.
6. Somente depois de verificar as etapas externas, registre a evidência no
   sistema de suporte e use a CLI descrita no README para concluir. A CLI
   exige identidade PostgreSQL de operador e confirmação interativa. A
   referência é um UUID opaco. A confirmação é uma declaração humana auditada.
   O software não consulta o sistema de evidências nem comprova a ação externa.
   Sem evidência suficiente, mantenha pendente ou registre rejeição conforme
   o procedimento de atendimento. A rotina de expiração encerra solicitações
   vencidas após sete dias.

## Limites

Excluir um fator e revogar sessões são operações externas independentes. A
transação local registra apenas decisões e eventos. A conclusão registrada
não modifica o Supabase, não verifica automaticamente reconfiguração de TOTP
e não cria sessão AAL2. Uma falha parcial deve permanecer pendente para
reconciliação humana. Não há integração administrativa automática nesta fatia.

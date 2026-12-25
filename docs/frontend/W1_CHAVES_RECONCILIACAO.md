# W1 — Chaves próprias de IA

## Tratamento de resultados incertos

O cliente preserva o marcador de operação pendente após timeout, falha de transporte,
resposta inválida ou erro sem código de negócio contratado. Os status 409, 410 e
422 isolados não comprovam rejeição definitiva de MFA ou do provedor. O marcador
contém apenas o escopo da sessão, sem chave ou código MFA.

O administrador pode atualizar o resumo e reconhecer manualmente a verificação.
O resumo exibe somente os últimos quatro caracteres e não comprova a conclusão
de uma troca. O reconhecimento é uma limitação operacional do contrato proposto.
O backend ainda precisa oferecer consulta verificável de operações ou mecanismo
equivalente de idempotência e reconciliação antes da homologação integrada.

## Credenciais históricas

O resumo e a exclusão aceitam identificadores históricos limitados a 64 caracteres
alfanuméricos minúsculos, hífen e sublinhado, iniciados por letra. Cadastro e troca
continuam limitados ao enum de provedores conhecidos e à lista permitida.
O servidor deve autorizar a exclusão pela identidade e associação à empresa,
inclusive para provedores descontinuados, e validar o desafio MFA de uso único.
O formato dos campos enviados permanece o mesmo.

## Risco condicional de exclusão histórica

O achado alto do Qwen é condicional à ausência de autorização no backend.
No portão G-WEB-2/F4, verificar que a empresa deriva da identidade autenticada,
que o papel é administrador dessa empresa e que o MFA de uso único está vinculado
à exclusão, ao provedor e à empresa. Incluir testes negativos com outro tenant,
papel sem privilégio, MFA inválido, reutilizado ou vinculado a outra operação.
O controle compensatório até a implementação e verificação do backend é manter
a rota ausente. A revisão externa permanece pendente, sem aprovação registrada.

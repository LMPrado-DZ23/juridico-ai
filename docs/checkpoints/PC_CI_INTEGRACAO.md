# Prévia integrada do programa PC — correções de CI

## Escopo

Branch `fatia/pc-preview-integracao`. A execução parte de `72cbc7f`, que reuniu as fatias de interface PC-11 a PC-17. Esta prévia não substitui o merge do PR #12, a reconciliação da matriz oficial ou a aprovação dos portões.

## Evidências e pendências

- O CI de `72cbc7f` reprovou testes web e E2E autenticados nos três navegadores. Os jobs de estrutura móvel, simuladores Android/iOS e compilação da casca desktop passaram nesse SHA.
- Foram ajustados testes de inventário, páginas administrativas, minutas e estados de interface. As verificações focais usam dados sintéticos e não comprovam a operação do servidor.
- A revisão independente identificou que a completude dos autos exige verificação própria. A interface passou a consultar o inventário vinculado ao caso e bloquear a decisão quando a completude não está confirmada. A aprovação definitiva exige validação transacional no servidor.
- A associação da minuta ao caso e o contrato de decisão precisam ser confirmados no backend. O aceite formal de arquivos ou páginas com falha requer contrato e MFA verificados. A interface mantém esses casos bloqueados.
- A política do perfil permite leitura da própria sessão a qualquer usuário autenticado com perfil válido. Os testes verificam ausência de sessão, perfil inválido e troca de identidade.
- O PR #12 permanece aberto na última consulta. A matriz oficial e seus denominadores devem ser reconciliados após a integração autorizada. Nenhum portão é aprovado por este checkpoint.
- A revisão funcional identificou a necessidade de vincular a confirmação humana à versão e às fontes. A interface invalida a confirmação quando o contexto muda e conserva a chave de uma operação incerta durante a sessão da aba. Se a operação não puder ser repetida com segurança, apresenta a referência e o contato de suporte. A reconciliação definitiva e a deduplicação dependem de contrato do servidor ainda não verificado.
- Typecheck e lint web passaram localmente, com um aviso preexistente de Fast Refresh. Testes focais de minutas e matriz de estados passaram. O teste integral local não concluiu no ambiente Windows. O E2E autenticado atualizado ainda precisa executar na CI. A matriz visual usa uma resposta sintética explícita para a listagem de minutas enquanto a rota não estiver disponível.
- No SHA `9c628d5`, o backend e o job web passaram. A matriz visual dos três navegadores falhou por ausência de `ai.view` na sessão da tela de IA. A correção explicita as permissões de cada rota visual. O novo SHA precisa repetir a matriz completa.

## Próximo passo

Concluir as correções dos achados independentes e verificar typecheck, lint, testes focais e o CI no SHA entregue. Repetir E2E autenticado e auditoria visual antes de homologar. A aprovação do G-WEB-1 permanece pendente.

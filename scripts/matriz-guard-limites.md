# Limites de confiança do guard

O workflow da matriz usa apenas permissões de leitura. A integridade do próprio
workflow, do script e da referência depende da proteção externa da branch e da
revisão independente. Um colaborador capaz de alterar esses arquivos pode alterar
a verificação executada. O guard não comprova a configuração do GitHub.

O proprietário deve verificar a proteção da `main` e das branches de fase,
os checks obrigatórios e a revisão dos arquivos de CI e do guard. Nenhuma
configuração do GitHub foi alterada nesta fatia. A revisão de segurança do
portão continua pendente de sessão independente do Claude.

O push de fatia compara com o ancestral comum à fase remota. O push de fase
compara com `before` e o PR usa a base informada pelo GitHub. A §32.5 precisa
estar no plano da base para a CI aceitar os requisitos correspondentes. O
guard local permite o candidato enquanto o PR #6 aguarda ratificação.

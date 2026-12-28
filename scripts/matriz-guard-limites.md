# Limites de confiança do guard

O workflow usa permissões de leitura. A integridade do workflow, do script e da referência depende da proteção externa das branches e da revisão independente. O guard não comprova a configuração do GitHub.

O proprietário deve verificar a proteção da main e das branches de fase, os checks obrigatórios e a revisão dos arquivos de CI e do guard. Nenhuma configuração do GitHub foi alterada nesta fatia. A revisão independente do Claude continua pendente no portão.

O push de fatia compara com a fase remota, o push de fase usa o commit anterior e o PR usa a base informada pelo GitHub. Para a referência legada, quando o plano vigente contém a nova estrutura do programa, o guard lê o plano histórico pelo SHA fixado em LEGACY_PLAN_SHA e exige que ele esteja no histórico entregue. Esse uso preserva a referência da migração. O workflow também executa check:plano para validar a estrutura do plano vigente. A correspondência integral da matriz com esse plano pertence à PC-10, cujo verificador compara as linhas e portões. Os dois checks históricos isolados não comprovam essa correspondência.

Mudanças materiais em MUST exigem aprovação autenticada do proprietário no PR correspondente. Texto local isolado não concede aprovação. A validação depende da integridade do workflow e da identidade informada pela API do GitHub.

# Reconciliação do plano com W-1

Referência examinada em 25/12/2026

- PR #6, cabeça `93cc7f6507b75de60ca7121b6037c32784e6d719`, aberto na última consulta.
- A branch de fase ainda não contém a revisão. O documento abaixo registra o impacto observado, sem antecipar o merge do proprietário.
- Após o merge autorizado, atualizar a base e a fase por merge normal, conferir os documentos e revalidar os portões no SHA entregue.

## Impactos na Web

- §32.2 e RQ-48 são MUST do G-WEB-2, na F4. Em W-1, preparar apenas a tela administrativa e o contrato tipado. A operação permanece bloqueada até a homologação das rotas. Cadastro, troca e exclusão exigem MFA novo. Nunca retornar a chave completa.
- A tela deve informar a revogação, os limites de cancelamento de chamadas já recebidas e a possível cobrança pelo provedor. A integração real exige isolamento por empresa, aceite LGPD, lista de provedores aprovada e verificação do modelo. Embeddings usam o modelo da plataforma.
- RQ-49 é SHOULD do G-WEB-3. A IA DZ23 depende da medição do G6 e de aprovação do proprietário. Preços continuam em definição.
- RQ-50 a RQ-52 são MUST preliminares de G-LOCAL. A trilha parte do G-WEB-2 com GOAL próprio. Não iniciar a edição Local na W-1.
- A matriz de produto recebe as cinco linhas conforme §32.5. Os denominadores de produto e frontend permanecem separados.
- §§29 a 31 preservam a ordem dos portões e especificam a federação OIDC com provedor sintético no G-WEB-2. Ativação externa real depende dos registros do proprietário e é SHOULD no G-WEB-3.

## Limites de verificação

A leitura do plano não comprova implementação nem homologação. As evidências de cada fatia devem ser vinculadas ao SHA entregue. O candidato local e as branches de fatia ainda precisam de revisão e CI próprios.

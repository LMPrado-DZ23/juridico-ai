# Motor local open_notas_br

## Escopo

Adaptador interno opcional para o microserviço open source
[open_notas_br](https://github.com/LMPrado-DZ23/open_notas_br). A rota do motor
`POST /v1/integracoes/dz23/vendas` recebe uma venda/fatura paga e solicita NFS-e.
Não é uma rota pública do DZ23. Não implementa NF-e, a API comercial OpenNota
ou Fiscal Contora. O contrato v2 do motor é separado e não foi integrado nesta fatia.

Fontes consultadas

- [Contrato DZ23](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/docs/integrations/dz23.md)
- [Conector](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/app/integrations/dz23/conector.py)
- [OpenAPI](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/openapi.json)
- [Conversão monetária](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/app/integrations/base.py)

O OpenAPI consultado identifica versão 0.7.0. As referências apontam para
`main` e podem mudar. Fixar e revisar uma versão antes de integrar.

## Uso e limites

A classe `OpenNotasBr` recebe uma origem HTTP de IP de loopback com porta
explícita e uma função fornecedora da chave que recebe o UUID do tenant.
A chave deve vir do gerenciador de segredos do servidor. O motor exige
`X-API-Key` com escopo de emissão. `emitir_venda` exige uma `FiscalTenantPolicy`
e `authorized_tenant_id` derivados no servidor a partir da identidade autenticada
e da associação autorizada. A política deve selecionar `open_notas_br` para
esse tenant. Divergências e ausência de provedor são negadas antes da consulta
à credencial ou ao transporte. Nunca aceitar a política ou o tenant autorizado
diretamente do corpo de uma requisição do cliente. Não há seleção automática
de tenant.

O transporte padrão desabilita proxies e redirecionamentos. Loopback pressupõe
implantação no mesmo host ou namespace de rede. Uma implantação remota exige
transporte autenticado e protegido próprio. Não há configuração automática,
rota pública ou habilitação de emissão nesta entrega. Construir o cliente não
acessa a rede. `emitir_venda` tem efeito fiscal quando conectado ao motor real.

O valor é `Decimal` positivo com até duas casas, serializado como texto decimal
com ponto. O conversor do motor aceita números ou strings decimais. O adaptador
exige coerência entre competência e data quando ambas são informadas. O motor
valida regras fiscais e a necessidade da data para competência fora do mês corrente.

O resultado preserva `status` do motor. O adaptador aceita 201 com
`ja_existia=false` e `status=authorized`, ou 200 com `ja_existia=true` e
`status=authorized` ou `cancelled`. Uma nota cancelada permanece cancelada.
O código HTTP isolado não comprova autorização fiscal. Estados desconhecidos,
provisórios ou incompatíveis com a combinação esperada geram resultado incerto
e exigem reconciliação. Esta é uma aceitação conservadora do contrato observado.
O [processamento da rota](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/app/api/v1/integracoes.py)
e os [estados da fatura](https://github.com/LMPrado-DZ23/open_notas_br/blob/main/app/db/models/enums.py)
mostram também o caminho de retomada de processamento. Se ele não retornar
um estado final aceito, o adaptador exige reconciliação.
A chave é `dz23:<evento_id>`. O chamador deve persistir um identificador estável
por evento e manter o mesmo conteúdo em uma repetição. O adaptador não repete
automaticamente. Timeout, resposta incompatível, redirecionamento, 409 ou erro
de servidor podem deixar o resultado incerto. Reconciliar com o motor antes de
nova tentativa. Não gerar outro identificador nem mudar de provedor na incerteza.

A configuração fiscal, certificado, permissões, município e ambiente são
responsabilidade da operação do motor. Não foram testados nesta fatia.
Não existe fallback automático para OpenNota ou Fiscal Contora. A ordem
pretendida é motor local, API OpenNota e Fiscal Contora. A ativação dos
provedores posteriores depende de contratos próprios verificados e de uma
estratégia de reconciliação que evite duplicidade.

## Verificação

Os testes usam transporte HTTP simulado, sem rede, credenciais reais ou emissão.
Não demonstram disponibilidade, homologação fiscal, isolamento real entre tenants
ou compatibilidade em execução com uma instalação do motor.

# ADR-022 — Prioridade dos provedores fiscais

Data 26/12/2026. Decisão informada pelo proprietário.

## Decisão

Priorizar o motor próprio [open_notas_br](https://github.com/LMPrado-DZ23/open_notas_br). Avaliar a [API OpenNota](https://developer.opennota.com.br/) e a [Fiscal Contora](https://fiscal.contora.com.br/documentacao) como alternativas externas, com seleção explícita por empresa e disponibilidade por tipo de documento e município.

O repositório open_notas_br e o serviço comercial OpenNota são integrações distintas. O motor próprio exige operação, certificados, infraestrutura e homologação fiscal. Sua licença não elimina esses custos. As condições comerciais e cotas dos serviços externos devem ser confirmadas antes de contratar ou habilitar cada conta.

## Regras de operação

- Resolver empresa, provedor, ambiente e credenciais no servidor a partir da identidade autorizada.
- Manter credenciais separadas por empresa e ambiente, com registro de auditoria sem segredos.
- Validar cobertura, cadastro e parâmetros fiscais com o responsável contábil. Nenhum provedor determina automaticamente o enquadramento tributário.
- Persistir a operação e sua chave de idempotência antes de transmitir. Em caso de resultado incerto, reconciliar no provedor original antes de qualquer nova tentativa.
- Não trocar automaticamente de provedor após uma tentativa de emissão. A troca exige decisão explícita e confirmação de que não houve autorização anterior.
- Homologar por provedor e modelo fiscal antes de habilitar produção. A prioridade não autoriza emissão real, contratação ou gasto.

## Situação

Os adaptadores internos e os contratos de catálogo dependem de integração com autorização, persistência, auditoria e homologação. O catálogo não habilita emissão. A documentação comercial de OpenNota descreve cobrança por CNPJ e faixa de volume, com homologação sem contagem. A Contora publica franquias separadas para produção e homologação por evento fiscal. As unidades são diferentes e precisam de comparação com o volume real da empresa.

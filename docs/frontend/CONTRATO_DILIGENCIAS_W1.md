# Central de diligências — proposta W-1

O contrato de entrada segue a solicitação do proprietário para POST /api/diligencia. A forma da resposta em `contracts/diligencia.ts` é uma proposta para conciliação com W-2. A rota e sua resposta ainda não foram confirmadas no backend deste repositório. A constante DILIGENCIA_CONTRACT_VERIFIED permanece desabilitada.

A consulta deve derivar a empresa da sessão e validar X-Expected-Company-Id como precondição. O servidor deve validar permissões, aplicar limites e devolver somente dados autorizados. A chave DataJud e demais credenciais permanecem no servidor. A busca pública DataJud usa apenas número CNJ, sem consulta por nome ou CPF.

O frontend normaliza CNJ, CNPJ e CEP e envia temas jurídicos mediante ação explícita. Para consultas por nome ou CPF, os links externos abrem portais sem transmitir o termo. A disponibilidade dos conectores e o formato de resultados devem ser confirmados com o backend antes da habilitação. Testes com respostas sintéticas verificam apenas a interface e o contrato proposto.

A proposta exige que a resposta repita o valor normalizado em `valor_consultado`, com IDs de resultados únicos, conector conhecido e URL HTTPS da fonte. O cliente rejeita divergência de consulta, empresa ou modo. Na perda de conexão, limpa a entrada e os resultados e desativa os atalhos externos. A confirmação desse contrato permanece pendente em W-2.

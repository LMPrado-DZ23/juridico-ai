# PC15 — Referências da matriz

## PC15-R03

Limite registrado em 22/12/2026. O contrato `MatrizPayloadSchema` fornece `fonte`, `pagina` e `versao` como dados descritivos e `prova_id` como identificador da prova na relação. Ele não define um identificador de documento navegável nem um destino de página. A rota de processo oferece a aba de inventário, sem contrato de abertura de uma referência específica.

As referências permanecem visíveis como texto. Para criar um link verificável, o contrato precisa fornecer a identidade do documento e um destino autorizado para a página correspondente. Nenhum endereço é inferido do texto da fonte.

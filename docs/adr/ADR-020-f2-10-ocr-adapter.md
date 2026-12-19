# ADR-020 — F2-10: adapter OCR local

**Status:** aceito para a fatia F2-10  
**Escopo:** contrato seguro de execução OCR e resultado estruturado

## Decisão

O OCR local é um adapter de processo, sem shell e sem rede: o binário deve ser
um caminho absoluto configurado pelo servidor, o processo tem timeout, limite
de saída, ambiente mínimo e não recebe comandos do navegador. A saída TSV do
Tesseract é convertida em texto, confiança média e caixas com coordenadas.

Página com confiança abaixo do limiar fica `ilegivel`; página acima do limiar
fica `pronta` com `text_source = 'ocr'`. Sem engine configurado, o job fica
`blocked_ocr` e a página permanece `pendente`.

## Limites

O ambiente atual não possui Tesseract configurado. O adapter e seu parser foram
testados estruturalmente, mas a execução OCR real, renderização de páginas PDF,
calibração do limiar e corpus rotulado ainda não foram homologados.

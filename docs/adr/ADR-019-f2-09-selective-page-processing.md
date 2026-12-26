# ADR-019 — F2-09: processamento seletivo por página

**Status:** aceito para a fatia F2-09  
**Escopo:** decisão text-layer versus OCR e estados seguros

## Decisão

Cada página possui um job tenant-scoped com lease e fencing token. O worker
extrai a camada de texto local do PDF e só marca a página como `pronta` quando
há conteúdo mínimo confiável. Quando a camada é vazia ou curta, o job fica
`blocked_ocr` e a página permanece `pendente`; não há sucesso fictício nem
texto inventado.

O schema registra `text_content`, `text_source`, `ocr_confidence`,
`processed_at` e `processing_error`. A confiança `1` é usada apenas para a
camada de texto extraída pelo parser local, não para OCR.

## Limites

Esta fatia implementa a seleção e a camada de texto local. Um engine OCR,
modelo, coordenadas, confiança de OCR, sandbox, S3/MinIO e retries ainda
precisam de implementação e validação próprias.

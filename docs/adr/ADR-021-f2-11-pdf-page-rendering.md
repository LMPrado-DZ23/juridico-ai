# ADR-021 — F2-11: renderização controlada de páginas PDF

**Status:** aceito para a fatia F2-11  
**Escopo:** preparar páginas PDF para o adapter OCR local

## Decisão

Usar `pypdfium2` com Pillow para renderizar somente a página solicitada, em
staging temporário do worker. O renderer recebe o caminho já validado pelo
adapter local, exige página 1-based válida e aplica limites de DPI e pixels
antes de gerar PNG. O arquivo temporário é removido pelo contexto do job e não
é publicado como documento do tenant.

O processamento seletivo continua tenant-scoped e só publica `pronta` depois
que o Tesseract retorna texto e confiança aceitáveis. Falha de renderização ou
de OCR encerra o job como `failed`; ausência de binário continua como
`blocked_ocr`, preservando a página `pendente`.

## Limites

`pypdfium2==5.15.2` e `Pillow==11.1.0` estão fixados no lockfile. A fatia
verifica a renderização local de uma página e o orçamento de pixels, mas não
homologa Tesseract real, idiomas, corpus jurídico rotulado, calibração de
confiança, PDFs adversariais, S3/MinIO ou benchmark de capacidade.

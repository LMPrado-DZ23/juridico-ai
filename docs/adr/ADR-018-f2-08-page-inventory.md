# ADR-018 — F2-08: inventário determinístico de páginas

**Status:** aceito para a fatia F2-08  
**Escopo:** enumeração de páginas, separada de OCR e texto pronto

## Decisão

Um job tenant-scoped reivindicado com lease e fencing token lê o objeto local,
conta páginas de PDF com `pypdf` ou trata uma imagem suportada como uma página,
e cria as linhas de `f201_document_pages` em estado `pendente`. O documento só
fica `enumerado` depois que todas as linhas são persistidas. PDF criptografado,
formato sem enumerador e objeto remoto são recusados explicitamente.

`pendente` não significa página pronta: OCR, extração de texto, confiança e
coordenadas serão responsabilidades de jobs posteriores.

## Limites

O parser de PDF é usado apenas para contagem. Esta decisão não implementa
OCR, visualização, classificação, leitura S3/MinIO ou aceitação humana de
inventário incompleto.

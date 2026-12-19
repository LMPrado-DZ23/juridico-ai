# ADR-015 — F2-05: admissão segura de ZIP

**Status:** aceito para a fatia F2-05  
**Escopo:** inspeção de admissão, antes da extração  
**Não é:** implementação de worker, publicação de inventário ou antivírus

## Decisão

ZIPs são inspecionados em streaming com `zipfile.ZipFile.open`. Os bytes
efetivamente lidos, e não os tamanhos declarados no cabeçalho, governam os
limites descompactados por entrada e por arquivo. A inspeção rejeita caminhos
absolutos, `..`, separadores de caminho alternativos, links simbólicos,
profundidade acima de dois níveis, excesso de entradas e razão de compressão
acima do limite configurado.

Nenhum arquivo é extraído por esta biblioteca. A extração futura deverá ocorrer
em worker isolado, com reserva transacional de quota, lease e fencing token.

## Limites padrão

- arquivo comprimido: 2 GiB;
- bytes descompactados: 20 GiB;
- entradas: 5.000;
- profundidade: 2;
- razão por entrada: 100:1.

Os limites são configuração do servidor e não podem ser aumentados pelo
navegador.

## Evidência e limites

`apps/api/tests/test_zip_safety.py` cobre contagem de bytes lidos, traversal,
caminho absoluto, profundidade, número de entradas, overage efetivo e razão de
compressão. Isso não comprova extração segura em produção, antivírus, reserva
de quota, lease, fila ou processamento de S3/MinIO.

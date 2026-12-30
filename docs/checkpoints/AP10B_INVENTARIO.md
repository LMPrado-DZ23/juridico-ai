# PC-10b — Inventário de componentes e evidências

**Estado:** `IMPLEMENTED / LOCAL_VERIFIED / CI_PENDING / REVIEW_PENDING`.

**SHA da fatia:** será preenchido após o commit final desta branch limpa.
## Entrega

Esta fatia inventaria os lockfiles do repositório, produz CycloneDX 1.5,
limita declarações de licença a identificadores SPDX conhecidos e vincula o
manifesto dos artefatos ao SHA exato do checkout. A política CI recusa
relatórios incompletos, estados diferentes de `pass`, SHA divergente ou
evidência sem digest.

## Evidências locais

- `node --test scripts/seguranca/*.test.mjs`: PASS, 30 testes.
- `node scripts/seguranca/inventario.mjs | Out-Null`: PASS, exit code 0.
- `git diff --check`: PASS.
- Os quatro lockfiles esperados existem nesta base: raiz npm, web npm, uv e
  Cargo.
- A primeira inspeção com saída limitada gerou EPIPE por encerramento prematuro
  do consumidor; a repetição consumindo a saída inteira passou. Isso não é
  evidência de falha do inventário.

## Limites

O workflow `.github/workflows/inventario.yml` ainda precisa de execução no CI
do SHA entregue. SAST, SCA, varredura de segredos e revisão de licenças não são
substituídos pelo inventário estrutural; a NF-13 só poderá ser marcada como
aprovada depois dos resultados reais e da revisão independente.

## Próximo passo

Executar o workflow no PR da fatia, verificar os artefatos vinculados ao mesmo
SHA e obter revisão independente antes de qualquer integração.

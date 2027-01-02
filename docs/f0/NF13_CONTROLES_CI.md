# NF-13 — Controles de segurança no CI

O workflow `nf13.yml` executa os controles em cada PR. O checkout do PR usa o
SHA de integração fornecido pelo GitHub. Os artefatos de inventário e SBOM
são vinculados ao SHA desse checkout por digests.

## Critérios

- CodeQL analisa JavaScript/TypeScript e Python. SARIF ausente ou incompleto
  bloqueia. Achados com nota de segurança ≥ 7 bloqueiam. Achados sem nota
  bloqueiam quando o nível é aviso ou erro.
- npm audit confere os cinco locks npm, com bloqueio de severidade alta ou
  crítica. pip-audit confere a exportação travada do uv, com modo estrito.
  Falha de rede ou de ferramenta reprova o controle.
- Gitleaks verifica o histórico completo com valores ocultos. Não há
  exceções globais para arquivos da base.
- O inventário cobre os cinco locks npm, os dois locks Bun e o uv.lock.
  A política aceita somente licenças declaradas da lista conservadora em
  `avaliar-licencas.mjs`. Uma licença ausente, desconhecida ou fora da lista
  bloqueia. Expressões exigem que todos os identificadores sejam permitidos.
- O SBOM CycloneDX 1.5 representa componentes dos locks, incluindo dependências
  de desenvolvimento. Digests identificam os locks, não os pacotes.

## Limitações e situação

O uv.lock e os locks Bun não fornecem licença por componente. O gate de
licenças reprova enquanto não houver evidência revisada e um mecanismo
versionado para associá-la à identidade exata de cada componente. Não se
presume licença a partir do nome do pacote. A lista conservadora é uma regra
técnica preliminar e não substitui a revisão jurídica de distribuição.

A auditoria npm cobre os locks npm usados pela instalação do CI. Se o produto
passar a instalar pelo Bun, será necessário verificar também sua árvore de
dependências efetivamente resolvida. O inventário não comprova o conteúdo do
instalador nem substitui o portão G1. A aprovação do GitHub depende da execução
real dos jobs no SHA e da revisão independente. Nenhum resultado local equivale
à homologação do CI.

As revisões podem ser registradas em `scripts/seguranca/licencas-revisadas.json`.
Cada entrada exige fonte, SHA-256 do lock, nome, versão, licença e referência
de evidência em `docs/f0/`. O arquivo começa vazio. A revisão humana deve
conferir a licença na origem do componente antes de registrar a entrada.
Uma alteração no lock invalida a associação anterior. Declarações divergentes
bloqueiam o gate. A referência é validada sintaticamente pelo script e sua
substância exige revisão humana.

# DZ23 Jurídico.IA

![DZ23 Jurídico.IA](marca/logo-fundo-claro.png)

Programa para Windows, feito para advogados: lê autos grandes, organiza provas, mostra o caso pelos dois lados, ajuda a escrever a peça com a página de cada fato e só conclui com a aprovação do advogado. Os autos ficam no computador, e a IA é a da própria pessoa.

> **Em construção.** Ainda não há versão para uso. Não protocola, não assina, não decide estratégia e não promete resultado.

| Documento | Para quê |
|---|---|
| [`GOAL.md`](GOAL.md) | Como o trabalho é feito e em que ordem |
| [Plano Mestre](docs/plano/PLANO_MESTRE_DZ23_JURIDICO_AI.md) | O que está sendo construído |
| [Mapa do produto](docs/plano/MAPA_DO_PRODUTO.md) | Tudo o que o programa vai ter, em árvore |
| [Telas](docs/plano/telas/README.md) | Desenhos de referência |
| [CHECKPOINT](docs/checkpoints/CHECKPOINT.md) | Estado atual |

**Base:** o programa parte do [Mike](https://github.com/open-legal-products/mike), projeto aberto com licença MIT. **Licença do nosso código:** ainda não escolhida; até lá, todos os direitos reservados. O nome e o logotipo DZ23 são reservados.

## Comandos

```powershell
npm.cmd run check:plano
```

```powershell
uv run --project apps/api pytest apps/api/tests/test_api.py apps/api/tests/test_mcp_registry_contract.py
```

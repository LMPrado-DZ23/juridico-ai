# F0-A-01 — Revisão de licenças do G1

**Estado:** `STATIC/NOT_VERIFIED` — não-PASS; não libera dependência nem
fecha a AP-21 ou qualquer portão.

**Rastreabilidade:** F0-A-01/AP-21; impacta G-APP-1 em diante e depende da
LOC-0, SBOM e parecer independente. O ponto de partida é
[`G1_LICENCAS.md`](G1_LICENCAS.md). Esta fatia não reconfirma consultas
externas e não escolhe a licença de saída do DZ23.

## Regra de decisão

Nenhum código, conteúdo, modelo, fonte ou pacote entra no instalador somente
porque aparece numa tabela. Cada item precisa de commit fixado, texto integral
da licença, URL/origem, aviso obrigatório, dependências transitivas e decisão
para a edição prevista. A licença MIT não resolve marcas, dados de terceiros
nem obrigações de outras obras; o texto integral e os avisos precisam ser
conferidos no item efetivamente distribuído.

## Inventário local recebido

Os SHAs abaixo são transcritos de `G1_LICENCAS.md`; ainda não são uma nova
verificação jurídica.

| Item | Evidência registrada | Decisão provisória | Pendência impeditiva |
|---|---|---|---|
| `emidio-trancoso/advocacia-aberta` | SHA `626b0cc46508e185b0b69bde7ff63ef36b79d771`; MIT declarada | avaliar para self-host | reconferir LICENSE e dependências |
| `criptogus/juridico-open` | SHA `2eda07a4d9d77f851cd44180643b085bba238f57`; MIT declarada | avaliar núcleo; acervo separado | conferir `ctresb/leis`, NOTICE e licença efetiva |
| `1kookieh/sistema-de-peticoes` | SHA `853b5c032f6452f0af7b14c21c114e3b078ce44a`; MIT declarada | avaliar componentes necessários | auditar manutenção, segurança e dependências |
| `lucianumm/AuditorProcessual` | `main` SHA `baa06b7a757b03250c121a8a34e3a1387ebc46ac` é PolyForm Noncommercial; tag `v1.0.0`/SHA `c7468c8eff520f6bc31d194f2aea53531622c659` registrada como MIT | não usar `main`; tag só após conferência | cadeia de titularidade, créditos e parecer |
| `walbarellos/LexNode` | nenhum LICENSE registrado | não consultar nem usar até parecer; não copiar nem reescrever por LLM | decisão jurídica e, se necessário, processo clean-room documentado |
| `marcelogcardozo/processa-ai` | SHA `57c762e3fe8cc07198b895163fd6ad6eb7d1e361`; AGPL-3.0; arquivado | somente referência; não copiar código nem reescrever por LLM | distribuição exige avaliar seções 4–6 e, quando aplicável, seção 13 |
| base Mike importada | AP-01 registra origem `open-legal-products/mike` no commit `46cb7cf6ff566a25e2e711cf7f91385fa170c845`, importação `08d2995533265a28eb57bbca936ee9b32decca3b` e licença declarada MIT em `AP01_ORIGEM.md` | já está no repositório; não está liberada para distribuição até conferir | LICENSE, créditos, dependências e marca — risco presente, não futuro |
| runtime Windows, OCR, banco, empacotador e modelos | inventário de licença ainda não fechado | pendente da LOC-0 | versão, origem, licença, hash e destino |
| catálogo jurídico e base de leis distribuídos | origem/licença efetiva ainda não fechadas; textos oficiais não são automaticamente licença do conjunto | não distribuir até conferir licença, NOTICE e origem | commit, licença, atribuição, integridade e decisão jurídica |

**Licença de saída do DZ23:** não escolhida/publicada. Nenhuma compatibilidade
de distribuição pode ser presumida. A licença da base, o código próprio, dados
de leis e pesos de modelos são categorias separadas.

## Checklist de fechamento

- [ ] comparar arquivo por arquivo com o commit fixado;
- [ ] guardar LICENSE, NOTICE e créditos no artefato de distribuição;
- [ ] gerar SBOM do conjunto empacotado;
- [ ] verificar licenças transitivas e incompatibilidades;
- [ ] registrar origem e SHA do runtime, OCR, banco, empacotador e modelos;
- [ ] comparar a licença declarada MIT da Mike com a licença de saída do DZ23;
- [ ] obter parecer independente e, quando necessário, parecer jurídico;
- [ ] registrar o commit efetivo e decisão no CHECKPOINT.

Nenhum item foi promovido a `PASS` por este documento. A restrição de referência
não autoriza copiar, adaptar ou reescrever código de repositório sem licença
compatível; a decisão de distribuição continua pendente.

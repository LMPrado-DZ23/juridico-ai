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

## Auditoria documental complementar · 02/01/2027

Base `0eeba6cb083a4ed6cd624bc2f15ab833265a4eab`. Autor desta passada
Codex. Revisora ou revisor independente ainda não designado nesta passada.
A leitura dos arquivos LICENSE públicos nos commits abaixo confirma apenas
o texto da licença de raiz exibido na consulta. Não confirma a cadeia de
titularidade, os subdiretórios, dependências ou o instalador.

| Origem fixa | Observação na fonte primária | Decisão pendente |
|---|---|---|
| [Mike](https://github.com/open-legal-products/mike/blob/46cb7cf6ff566a25e2e711cf7f91385fa170c845/LICENSE) | MIT na raiz; preservar aviso de copyright e permissão | Comparar com a árvore importada e conferir avisos de terceiros |
| [advocacia-aberta](https://github.com/emidio-trancoso/advocacia-aberta/blob/626b0cc46508e185b0b69bde7ff63ef36b79d771/LICENSE) | MIT na raiz | Conferir acervo, origem e dependências separadamente |
| [juridico-open](https://github.com/criptogus/juridico-open/blob/2eda07a4d9d77f851cd44180643b085bba238f57/LICENSE) | MIT na raiz | Conferir submódulo ctresb/leis no SHA efetivo |
| [sistema-de-peticoes](https://github.com/1kookieh/sistema-de-peticoes/blob/853b5c032f6452f0af7b14c21c114e3b078ce44a/LICENSE) | MIT na raiz | Conferir componentes efetivamente reutilizados e avisos |

Para AuditorProcessual, LexNode e processa-ai, o registro anterior permanece
histórico e exige consulta aos respectivos arquivos nos SHAs fixados em G1.
AuditorProcessual exige distinguir main de v1.0.0. Ausência de licença
verificada mantém reutilização suspensa. Para runtime, OCR, banco, modelos
e fontes tipográficas, faltam SBOM do pacote final, origem, versão, hash,
licença e avisos por componente. A licença de saída depende do dono.

Referências de interpretação [MIT/OSI](https://opensource.org/license/mit),
[Lei de Software](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm) e
[Lei de Direitos Autorais](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm).
A interpretação jurídica e a compatibilidade de distribuição permanecem
pendentes. Resultado `STATIC/NOT_VERIFIED` para F0A-01.

### Consultas complementares de licença

O arquivo [AuditorProcessual em main fixado](https://github.com/lucianumm/AuditorProcessual/blob/baa06b7a757b03250c121a8a34e3a1387ebc46ac/LICENSE)
exibe PolyForm Noncommercial 1.0.0. Manter o uso suspenso para distribuição
sem autorização compatível. A licença MIT da tag v1.0.0 permanece registrada
no G1 e precisa de reconferência da versão e de suas dependências.
O arquivo [processa-ai](https://github.com/marcelogcardozo/processa-ai/blob/57c762e3fe8cc07198b895163fd6ad6eb7d1e361/LICENSE)
identifica GNU AGPL v3. A decisão de referência permanece provisória.
A consulta de [LexNode](https://github.com/walbarellos/LexNode/blob/fbf0fdf2afb0d524e4675f796439c561a8f2c06ef/LICENSE)
não permitiu recuperar o arquivo indicado. Ausência de acesso não comprova
ausência de licença. Manter reutilização suspensa até verificação.

# DZ23 Jurídico AI — Plano Mestre v1.5 (emendas da rodada 2)

**Data:** 17/12/2026 · **Base:** v1.2 + v1.3 + v1.4. Ordem de prevalência: **v1.5 > v1.4 > v1.3 > v1.2**.
**Rodada 2:** Gemini 9,5 (aprova) · Codex 8,4 (não aprova; 5 médias) · DeepSeek 8,2 (não aprova; 2 altas, 2 médias, 1 baixa, REV-06 parcial).

---

## Q. Completude do corpus antes de qualquer conclusão (REV-R2-01)

- Todo processo tem um **inventário de páginas** com estado por página: `pendente`, `processando`, `pronta`, `falhou`, `ilegível` (OCR abaixo do limiar).
- Enquanto houver páginas pendentes, em processamento ou com falha, a tela mostra **"Autos incompletos: X de Y páginas processadas"** em toda busca, ficha e minuta, e a busca informa o escopo pesquisado.
- **Bloqueado até 100% das páginas estarem contabilizadas** (prontas, ou com falha/ilegíveis reconhecidas): fechamento do Grafo do Caso, debate, minuta final, aprovação e exportação.
- Para seguir com páginas falhas ou ilegíveis, o advogado faz um **aceite específico do inventário**: lista de páginas ausentes, justificativa escrita, MFA e registro no manifesto da versão. A minuta passa a citar a limitação.
- Rascunhos e buscas exploratórias continuam liberados durante o processamento, sempre com o aviso de escopo.

## R. Deduplicação restrita a cada empresa (REV-R2-02, DEDUP-R2-03)

- A deduplicação vale **só dentro da mesma empresa**. Não existe índice global de hashes, e nenhuma resposta do sistema revela se outra empresa tem o mesmo arquivo.
- A chave de deduplicação é um HMAC do SHA-256 com chave **própria da empresa**.
- Mesmo upload repetido no mesmo processo é tratado como idempotente: não reprocessa nem cobra.
- O mesmo arquivo num **novo processo** da mesma empresa reaproveita só a extração neutra (texto e OCR por página). Indexação, vínculos, Grafo e cobrança são refeitos para o novo processo.
- Teste negativo obrigatório: tentar inferir a existência de um arquivo de outra empresa por tempo de resposta, custo ou mensagem.

## S. Capacidade, cotas e fila justa (CAP-R2-01, REV-R2-03, GEM-R2-02)

- **Cotas por empresa** (armazenamento, páginas por mês, processos simultâneos em processamento, gasto de IA por mês), com padrão definido em E9 e alerta em 80%.
- **Limites de concorrência** por empresa e globais. Quando a capacidade é excedida, o job entra em fila com posição e tempo estimados visíveis; nada falha em silêncio.
- **Fila justa:** prioridade por prazo, com **envelhecimento** (um job sobe de prioridade com o tempo de espera) e fatia mínima por empresa, para que nenhum processo fique parado indefinidamente.
- Limite de taxa de upload por usuário e por empresa; contrapressão nos workers.
- **Estimativa antes de processar:** ao concluir o upload, o sistema mostra páginas, tempo e custo previstos. Acima do limite da empresa, pede confirmação do admin.
- **Classificação de peças antes da IA:** um módulo de análise de layout e classificação (petição, procuração, documento, decisão, intimação, índice do PJe quando existir) monta o sumário do processo **antes** de qualquer chamada de modelo. O Grafo é construído sobre esse sumário.
- **Custo da extração em faixas por tamanho,** em vez de teto fixo: até 1.000 páginas; 1.001–5.000; 5.001–20.000. Cada faixa tem custo medido na F0 e preço próprio no excedente.
- **Teste no limite anunciado:** RQ-17 passa a exigir um processo sintético de **20.000 páginas, 500 arquivos e 20 GB**, com registro de tempo p95 de conclusão, pico de memória, custo e taxa de falha por página. Se o limite não for atingido, o limite anunciado (E9) **é reduzido** ao que foi testado.
- Meta de tempo adicional [H]: 20.000 páginas concluídas em p95 < 6 h, com navegação das primeiras páginas em < 2 min.

## T. ZIP e arquivos temporários (ZIP-R2-02)

- Limites: tamanho comprimido ≤ limite de arquivo (E9); tamanho descompactado ≤ 3× o comprimido e ≤ 20 GB; no máximo 5.000 entradas; profundidade de aninhamento ≤ 2; timeout de extração.
- Rejeição de links simbólicos, caminhos absolutos, `..` e nomes inválidos; extração num diretório isolado e sem rede.
- Espaço temporário com cota por job e por empresa; **limpeza garantida** após sucesso, falha ou cancelamento, com verificação periódica de órfãos.
- Corpus de teste: ZIP bombs, ZIP aninhado, nomes maliciosos, arquivos corrompidos.

## U. Escopo móvel do piloto (MOBILE-R2-04)

- **No piloto (web responsiva):** fila de aprovação, ficha e resumo do caso, trilha de deliberação, **páginas citadas sob demanda** e aprovação com MFA.
- **Fase 2:** navegação completa de autos grandes no celular e aplicativo nativo.
- RQ-18 ajustado: no computador, abrir e navegar um processo de 10.000 páginas; no celular intermediário, abrir a aprovação e qualquer página citada em < 3 s.

## V. Pseudonimização especificada (PSEUDO-R2-05)

- **Cobertura:** nomes de pessoas, CPF/CNPJ, RG, OAB, endereços, telefones, e-mails, números de conta e cartão, placas, números de processo de terceiros, **nomes de arquivo e metadados**.
- **Tokens determinísticos por caso** (a mesma pessoa vira o mesmo marcador em todas as chamadas do caso), sem reutilização entre casos.
- **Mapa de reidentificação** guardado separado, cifrado com chave da empresa, acessível só pelo serviço de minuta; nunca sai da plataforma.
- **Inspeção do payload** antes de cada envio: se o detector encontrar dado pessoal não substituído acima do limiar, a chamada é bloqueada.
- **Risco de inferência:** fatos raros (ex.: profissão única + cidade pequena) podem identificar alguém. Mitigações: minimização de contexto, generalização de localidades e datas quando não forem relevantes, e o campo `segredo_de_justica` (§D) para casos sensíveis.
- Testes com entidades raras, nomes compostos, grafias variantes e documentos digitalizados.
- O resultado é sempre chamado de **pseudonimizado**, nunca de anonimizado.

## W. MFA sem fadiga (GEM-R2-01, mantendo REV-03/AUTH-01)

- **Janela de reforço:** após um MFA de reforço, aprovações na mesma sessão e no mesmo dispositivo ficam liberadas por até **2 horas** [H, configurável pelo admin entre 30 min e 4 h].
- A janela cai na hora em caso de troca de IP ou dispositivo, inatividade de 15 min ou revogação de sessão.
- **Sempre exige MFA novo, sem janela:** liberação humana de citação NÃO CONFIRMADA/INDISPONÍVEL, aceite de inventário com páginas faltando (§Q) e exportação de peça com qualquer liberação.
- Cada aprovação registra no manifesto o ID do evento de MFA que a autorizou.

## X. Hierarquia de chaves e retenção (REV-R2-05)

- Chaves separadas: **conteúdo** (por empresa), **backups** (por empresa), **auditoria/WORM** (por política, independente da empresa) e **mapa de pseudonimização** (por empresa).
- A destruição criptográfica atinge só conteúdo, backups e mapa. **Nunca** a chave da auditoria.
- A destruição só roda se não houver legal hold e se os prazos de retenção tiverem terminado. A checagem é automática e registrada.
- A trilha de auditoria guarda só hashes e metadados mínimos, verificáveis depois da eliminação do conteúdo.
- Teste com dados sintéticos: eliminar a empresa, restaurar um backup antigo e provar que o conteúdo é ilegível e a trilha continua verificável.

## Y. Consistência da matriz de aceite (REV-R2-04)

- **RQ-05** passa a cobrir só existência, vigência (pelas 3 regras da §G), página e trecho. "Fora de contexto" sai do validador determinístico e vira **RQ-05b**: análise semântica com revisão humana.
- **RQ-09** passa a seguir a tabela de estados da §H (bloqueio para INEXISTENTE/REVOGADA/FORÇADA/CONTRADITÓRIA; liberação humana com MFA novo para NÃO CONFIRMADA/INDISPONÍVEL).
- A matriz viva `docs/MATRIZ_ACEITE.csv` registra a versão do plano que originou cada requisito.

## Z. Caminho crítico e hipóteses com dono (REV-06)

**Caminho crítico do piloto:** Semana 0 (E1–E9) → G7 advogado revisor → G1/G5 fontes → F1 RLS e isolamento → F2 ingestão de autos grandes (§A, §Q, §S) → F3 validador (G8 antes) → F5 aprovação e manifesto → G9 pentest, restauração e RIPD → piloto.
Folga planejada: **2 semanas** distribuídas (1 após F2, 1 antes do piloto). Se uma etapa do caminho crítico atrasar mais que a folga, o dono decide entre cortar escopo e mover a data.

**Hipóteses com dono e prazo:**
| Hipótese | Dono | Método | Prazo |
|---|---|---|---|
| Custos por página e faixa (§A, §S) | Eng. IA | Medição com autos sintéticos de 1k, 5k e 20k páginas | F0-A sem. 2 |
| Metas de tempo de processamento | Eng. IA | Teste de carga RQ-17 | F2 |
| Preço e margem (§I) | Dono | Entrevistas F0-B + modelo de unit economics | F0-B sem. 2 |
| Limites de arquivo e processo (E9) | Dono + tech lead | Amostras reais de tamanho fornecidas por escritórios | F0-B sem. 2 |
| Instrumento de transferência internacional | Assessoria LGPD | Parecer | F0-B sem. 2 |
| Regra processual intertemporal (§G) | Advogado revisor | Sign-off G8 | antes da F3 |
| Disponibilidade de casos reais | Dono | Acordo com escritório piloto | sem. 8 |
| Janela de MFA (§W) | Tech lead + admin piloto | Teste de usabilidade com 2 advogados | F5 |
| Verificação automática de OAB | Tech lead | Verificar existência de fonte oficial permitida | F0-B |

## Decisões do dono (sem mudança em relação à v1.4)

E1 · E2 · E3 · E4 · E5 · E6-A · E6-B · E7 · E8 · E9.

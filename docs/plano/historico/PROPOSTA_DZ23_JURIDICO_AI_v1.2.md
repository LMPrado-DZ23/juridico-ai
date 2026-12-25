# DZ23 Jurídico AI — Proposta Consolidada v1.2

**Data:** 17/12/2026 · **Autor da consolidação:** Claude · **Status:** proposta para decisão humana (não aprovada)

**Fontes consolidadas:**
- **[A]** Plano Mestre 10/10 v1.0 (ChatGPT): governança, segurança, MCP, contratos.
- **[B]** Emenda v1.1 (revisão cruzada): licenças auditadas, posicionamento, dois trilhos.
- **[C]** Plano colado (5 camadas, 4 sprints, contrato JSON do debate): clareza de produto.

> Regra de honestidade herdada de [A]: **nenhuma superioridade sobre a Enter está demonstrada.** "Superar" é uma meta medida por avaliação comparável, não uma afirmação de marketing.

---

## 1. Veredito comparativo das três propostas

| Critério | [A] ChatGPT | [B] Emenda | [C] Plano colado | Adotado na v1.2 |
|---|---|---|---|---|
| Segurança, RLS, MCP, OAuth | **Mais forte** | Adota [A] | Fraco (tenant_id no payload) | [A] |
| Aprovação vinculada a hash | **Sim** | Funde com deliberação | Parcial | [A]+[B] |
| Licenças dos repositórios | "Avaliar" | **Auditadas** | Ignora | [B] |
| Posicionamento competitivo | Genérico | **Flanco "quem decide"** | Genérico | [B] |
| Clareza do produto/fluxo | Média | Média | **Mais forte** | [C] |
| Prazo | 6–12 meses, 10 fases | **Piloto ~14 semanas** | 8–10 semanas (otimista) | [B] |
| Jurimetria responsável | **Mais forte** | Adota [A] | Juiz "chuta" faixa de acordo | [A] |

**Resumo:** [A] é a espinha (regras); [B] corrige licenças, estratégia e sequência; [C] dá a forma do produto que o advogado vai ver.

## 2. Correções obrigatórias ao plano [C]

1. **`tenant_id` no JSON do debate** — o tenant é derivado da identidade autenticada, nunca de campo enviado ou gerado pelo modelo ([A] §12).
2. **`"verificada": true` gerado pelo LLM** — o estado de verificação vem só do validador determinístico ([A] §23). O modelo propõe; o validador confirma.
3. **"Agente Juiz"** — renomear para **Avaliador**. Nenhum agente representa juiz real ([A] §10).
4. **`faixa_acordo_sugerida` produzida pelo LLM** — valores de acordo saem do módulo de jurimetria, com amostra, intervalo e **abstenção** quando faltar dado ([A] §14).
5. **Sprint 2 depende do AuditorProcessual** — licença PolyForm Noncommercial a partir da v1.1.0 bloqueia uso comercial ([B] C3). Sem decisão E2, não há código dependente.
6. **processa-ai** — AGPL-3.0 e descontinuado: só referência arquitetural, nunca copiar código ([B] C6).
7. **LexNode** — sem licença = todos os direitos reservados. Só referência ([B] C4).

## 3. Missão e posicionamento

Plataforma brasileira de inteligência jurídica para contencioso de massa que **prova, com trilha auditável, que o advogado decidiu**.

- **Diferencial central:** trilha de deliberação humana (teses descartadas, alçada fixada, edições, aprovação vinculada ao hash). Responde à pergunta regulatória "quem decide a estratégia?".
- **Diferenciais a provar:** rastreabilidade de cada afirmação até página e versão; debate entre provedores distintos; checagem temporal de vigência; soberania (on-prem/VPC, open-core).
- **Primeiro recorte:** contencioso cível de consumo (JEC). Trabalhista depois da validação.
- **Não disputar** os clientes enterprise da Enter no curto prazo. Público inicial: escritórios de contencioso de massa e departamentos jurídicos médios.

**Fatos competitivos de [B] (Série B, ação civil pública, números do CNJ):** tratados aqui como **hipótese** até verificação com fonte na F0. Observação: a Emenda está datada de 18/12/2026, um dia depois da data de hoje — reconciliar antes de citar.

## 4. Fluxo do produto (forma de [C], regras de [A])

1. **Ingestão** — PDF validado, original imutável, SHA-256, texto por página, OCR com confiança e coordenadas.
2. **Grafo do caso** — ficha (CNJ, partes, pedidos, valores, datas) e matriz Alegação × Prova com estados documentado / alegado / inferido / contraditório / ausente.
3. **Base jurídica verificada** — legislação versionada por vigência **na data dos fatos**, precedentes, citações classificadas.
4. **Sala de Debate** (sob demanda ou "Estressar Tese") — Defesa e Crítico em **provedores distintos**, Avaliador em um terceiro, Auditor = validador determinístico + revisão por outro provedor. Até 3 rodadas, teto em tokens **e** R$, intervenção humana, pausa e retomada idempotente.
5. **Decisão humana registrada** — contrato `decisao_humana` (seção 6).
6. **Minuta e exportação DOCX** — estados rascunho → em revisão → aprovado → exportado. Edição posterior invalida a aprovação. Exportação aprovada bloqueada com citação não confirmada. Sem protocolo nem assinatura automáticos.

## 5. Arquitetura (decisões técnicas)

- **Monólito modular + workers**, PostgreSQL com pgvector e FTS, armazenamento S3/MinIO, fila em Postgres (`SKIP LOCKED`) primeiro; Redis só quando a carga exigir.
- **Backend:** decisão pendente E1. Recomendação: **FastAPI/Python**, por coerência com o núcleo MIT reaproveitado (sistema-de-peticoes), MCPs Python (juridico-open) e pipeline de OCR. Frontends em TypeScript em qualquer cenário.
- **Web primeiro** (React + Vite). Desktop Tauri e mobile Expo **depois do piloto**.
- **MCP próprio** expõe os mesmos serviços de domínio da API: tenant derivado da identidade, validação de emissor/audiência/expiração/escopo por chamada, log de auditoria com hash de entrada/saída, limites por tenant. Ferramenta MCP pode **solicitar** aprovação, nunca aprovar.
- **Gateway de IA:** só APIs oficiais. Proibido reutilizar tokens de aplicativos oficiais ou mascarar identidade de cliente. Nada de troca silenciosa para provedor pago.
- **RLS** em toda tabela privada, usuário da aplicação sem `BYPASSRLS`, testes negativos entre empresas desde a F1.

## 6. Contratos-chave (correção do JSON de [C])

```json
{
  "debate_id": "deb_…",
  "processo_id": "…",
  "versao_processo": "hash-da-versao-dos-autos",
  "status": "aguardando_revisao",
  "orcamento": { "max_tokens": 200000, "max_brl": 25.00, "rodadas": 3 },
  "argumentos": [{
    "id": "arg_01",
    "papel": "defesa",
    "provedor": "provedor_A",
    "tese": "…",
    "refs_autos": [{ "documento_versao_id": "…", "pagina": 14, "inicio": 120, "fim": 410 }],
    "refs_juridicas": [{ "fonte_id": "…", "versao": "…", "estado": "nao_confirmada" }]
  }],
  "objecoes": [{ "alvo": "arg_01", "papel": "critico", "provedor": "provedor_B", "falha": "…" }]
}
```

- Sem `tenant_id` no payload (vem da sessão). `estado` da citação é escrito **só** pelo validador.
- Taxonomia de citação: CONFIRMADA / SUBSTITUÍVEL / FORÇADA / INEXISTENTE + CONTRADITÓRIA / INDISPONÍVEL / NÃO CONFIRMADA.

**`decisao_humana`:** `{ advogado_oab, teses_descartadas[], instrucao, alcada_max_brl, timestamp, hash_trilha, hash_versao_aprovada }`.

## 7. Repositórios e fontes — decisões

| Candidato | Licença | Decisão |
|---|---|---|
| advocacia-aberta | MIT | **Usar** (self-host). MCP hospedado só para demonstração sem dados de cliente |
| juridico-open | MIT (código); acervo com termos próprios | **Usar** self-host após conferir o NOTICE do acervo |
| sistema-de-peticoes | MIT | **Usar o núcleo** DOCX/validação; trocar a camada de LLM pelo gateway |
| AuditorProcessual | PolyForm NC ≥ v1.1.0 | **Bloqueado** até decisão E2 |
| LexNode | Sem licença | Só referência; pedir licença ao autor |
| processa-ai | AGPL-3.0, descontinuado | Só referência arquitetural |
| DataJud (CNJ) | Termo de Uso próprio | Metadados públicos; não presumir íntegra |

**Candidato novo a avaliar na F0:** conector de legislação consolidada com texto vigente em data passada (disponível neste ambiente). Atende diretamente o cheque temporal. Avaliar termos, cobertura e níveis de confiança antes de depender dele. Proibido contornar CAPTCHA ou controles de acesso de tribunais.

Todas as licenças de [B] foram auditadas por outro agente e **não foram reverificadas por mim**. Gate F0: fixar commit, reconferir LICENSE e registrar evidência.

## 8. Roadmap — dois trilhos

**Trilho Piloto (~14 semanas, web-first):**

| Fase | Semanas | Entrega | Aceite verificável |
|---|---|---|---|
| F0 Descoberta | 1–2 | Fichas de licença, termos de provedores e DataJud, modelo de ameaças, recorte e conjunto de avaliação | Evidências registradas; decisões E1–E5 tomadas |
| F1 Fundação | 3–4 | Auth OIDC/PKCE, organizações, RLS, papéis, API, contrato MCP, CI | Zero acesso cruzado nos testes negativos |
| F2 Autos | 5–6 | Upload seguro, OCR, páginas, hash, ficha, cronologia | Amostra rotulada de PDFs digitais e digitalizados |
| F3 Provas e pesquisa | 7–8 | Matriz de provas, busca híbrida, validador de citações | Detecta citações falsas, revogadas e páginas erradas plantadas |
| F4 Debate | 9–10 | Gateway, papéis, rodadas, orçamento, cancelamento, intervenção | Comparação medida contra modelo único |
| F5 Minutas | 11–12 | Editor, aprovação por hash, DOCX, trilha de deliberação | Edição invalida aprovação nos testes |
| Piloto restrito | 13–14 | 1 escritório de consumo/JEC, casos autorizados e anonimizados, RIPD antes | Critérios fixados antes da avaliação |

**Trilho Completo (6–12 meses, estimativa de [A]):** F6 desktop Windows e mobile; F7 carteira e acordos com jurimetria calibrada; F8 integrações com tribunais autorizados; F9 piloto ampliado; F10 homologação (carga, segurança, restauração, distribuição). Reestimar após a F0.

## 9. Métricas de aceite (metas, não resultados)

- 100% das referências em peças aprovadas com origem recuperável e checagem registrada.
- Zero acesso entre tenants e zero aprovação automática por agente nos testes.
- Detecção de erros plantados ≥ 95%; recall de evidências ≥ 95% (denominador publicado).
- Redução de tempo de revisão ≥ 50% e aproveitamento de minuta ≥ 70% contra linha de base manual.
- Avaliação cega por advogados (fidelidade, pertinência, omissões). Custo por caso dentro do teto. Latência p50/p95. Taxa de abstenção.
- Comparação com a Enter só com acesso autorizado e casos equivalentes.

## 10. Fora do escopo (não-objetivos unificados)

Protocolo ou assinatura automáticos · estratégia autônoma · substituir advogado · rotular pessoas como fraudadoras · bypass de CAPTCHA · treino com dados de cliente sem autorização · disputa enterprise no curto prazo · promessa de SOC 2 no MVP · sincronização offline completa.

## 11. Decisões pendentes do dono (não resolver por IA)

- **E1** Backend: FastAPI/Python (recomendado) ou Fastify/TypeScript.
- **E2** AuditorProcessual: (a) licença comercial [recomendado], (b) fixar v1.0.0 MIT, (c) reimplementação limpa.
- **E3** Aprovar o sequenciamento em dois trilhos (piloto web-first em ~14 semanas).
- **E4** Alvo do piloto e teto de orçamento (tokens e infraestrutura) para F0 + piloto.
- **E5** Nome do repositório: `dz23-juridico-ai` ou `dz23-lex`.
- **E6** Autorização para iniciar a F0 (somente leitura e testes locais, sem ação externa).

## 12. Discordâncias remanescentes entre as propostas

- **Prazo:** [C] promete 8–10 semanas para tudo; a v1.2 adota ~14 semanas só para o piloto web. Motivo: RLS, validador de citações e aprovação por hash não cabem com qualidade em menos.
- **Debate como padrão:** [C] trata o debate como produto central; [A] exige provar ganho contra modelo único. A v1.2 segue [A]: debate ativado por complexidade ou clique, e só promovido se medir ganho.
- **Detector de padrões de carteira:** [C] coloca na Sprint 2; a v1.2 move para F7, subordinado às regras de jurimetria de [A].

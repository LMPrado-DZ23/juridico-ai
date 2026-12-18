# Ata do debate multi-IA — Plano Mestre DZ23 Jurídico AI

**Data:** 17/12/2026 · **Participantes:** Claude (autor), Codex (CLI local), Gemini (CLI local), DeepSeek (API oficial, `deepseek-flash`)
**Regra:** a execução só começa quando todos aprovarem a mesma versão **e** o dono autorizar.

## Resultado: consenso unânime na v1.5

| Revisor | Rodada 1 (v1.3) | Rodada 2 (v1.4) | Rodada 3 (v1.5) |
|---|---|---|---|
| Codex | 7,2 — não aprova (8 altas) | 8,4 — não aprova (5 médias) | **9,2 — aprova** |
| Gemini | 7,8 — não aprova (4 altas) | 9,5 — aprova | **9,8 — aprova** |
| DeepSeek | 7,0 — não aprova (8 altas) | 8,2 — não aprova (2 altas) | **9,2 — aprova** |
| Claude (autor) | — | — | **aprova** |

**Versão aprovada:** conjunto `PROPOSTA_DZ23_JURIDICO_AI_v1.2.md` + `PLANO_MESTRE_..._v1.3.md` + `v1.4.md` + `v1.5.md`, com prevalência v1.5 > v1.4 > v1.3 > v1.2. Os quatro arquivos foram depois consolidados, sem mudança de conteúdo e com as 8 pendências abaixo resolvidas no texto do plano (a implementação e o teste continuam pendentes nas fases indicadas), no documento único `PLANO_MESTRE_DZ23_JURIDICO_AI.md`; os originais estão em `historico/`.
**Pareceres brutos:** pasta `debate/` (JSON de cada revisor em cada rodada).

## Incidente registrado

Na rodada 1, o roteador do `dz23-subagents` substituiu automaticamente o DeepSeek (que falhou com "No assistant content") pelo `gemini-3.1-flash-lite`, e a resposta veio assinada como "DeepSeek" (nota 9, aprova). **Descartada.** A partir daí o DeepSeek foi chamado direto pela API oficial. Lição: ao exigir um provedor específico, conferir o campo `provider` da resposta.

## Pendências de execução (médias/baixas, não bloqueiam; entram na matriz de aceite)

| ID | Sev. | Onde | Pendência | Quando |
|---|---|---|---|---|
| CODEX-R3-01 | média | §V | Limiar por categoria, recall mínimo e falso negativo máximo do detector de dados pessoais; critério de vazamento por inferência | F1/F2 |
| CODEX-R3-02 | média | §S | Protocolo reprodutível do teste de capacidade (hardware, workers, corpus, % digitalizado, repetições); E9 = envelope validado | F2 |
| DS-R3-01 | média | §Q | Inventário também por arquivo (aceito, enumerado, falhou, ilegível); arquivo com zero páginas conta como falha | F2 |
| DS-R3-02 | média | §T | Trocar a razão fixa 3× por combinação de tamanho absoluto, entradas, profundidade, tempo e entropia, com exceção controlada | F2 |
| GEM-R3-01 | média | §W/§F | Janela de MFA cobre também a exportação regular; MFA novo só em exportação com liberação | F5 |
| GEM-R3-02 | baixa | §T/§A | Rejeitar ZIP com mais entradas que a cota restante de arquivos do processo | F2 |
| DS-R3-03 | baixa | §F | Texto da §F passa a dizer "MFA de reforço recente (§W)" | revisão de texto |
| DS-R3-04 | baixa | §Z | Declarar se as 2 semanas de folga estão dentro de 14/24 semanas ou se o total é 16/26 | Semana 0 (E8) |

## Próximo passo

Nada foi executado. A F0 depende de decisões do dono: E1–E9, com **E6-A** (F0 local, somente leitura) e **E6-B** (ações externas) autorizadas separadamente.

# F0-A · Portão G1 — Licenças reconferidas com commit fixado

**Data:** 17/12/2026 · **Responsável:** Claude (no papel de tech lead) · **Método:** API pública do GitHub (`gh api`), somente leitura · **Status:** ✅ `self-verified`

| Repositório | Commit fixado (branch padrão) | Data do commit | Licença (arquivo LICENSE) | Situação | Decisão |
|---|---|---|---|---|---|
| emidio-trancoso/advocacia-aberta | `626b0cc46508e185b0b69bde7ff63ef36b79d771` | 15/12/2026 | MIT | ativo | **Usar** (self-host) |
| criptogus/juridico-open | `2eda07a4d9d77f851cd44180643b085bba238f57` | 01/12/2026 | MIT (código); acervo em submódulo `ctresb/leis` | ativo | **Usar** self-host; ver nota do acervo |
| 1kookieh/sistema-de-peticoes | `853b5c032f6452f0af7b14c21c114e3b078ce44a` | 06/05/2026 | MIT | sem commits desde maio/2026 | **Usar o núcleo** DOCX/validação; manutenção fica conosco |
| lucianumm/AuditorProcessual | `baa06b7a757b03250c121a8a34e3a1387ebc46ac` (main) · tag `v1.0.0` = `c7468c8eff520f6bc31d194f2aea53531622c659` | 10/12/2026 | main: **PolyForm Noncommercial 1.0.0** + avisos do titular · v1.0.0: **MIT** | ativo | **Bloqueado** até licença comercial (E2). Alternativa já confirmada: v1.0.0 MIT |
| walbarellos/LexNode | `fbf0df2afb0d524e4675f796439c561a8f2c06ef` | 13/10/2026 | **nenhuma** (LICENSE retorna 404) | ativo | **Só referência**; não copiar código |
| marcelogcardozo/processa-ai | `57c762e3fe8cc07198b895163fd6ad6eb7d1e361` | 06/05/2026 | AGPL-3.0 | **arquivado** no GitHub | **Só referência arquitetural**; não copiar código |

## Evidências

- `EVIDENCE: gh api repos/<repo>/license -> spdx MIT/MIT/MIT/NOASSERTION/404/AGPL-3.0 (saída da sessão de 17/12/2026)`
- `EVIDENCE: gh api repos/lucianumm/AuditorProcessual/license -> cabeçalho "PolyForm Noncommercial 1.0.0" + avisos: uso interno por até 5 pessoas permitido; venda, oferta como serviço a terceiros e inclusão em plataformas exigem licença comercial (COMMERCIAL_LICENSE.md)`
- `EVIDENCE: gh api contents/LICENSE?ref=v1.0.0 -> "MIT License, Copyright (c) 2026 Lucianum"`
- `EVIDENCE: gh api repos/criptogus/juridico-open/contents/NOTICE -> acervo upstream ctresb/leis em submódulo, scripts upstream MIT, sem relicenciamento`

## Conclusões e divergências com a Emenda v1.1

1. **Confirmadas** todas as decisões da Emenda v1.1 (C1–C6).
2. **Detalhe novo (AuditorProcessual):** o titular concede uso interno por organizações de até 5 pessoas. **Não nos serve**: a DZ23 oferece a plataforma a terceiros, o que exige licença comercial.
3. **processa-ai:** além de "descontinuado" no README, o repositório está formalmente **arquivado** no GitHub.
4. **Acervo de leis (ctresb/leis):** o NOTICE afirma que textos de lei e atos oficiais não têm proteção autoral (art. 8º, IV, da Lei 9.610/1998). Isso é **afirmação de terceiro**: o advogado revisor confirma no portão G8. Ainda falta inspecionar a licença do submódulo `data/leis/LICENSE` no commit fixado, o que fica para a fatia de avaliação de fontes (G5).
5. **sistema-de-peticoes:** está parado desde maio/2026. Se o reusarmos, ele passa a ser código nosso (fork interno), com auditoria de segurança própria antes de usar.

## Licenças transitivas

Pendente: SBOM e verificação das dependências transitivas de cada repositório reutilizado. Entra no CI da F1 (SCA + licenças), conforme a v1.4 §E.

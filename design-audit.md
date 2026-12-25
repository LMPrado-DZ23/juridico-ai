# Auditoria visual — landing DZ23 Jurídico.IA

## Escopo

Revisão da landing pública após o feedback do proprietário de que a interface tinha aparência excessiva de produto genérico de IA. A auditoria cobre cabeçalho, hero, prévia do caso, seções públicas e rodapé em desktop e mobile.

## Evidências capturadas nesta rodada

- Desktop, viewport `1440x900`: `artifacts/landing-less-ai-desktop-v2.png`.
- Mobile, viewport `390x844`: `artifacts/landing-less-ai-mobile-v2.png`.
- Página completa desktop: `artifacts/landing-less-ai-full.png`.
- Rota auditada: `http://127.0.0.1:8082/`.
- Console após carregamento: nenhum erro de runtime; somente avisos não bloqueantes.

## Achados e correções

1. **[P1 — corrigido] Linguagem visual excessivamente SaaS/IA no hero.** O primeiro passe usava glow violeta, painel com sombra intensa, badge arredondado e vários elementos com aparência de cartão. A implementação foi alterada para uma base marfim editorial, regra lateral para o rótulo, tipografia escura, botão institucional e painel de caso com bordas retas e hierarquia de dossiê.
2. **[P1 — corrigido] Logo do cabeçalho não representava a marca oficial.** O ícone genérico e o texto digitado foram substituídos pela logo oficial horizontal, preservando proporção e texto da arte.
3. **[P1 — corrigido] Logo do rodapé e menu interno deformada.** O asset foi recortado ao conteúdo transparente e os usos passaram de `object-fill` para `object-contain`; o menu recolhido usa `dz23-juridico-mark.png`, uma versão de símbolo, sem esticar a logo horizontal.
4. **[P2 — corrigido] Hidratação do shell autenticado.** O banner offline lia `navigator.onLine` durante a primeira árvore renderizada. O hook agora inicia com estado determinístico e lê a rede após a hidratação, eliminando `Hydration failed` na rota `/processos`.

## Avaliação das superfícies obrigatórias

- Tipografia: hierarquia editorial clara, título escuro em peso de display e corpo com leitura confortável; o acento violeta ficou restrito a destaque semântico.
- Espaçamento e layout: hero com duas colunas, margens amplas e painel alinhado; mobile empilha o conteúdo sem overflow observado.
- Cores e tokens: marfim, navy, grafite e violeta mantêm a identidade jurídica; glow e gradientes decorativos foram removidos.
- Imagens e ativos: logo oficial horizontal e símbolo recortados com transparência e proporção preservadas.
- Conteúdo: rótulos sintéticos, implantação e não homologação continuam explícitos; não há clientes, métricas ou integrações operacionais inventadas.
- Estados e acessibilidade: a rota sem sessão mantém bloqueio fail-closed; E2E público, axe e keyboard permanecem cobertos pelos gates existentes.

## Limites

Esta rodada não homologa visualmente as telas autenticadas do piloto com dados reais, nem substitui testes de leitor de tela em dispositivo. A captura local usa API/Supabase ausentes de propósito; por isso, cenários autenticados continuam separados dos públicos.

## Resultado

O feedback visual foi incorporado e não restam achados P0/P1/P2 conhecidos na landing capturada. Refinamentos P3 possíveis: ampliar o logotipo em contextos muito largos e criar uma fonte vetorial oficial quando o arquivo mestre for disponibilizado.

final result: passed

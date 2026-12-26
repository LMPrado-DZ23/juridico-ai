# Design QA — Landing DZ23 Jurídico.IA

## Escopo

Reformulação visual da landing pública conforme o briefing do proprietário: software jurídico empresarial premium, azul-marinho/grafite/branco/violeta, prévia de painel, debate multi-IA, governança, MCP planejado e acesso ao piloto.

## Fonte visual e implementação

- Fonte de verdade: briefing de redesign fornecido pelo proprietário nesta sessão.
- Implementação: `apps/web/src/routes/index.tsx`.
- Teste atualizado: `apps/web/tests/e2e/public-site.spec.ts`.
- Desktop: `apps/web/test-results/public-site-site-público-a-c60df-a-de-valor-e-CTAs-coerentes-chromium/landing.png`.
- Mobile: `apps/web/test-results/public-site-site-público-a-c60df-a-de-valor-e-CTAs-coerentes-mobile-chromium/landing.png`.

## Verificações

- Hero com título e subtítulo solicitados, CTAs coerentes e prévia detalhada do caso.
- Conteúdo sintético rotulado como demonstração; nenhum cliente, métrica, certificação ou resultado foi inventado.
- Debate com Defesa, Crítico, Avaliador, Auditor e intervenção explícita do advogado.
- MCP apresentado como planejado para Claude e Codex, sem declarar conexão operacional.
- Avisos de implantação e homologação presentes no hero, prévia e piloto.
- Logo oficial integrada ao rodapé público e à identidade do menu lateral autenticado, com alt text e fallback de símbolo no modo recolhido.
- Desktop e mobile inspecionados por screenshot; menu mobile e fluxo visual sem overflow horizontal.
- Axe em Chromium, WebKit e mobile Chromium: 0 violações.

## Iteração registrada

O primeiro passe apresentou falhas de contraste WCAG 2 AA em CTA violeta e textos secundários. Os tons foram ajustados e o teste foi repetido com aprovação nos três navegadores.

## Limites

Esta QA cobre a landing pública. O painel autenticado, as nove telas do piloto, Mobile Expo e Desktop Tauri não foram visualmente homologados nesta fatia. A cookie banner exibida no screenshot mobile é infraestrutura existente do ambiente e não foi alterada nesta entrega.

final result: passed

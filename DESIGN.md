# Sistema visual do DZ23 Jurídico.IA

## Referências e aplicação

O site público segue [DESIGN_SITE](docs/frontend/DESIGN_SITE_2026-12-24.md). Os tokens executados estão em [styles.css](apps/web/src/styles.css). As regras de produto e os portões de homologação continuam no Plano Mestre e no GOAL. Este guia registra a aplicação visual existente e orienta novas telas.

## Identidade e tipografia

- Use o escudo e a assinatura DZ23 Jurídico.IA nas versões adequadas ao fundo. Preserve a proporção e reserve espaço livre ao redor da marca.
- Use `--primary` para ações principais, `--ring` para foco e `--background`, `--card` e `--foreground` para superfícies e texto. Os valores e as variantes escuras estão em `styles.css`.
- A família `--dz-font-sans` serve à navegação, formulários e dados. A `--dz-font-serif` pode dar hierarquia a títulos editoriais. Use `--dz-font-mono` para identificadores quando necessário.
- Estados usam tokens semânticos de sucesso, aviso, informação e bloqueio. Combine cor com texto e, quando útil, ícone.

## Layout e componentes

- Use a largura de conteúdo e de leitura definidas por `--content-max-width` e `--reading-max-width`. Organize a hierarquia por títulos, espaço e alinhamento.
- No computador, preserve a navegação lateral da aplicação. Em telas estreitas, priorize o conteúdo e a navegação inferior disponível no PWA. Verifique zoom e ausência de rolagem horizontal involuntária.
- Formulários têm rótulos visíveis, erros próximos ao campo e prevenção de envio duplicado. Apresente carregamento, vazio, erro, falta de permissão, sessão expirada e offline quando aplicáveis.
- Use foco visível e navegação por teclado. A meta é WCAG 2.2 AA, sujeita a testes por tela. Prefira movimento discreto e respeite `prefers-reduced-motion`.

## Exemplos de uso

- Uma aprovação pendente apresenta o estado por escrito e uma ação autorizada, com foco visível.
- Uma consulta sem resultados orienta o próximo passo. Uma falha oferece nova tentativa quando segura.
- Uma demonstração identifica os dados sintéticos. Recursos sem backend homologado mostram sua indisponibilidade.

## Verificação

Revise as telas em desktop, tablet e celular. Registre capturas, testes de teclado, axe e resultados do CI no SHA avaliado. Contraste, desempenho e acessibilidade exigem verificação da tela renderizada.

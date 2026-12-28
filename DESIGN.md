---
name: DZ23 Jurídico.IA
description: Sistema visual editorial e sóbrio para software jurídico empresarial.
colors:
  ink: "#10263a"
  navy: "#0c2236"
  deep-navy: "#071827"
  violet: "#5a43bd"
  paper: "#f7f5f1"
  secondary-text: "#415166"
  border: "#d9dee5"
  app-background: "hsl(210 20% 98%)"
  app-foreground: "hsl(213 28% 16%)"
  app-primary: "hsl(207 56% 28%)"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.75rem, 5vw, 4.25rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  section:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(2rem, 3vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.12
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, Segoe UI, Roboto, Helvetica, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  control: "6px"
  surface: "12px"
spacing:
  section: "clamp(4rem, 8vw, 7rem)"
  content-gutter: "clamp(1.25rem, 4vw, 2rem)"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    height: "44px"
  cookie-action:
    backgroundColor: "{colors.app-primary}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    height: "44px"
---

# Design System: DZ23 Jurídico.IA

## Overview

**Creative North Star: O escritório editorial.**

O site deve parecer uma ferramenta de trabalho jurídico bem editada: conteúdo objetivo, materiais sóbrios e uma interface que inspira confiança pela organização. A fotografia do ambiente de trabalho dá contexto concreto; o violeta é reservado para ações e pontos de atenção.

A apresentação evita o visual de painel genérico de IA. Dados fictícios continuam marcados como exemplo, e a interface não usa métricas, depoimentos ou estados que sugiram disponibilidade não homologada.

**Key Characteristics:**

- Editorial nos títulos e direto no texto funcional.
- Azul-marinho e papel quente como superfícies principais.
- Violeta em ações e destaques pontuais.
- Bordas finas e profundidade reservada a elementos flutuantes reais.

## Colors

A paleta combina tinta azul-marinho e papel quente; violeta marca ações sem competir com o conteúdo.

### Primary

- **Tinta** (#10263a): navegação, texto institucional e ação primária do site.
- **Marinho** (#0c2236): seções de destaque e superfícies da demonstração.
- **Marinho profundo** (#071827): camada escura interna de uma demonstração.
- **Violeta** (#5a43bd): realce de ação, foco visual e ícone selecionado.

### Neutral

- **Papel** (#f7f5f1): fundo claro da identidade pública.
- **Texto secundário** (#415166): descrições e navegação secundária em fundo claro.
- **Linha** (#d9dee5): separadores e limites de componentes.
- **Fundo do aplicativo** (hsl(210 20% 98%)): superfície padrão da área interna.
- **Texto do aplicativo** (hsl(213 28% 16%)): texto principal da área interna.

### Named Rules

**The Evidence Before Accent Rule.** A cor violeta deve identificar interação ou ênfase; não deve colorir blocos inteiros de conteúdo demonstrativo.

## Typography

**Display / Body Fonts:** Source Serif 4, auto-hospedada, nos títulos; Inter, auto-hospedada, para texto, navegação e controles. As duas famílias incluem subconjuntos latinos em WOFF2 e licenças SIL Open Font License junto aos arquivos. A fonte serifada acrescenta voz editorial sem reduzir a leitura dos fluxos.

### Hierarchy

- **Display** (600, clamp 2.75rem–4.25rem, line-height 1.04): título principal.
- **Section** (600, clamp 2rem–2.75rem, line-height 1.12): início de seção.
- **Body** (400, 1rem ou mais, line-height 1.5): texto e explicação.
- **Label** (sans-serif, sentence case): estados, formulários e metadados; evitar letras espaçadas em caixa alta.

Parágrafos devem manter medida confortável, de 45–75 caracteres por linha. Títulos curtos podem usar balanceamento de linhas; texto de corpo usa quebra natural. As fontes usam `font-display: swap` e preload apenas dos subconjuntos latinos vistos acima da dobra.

## Layout

O conteúdo público usa uma coluna central com largura máxima equivalente a `max-w-7xl`. As seções alternam uma composição editorial em duas colunas com conteúdo mais largo. A grade de imagens deve poder encolher sem alargar a página. Os espaçamentos de seção fluem entre 4rem e 7rem; gutters aumentam de 1.25rem a 2rem.

Breakpoints observados no código: 640px, 768px e 1024px. Conteúdo empilha antes de perder legibilidade. Em celular, a navegação e os controles mantêm alvos de toque de pelo menos 44px quando alterados nesta fatia.

## Elevation & Depth

A maioria das superfícies é plana, separada por contraste tonal e linha fina. A sombra `0 12px 36px rgb(10 25 40 / 16%)` é reservada a avisos e overlays que ficam acima da página. Não usar blur decorativo nem halos.

## Shapes

Controles usam cantos discretos de 6px e superfícies podem chegar a 12px. Linhas completas organizam painéis e demonstrações. A interface não empilha cartões decorativos nem usa sombras duras.

## Components

- **Botão primário:** marinho, texto branco, cantos de 6px e altura mínima de 44px; foco visível e estados desabilitados não podem parecer ações disponíveis.
- **Navegação:** links simples e legíveis sobre papel; o estado de foco usa anel violeta contrastante.
- **Demonstração do caso:** uma única área contínua com colunas internas e linhas para documentos. O rótulo “sintético” identifica conteúdo fictício.
- **Aviso de cookies:** faixa compacta acima da safe area; explicação curta e duas ações de mesmo peso, com área clicável mínima de 44px.
- **Campos:** rótulo sempre visível, borda neutra, fundo do tema, foco explícito e mensagem de erro junto ao controle.

## Do's and Don'ts

### Do:

- **Do** usar Source Serif 4 somente em títulos e Inter em leitura e controles.
- **Do** manter a cor de texto secundário legível sobre a superfície correspondente.
- **Do** indicar estados de demonstração e homologação com palavras explícitas.
- **Do** manter `prefers-reduced-motion` e foco de teclado perceptíveis.

### Don't:

- **Don't** usar métricas, clientes, integrações ou resultados não confirmados.
- **Don't** usar gradiente de texto, glow, excesso de cartões ou animação que atrase a leitura.
- **Don't** colocar texto essencial em fonte menor que 14px no corpo ou em controles difíceis de tocar.
- **Don't** descarregar rosto artificial ou ilustração de IA como substituto de uma imagem real do produto.

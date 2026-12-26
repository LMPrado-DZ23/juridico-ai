# Guia visual — DZ23 Jurídico AI

## Escopo

Este documento registra as decisões da fatia FE-02 (design system). Ele é um
guia de implementação, não uma declaração de homologação visual ou de
conformidade WCAG. A validação em navegador, com axe, teclado e leitor de tela
continua pendente para as fatias que utilizarem estes tokens.

## Direção do produto

O DZ23 é um produto jurídico B2B para trabalho auditável. A interface deve
priorizar confiança, origem da informação, revisão humana, bloqueios explícitos
e leitura rápida em situações operacionais. A linguagem visual é sóbria,
editorial e informativa; não deve parecer um dashboard genérico de marketing.

Princípios:

1. **Evidência antes de ornamentação:** fonte, página, versão e estado devem ter
   hierarquia visual própria.
2. **Bloqueio inequívoco:** uma ação impedida por autos incompletos, citação ou
   permissão deve explicar o motivo e o próximo passo.
3. **Densidade legível:** tabelas, timelines e painéis podem ser densos, mas
   preservam espaçamento, agrupamento e foco visível.
4. **Humano no controle:** aprovações, liberações excepcionais e decisões não
   devem parecer automáticas.
5. **Português do Brasil:** textos, estados, erros e instruções usam pt-BR,
   com acentos e sem jargão desnecessário.

## Tokens semânticos

Os tokens vivem em `apps/web/src/styles.css` como variáveis HSL. Os nomes
semânticos devem ser usados por componentes; telas não devem criar cores
hexadecimais ad hoc para estados do produto.

| Grupo | Uso | Regra |
| --- | --- | --- |
| `background` / `foreground` | página e texto principal | base de leitura do produto |
| `card` / `popover` | superfícies elevadas | separar por borda, não por sombra pesada |
| `primary` | ação principal e links | reservar para ações de decisão ou navegação |
| `secondary` / `muted` | ações auxiliares e áreas neutras | não usar para texto que exige destaque |
| `accent` | seleção e ênfase contextual | não substituir o estado da citação |
| `destructive` | erro crítico, remoção e recusa | sempre acompanhado de texto |
| `success` | concluído ou confirmado | não usar apenas cor para transmitir estado |
| `warning` | atenção e pendência | usado para autos incompletos e limites próximos |
| `info` | informação operacional | usado para orientação sem bloqueio |
| `pending` / `processing` | fila e processamento | mostrar também texto ou ícone com nome acessível |
| `blocked` | ação indisponível por regra | explicar a causa e como desbloquear |
| `illegible` | página ou arquivo ilegível | não confundir com falha transitória |

Cada estado tem uma superfície (`--*-surface`) e uma cor de texto (`--*`).
Componentes que usam texto invertido devem usar a variável `--*-foreground`,
não presumir branco.

## Tipografia

- `--dz-font-sans`: interface, navegação, tabelas e estados.
- `--dz-font-serif`: conteúdo jurídico longo ou leitura editorial quando a tela
  justificar; não usar em controles.
- `--dz-font-mono`: hashes, identificadores técnicos, páginas e códigos de evento.
- Corpo padrão: `1rem` com line-height de `1.5`.
- Títulos devem usar peso e espaçamento para hierarquia; evitar títulos em caixa
  alta como mecanismo único de destaque.

As fontes são locais/sistêmicas nesta fatia. Não foi adicionada chamada externa
de fonte, reduzindo dependência de rede e vazamento de metadados.

## Layout e superfícies

- `--content-max-width` limita páginas operacionais largas.
- `--reading-max-width` limita textos e documentos para leitura confortável.
- `.content-container` centraliza conteúdo com margens responsivas.
- `.reading-content` limita blocos editoriais.
- `.surface-card` é uma superfície funcional, não uma decoração obrigatória.
- O raio padrão é moderado (`--radius: 0.5rem`); não usar arredondamento total
  em painéis ou controles de negócio.

## Foco, teclado e movimento

- Todo controle nativo ou com `role="button"` recebe foco visível por
  `:focus-visible`.
- O anel usa `--ring`, largura de `3px` e deslocamento de `2px`.
- Componentes não devem remover `outline` sem fornecer um indicador equivalente.
- `@media (prefers-reduced-motion: reduce)` reduz animações e transições e
  desativa rolagem suave.
- Os tokens não substituem testes manuais: ainda é necessário percorrer cada
  jornada por teclado e verificar o leitor de tela.

## Dark mode

O modo escuro é ativado pela classe `.dark` em um ancestral da aplicação. Os
tokens são redefinidos em vez de inverter cores automaticamente, preservando a
semântica dos estados. Componentes devem consumir tokens, não fixar cores de
tema claro.

## Contraste

Os pares de texto e fundo foram escolhidos para atender o alvo WCAG 2.2 AA em
texto normal, conforme inspeção estática dos valores definidos no CSS. Isso não
comprova a interface completa: tamanho, peso, transparência, ícones, estados de
foco e composição real precisam ser auditados quando os componentes forem
renderizados.

Particularmente:

- texto principal usa `foreground` sobre `background`/`card`;
- links e ações usam `primary` sobre superfícies claras;
- texto de estado usa a cor semântica sobre sua `*-surface`;
- controles com texto invertido usam a variável `*-foreground` correspondente;
- cor nunca é o único indicador de estado: usar rótulo, ícone ou texto.

## Componentes base previstos

Esta fatia fornece apenas estilos e tokens. Componentes React específicos serão
implementados nas fatias seguintes e devem consumir esta nomenclatura:

- botão primário, secundário e destrutivo;
- badge de estado;
- banner de bloqueio;
- cartão de evidência;
- tabela operacional;
- timeline de auditoria;
- indicador de completude de autos;
- diálogo de MFA;
- visualizador de página.

O CSS inclui `.status-banner`, `.status-banner--blocked`,
`.status-banner--warning`, `.status-banner--success` e
`.status-banner--info` como primitives de composição. Eles não representam
integração ou regra de negócio; o backend continua sendo a fonte de autorização,
completude e estado de citação.

## Pendências de verificação

- Renderizar as telas reais e medir contraste com axe/DevTools.
- Testar Chromium, Firefox e WebKit em desktop e viewport móvel.
- Percorrer foco e teclado em todas as rotas.
- Fazer teste manual com leitor de tela.
- Confirmar que os componentes futuros não sobrescrevem os tokens com cores
  arbitrárias.
- Medir performance e regressão visual após a implementação das telas do piloto.

**Estado FE-02:** IMPLEMENTADA no escopo autorizado; ainda não homologada.

# Plano de design e layout — site público DZ23 Jurídico.IA

Análise de 24/12/2026 sobre http://127.0.0.1:3217/, que é a branch `fatia/site-composicao-visual` do Codex. As capturas foram feitas em 1440 e 390 px com Playwright. O sistema de design foi gerado pela skill ui-ux-pro-max (padrão "Trust & Authority + Conversion", estilo "Accessible & Ethical", densidade padrão e movimento sutil).

## 1. Diagnóstico

O que melhorou desde 22/12:
- a imagem do hero está nítida (1536 px);
- entrou uma demonstração em abas da plataforma;
- a seção do debate está mais legível.

| # | Onde | Problema | Prioridade |
|---|---|---|---|
| D1 | Paleta | Azul-marinho, roxo, amarelo, verde e azul-claro competem entre si. A skill aponta "gradientes e roxo de IA" como padrão a evitar em produto jurídico. O botão final é roxo e os outros são azul-marinho, o que deixa a ação principal sem uma cor única. | Alta |
| D2 | Tipografia | Só a Inter. Falta personalidade editorial jurídica. O H1 ocupa 4 linhas no computador e o título mistura duas cores. | Alta |
| D3 | Aviso de cookies | Fica no centro, sempre por cima, e cobre a faixa de confiança, os botões do carrossel e o rodapé. No celular, cobre cerca de 20% da tela. | Alta |
| D4 | Carrossel "Da organização à revisão" | Abas, mais "Anterior/Próxima/Pausar", mais "1 de 5": duas navegações para a mesma coisa. Carrossel esconde conteúdo e converte pouco. As caixas com linhas tracejadas parecem um diagrama técnico, não um benefício para o advogado. | Alta |
| D5 | Bloco com foto "Dos autos à revisão do advogado" | Foto genérica, com cara de gerada por IA e orquídeas roxas. Metade do bloco fica em branco, com um texto curto e pequeno. Não acrescenta informação. | Média |
| D6 | "Inteligência com limites claros" | Jargão para o advogado ("tenant", "MCP Universal", que aparece duas vezes). Os selos "Claude PLANEJADO" e "Codex PLANEJADO" mostram nomes de fornecedores e confundem quem não é técnico. | Alta |
| D7 | Áreas jurídicas | Seis cartões iguais, cinco "PLANEJADA" e o mesmo ícone em todos. Cada cartão repete ícone, selo, sobretítulo roxo em caixa alta e lista: ruído visual e sensação de produto vazio. | Alta |
| D8 | Chamada final | "Sob consulta · sem preços ou resultados inventados" soa defensivo. Botão roxo diferente do resto. | Média |
| D9 | Rodapé | Só o logo e dois links. Faltam os sinais de confiança que o setor jurídico exige: razão social, CNPJ, contato, encarregado de dados (LGPD), endereço ou cidade. São dados do dono: nunca inventar. | Alta |
| D10 | Alvos de toque | Links do menu com 20 px de altura; botões com 36 a 40 px; "Ver catálogo", "Solicitar acesso", "Privacidade" e "Termos" com 20 px. O mínimo é 44 × 44 px. | Alta |
| D11 | Texto pequeno | 19 textos com menos de 12 px (selos, rótulos da demonstração, "Prévia visual"). | Média |
| D12 | Logo | Arquivo WebP de 2086 px para exibir cerca de 30 px de altura. Deve virar SVG. | Média |
| D13 | Seções que faltam | Como funciona (passos), Para quem é (só o que o piloto atende), Segurança e LGPD em linguagem simples, Perguntas frequentes, O que já funciona e o que está planejado. | Alta |
| D14 | Celular | Página longa, com a demonstração empurrando o conteúdo para baixo. A faixa de confiança aparece depois da demonstração e o carrossel tem botões pequenos. | Alta |
| D15 | Ritmo | Grandes áreas vazias entre seções (de 100 a 150 px sem conteúdo) e fundos quase iguais (bege, cinza-claro e branco), sem separação clara. | Média |

## 2. Sistema de design (o DESIGN.md do projeto deve registrar)

**Cores** (tokens semânticos, nunca hexadecimal solto nos componentes):
- Primária azul-marinho (autoridade): botões principais, links e foco.
- Acento azul-real (o do ".IA" do logo): só para identificar o que é IA (Sofia, sugestões, debate). Nunca em botão principal nem em gradiente. O roxo sai do produto.
- Estados com uma cor por significado, sempre com ícone e texto: confirmado (verde), pendente (âmbar), a validar (azul), bloqueado (vermelho). Contraste AA em todos.
- No máximo três tons de fundo alternados: claro, branco e azul-marinho escuro para as seções de destaque.
- **Cor de ação (decisão de 24/12/2026, delegada pelo dono):** **azul-marinho** em todos os botões principais. É a cor de autoridade e confiança do setor jurídico. O âmbar sugerido pela skill fica descartado, porque se confundiria com o amarelo de "pendente".
- **Logo (autorizado pelo dono a mudar as cores):** sai o roxo. Mantêm-se o desenho do escudo e o nome "DZ23 Jurídico". O escudo e o nome ficam em azul-marinho e o ".IA" num azul-real mais vivo, que vira o único acento da marca. Esse mesmo azul-real identifica tudo o que é IA na interface (Sofia, sugestões, debate), sempre com contraste AA. O resultado é uma identidade monocromática azul, sóbria e jurídica.
- **Entregas do logo:** SVG (com versões para fundo claro e escuro), favicon, ícones do PWA (192, 512 e maskable) e imagem de compartilhamento (Open Graph), substituindo o WebP de 2086 px. O arquivo antigo fica guardado no histórico do Git.

**Tipografia**:
- Títulos: uma serifada editorial. A skill sugere EB Garamond; Source Serif 4 e Newsreader são alternativas mais legíveis em tela. Usar só a partir de 24 px.
- Corpo: manter a Inter (já carregada) ou trocar pela Lato, que a skill sugere. Recomendação: manter a Inter para não aumentar o peso da página.
- Escala fluida com clamp(): H1 de 40 a 64 px, no máximo 3 linhas no computador e uma cor só; corpo de 16 a 18 px; rótulos com no mínimo 12 px.
- Fontes auto-hospedadas, com font-display: swap e subconjunto latino.

**Espaço e forma**: escala de 4 px (4, 8, 12, 16, 24, 32, 48, 64, 96); seções com 64 a 96 px no computador e 48 a 64 px no celular; raio de 8 px nos cartões e 6 px nos botões; sombra só em elementos flutuantes.

**Movimento**: sutil, de 150 a 300 ms, revelação com deslocamento de no máximo 12 px, sem carrossel automático e respeitando prefers-reduced-motion.

**Ícones**: Lucide em SVG, um ícone próprio por área jurídica (balança, maleta, escudo e outros), com aria-hidden quando for decorativo.

## 3. Nova estrutura da página inicial

1. **Cabeçalho**: logo em SVG; Plataforma, Como funciona, Segurança, Áreas, Preços (página "em definição") e Ajuda; "Entrar" e um botão principal. No celular, menu em tela cheia com alvos de 48 px.
2. **Hero**: título em até 3 linhas, sem a palavra colorida; subtítulo em uma frase do ponto de vista do advogado; botão principal (Solicitar acesso ao piloto) e secundário (Ver demonstração, em /demo); demonstração estática do caso, maior e com texto de no mínimo 12 px. A faixa de confiança (revisão humana, fontes verificadas, LGPD) fica logo abaixo, visível sem rolar no computador.
3. **O problema**: três dores reais em cartões curtos (autos enormes, citação errada e prazo apertado).
4. **Como funciona**: quatro passos numerados, sem carrossel (enviar autos → inventário e evidências → debate entre IAs → revisão e aprovação do advogado), cada um com uma captura da demonstração.
5. **Plataforma**: o conteúdo das cinco abas atuais (autos, evidências, debate, minutas e governança) como grade ou lista com âncoras. Sem "Anterior/Próxima/Pausar".
6. **Sala de Debate**: mantém a seção escura, com rótulos legíveis e explicação em linguagem simples.
7. **Para quem é**: escritórios de contencioso de consumo e juizado, que é o que o piloto atende. Gestão completa para advogado autônomo e departamento jurídico aparecem só como "módulos planejados", sem prometer data nem benefício (plano §31).
8. **Segurança e LGPD**: em linguagem simples. Cada afirmação (por exemplo, sobre treino de IA com dados do cliente, separação entre escritórios e registro de quem aprovou) só é publicada depois de verificada tecnicamente e aprovada no sign-off jurídico de textos comerciais (G8, plano §10.4); até lá, o item é omitido ou aparece como "planejado". O nome "MCP" só aparece em detalhe técnico. Sem nomes de fornecedores com selo "planejado".
9. **Áreas jurídicas**: um cartão grande do piloto (Cível, consumo e JEC) e uma linha compacta de "Próximas áreas", com ícones próprios e um único selo discreto.
10. **O que já funciona e o que está planejado**: tabela honesta.
11. **Perguntas frequentes**: acordeão acessível.
12. **Chamada final**: formulário curto do piloto (ou link para ele), com o mesmo botão principal azul-marinho e sem o texto defensivo.
13. **Rodapé completo**: dados legais do dono, links de Privacidade, Termos e canal do titular (LGPD), Ajuda e redes sociais, se houver. Alvos com no mínimo 44 px.
14. **Aviso de cookies**: barra compacta encostada embaixo, com altura máxima de 72 px no computador. "Rejeitar" com o mesmo peso de "Aceitar" e link para preferências. Some depois da escolha e não cobre botões. No celular, o botão principal fixo só aparece depois que o aviso for respondido.

## 4. Critérios de aceite

- Lighthouse do build de produção, em perfil móvel: desempenho, acessibilidade e boas práticas ≥ 95 e SEO 100 (limiares do plano §29.3.4), com axe sem violações.
- axe sem violações; foco visível; navegação completa por teclado; leitor de tela testado no hero, nas abas e no acordeão.
- Capturas do Playwright em 360, 390, 768, 1280 e 1440 px, com regressão visual: sem rolagem horizontal, alvos ≥ 44 px e nenhum texto abaixo de 12 px.
- No máximo 2 famílias de fonte, 1 cor de ação (azul-marinho) e 1 acento (azul-real de IA); nenhum roxo nem gradiente.
- Nenhum dado legal, número, cliente ou depoimento inventado. O que depende do dono fica como pendência visível no relatório, nunca como texto falso na página.
- Checklist pré-entrega registrado em `docs/frontend/DESIGN.md` e conferido no relatório (sem emoji como ícone, estados de foco e de passar o cursor, contraste, `prefers-reduced-motion`, larguras de 360 a 1440 px). A skill ui-ux-pro-max ajuda quando estiver disponível na sessão, mas não é condição do aceite.

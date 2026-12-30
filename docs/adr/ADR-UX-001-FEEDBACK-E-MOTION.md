# ADR-UX-001 — Feedback funcional e movimento narrativo

**Status:** aprovado pelo responsável técnico
**Escopo:** site público DZ23 Jurídico.IA e programa Windows
**Data:** 2026-12-30

## Decisão

O DZ23 terá duas camadas de experiência:

1. **Programa Windows:** prioridade para previsibilidade, confiança, acessibilidade e feedback funcional.
2. **Site público:** prioridade para narrativa visual, compreensão do produto e conversão, sem esconder limitações reais.

Os efeitos não podem substituir estado real do sistema, autorização, erro, progresso ou conteúdo acessível.

## Regras obrigatórias do programa Windows

- Aplicar validação inline assim que o campo puder ser avaliado.
- Aceitar variações de entrada razoáveis e normalizá-las; rejeitar ambiguidades em permissões, citações e ações sensíveis.
- Usar skeleton somente enquanto dados reais estão sendo carregados.
- Exibir estados reais: carregando, etapa atual, concluído, vazio, erro, offline, sem permissão e sessão expirada.
- Operações demoradas devem informar prazo estimado, cancelamento quando possível e ação de recuperação.
- Usar atualização otimista somente para mudanças locais, reversíveis e não sensíveis.
- Aprovação humana, exclusão, exportação, envio externo e alteração de dados jurídicos só mudam de estado após confirmação do servidor.
- Responder imediatamente a interações locais com foco, estado pressionado ou confirmação; nunca simular resultado.
- Usar divulgação progressiva para reduzir carga cognitiva, sem ocultar controles necessários ao fluxo principal.
- Transições devem ser curtas, funcionais e desativadas ou reduzidas com `prefers-reduced-motion`.

## Regras obrigatórias do site público

- Usar smooth scroll na navegação interna com suporte a teclado e fallback normal.
- Usar revelação de texto por máscara somente em títulos e chamadas principais, sem atrasar leitura ou interação.
- Usar scrollytelling no fluxo demonstrativo: autos → evidências → debate → revisão humana → aprovação.
- Usar View Transitions apenas como melhoria progressiva, com fallback sem JavaScript específico.
- Usar imagens reais do produto, da Sofia ou de assets autorizados; não usar rostos artificiais genéricos.
- Identificar demonstrações ilustrativas e não apresentar telas sintéticas como processamento real.
- Manter CTA, proposta de valor, aviso de implantação e conteúdo institucional acessíveis sem animação.
- Respeitar `prefers-reduced-motion`, foco visível, contraste, zoom e leitura por teclado.

## Critério de escolha por interação

| Situação | Padrão obrigatório |
|---|---|
| Campo inválido | Validação inline e mensagem junto ao campo |
| Consulta de rede | Skeleton ou loading real + prazo/etapa |
| Operação longa | Progresso real, cancelamento e recuperação |
| Rascunho local reversível | Atualização otimista permitida |
| Aprovação, exclusão ou envio externo | Confirmação server-side; sem otimismo |
| Troca de seção no site | Smooth scroll/View Transition com fallback |
| Demonstração de produto | Scrollytelling com dados fictícios identificados |
| Usuário com redução de movimento | Movimento reduzido ou removido |

## Portões de implementação

Nenhum efeito será considerado concluído apenas por existir no código. Cada tela precisa demonstrar:

- estado normal, loading, vazio, erro e sem permissão quando aplicável;
- comportamento sem animação;
- navegação por teclado e foco visível;
- desktop, tablet e celular nos viewports do projeto;
- ausência de efeitos que inventem progresso, resultado ou disponibilidade;
- teste visual ou E2E proporcional ao risco.

## Fora de escopo

- Não adicionar 3D, vídeo, parallax pesado ou efeitos decorativos ao painel jurídico sem benefício demonstrado.
- Não usar interface otimista em decisões jurídicas ou ações irreversíveis.
- Não atrasar conteúdo, SEO ou CTA para aguardar animação.
- Não introduzir biblioteca de animação nova sem necessidade comprovada e análise de bundle.

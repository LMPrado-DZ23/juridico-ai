# Sessão de continuidade — 2026-12-18 (Bloco 13, fatia 2)

Registro desta sessão. `docs/LOVABLE_PROGRESSO.md` NÃO foi alterado nesta passada: o conteúdo dele não estava
disponível no contexto e reescrevê-lo às cegas apagaria histórico. Este arquivo existe para não perder o
registro até que o progresso seja consolidado.

## 1. Build, lint e TypeScript

- **Não executados.** O agente não tem acesso a terminal neste ambiente.
- Nenhuma saída real foi obtida; nenhum resultado foi declarado como PASS.
- Pendência imediata: rodar `bun run build`, `bun run lint` e `tsc --noEmit` e colar a saída real.

## 2. Correções aplicadas (revisão estática, não verificadas em execução)

| Arquivo | Mudança | Motivo |
| --- | --- | --- |
| `src/contracts/index.ts` | `z.enum([...MCP_READ_TOOLS, ...MCP_WRITE_TOOLS])` → `z.union([z.enum(MCP_READ_TOOLS), z.enum(MCP_WRITE_TOOLS)])` | Spread de tuplas produz array, incompatível com a assinatura de `z.enum` |
| `src/modules/legal-documents/pages/LegalDraftsPage.tsx` | acesso por índice em `lista` trocado por variáveis verificadas | `noUncheckedIndexedAccess` torna o acesso possivelmente indefinido |
| `src/modules/legal-documents/pages/LegalDraftsPage.tsx` | `versoes[0].version` → `versoes[0]?.version ?? NAO_INFORMADO` | mesma razão |

Contratos FastAPI preservados: nenhuma operação foi marcada como existente e `verifiedAgainstApi` continua
`false` em todas.

## 3. Matriz de aceite lida

`docs/FRONTEND_ACEITE.csv` (18 linhas): todos os itens estão `NAO_EXECUTADO` ou `PENDENTE`. Nada foi alterado.

## 4. Menus e rotas

- Menu lateral (`src/components/layout/SidebarLayout.tsx`): itens **Debate multi-IA**, **Aprovações**,
  **Auditoria** e **Central MCP**.
- Rotas novas: `/debate` (`src/routes/debate.tsx`) e `/aprovacoes` (`src/routes/aprovacoes.tsx`).
  `/auditoria` e `/configuracoes/mcp` já existiam.
- Permissões usadas: Debate `process.view`; Aprovações `draft.view`; Auditoria e MCP `settings.view`
  (não há permissão própria conhecida para auditoria/MCP no projeto).
- `/aprovacoes` abre `LegalDraftsPage` já na aba de fila de aprovação; a tela continua sem conceder aprovação.
- `/debate` apenas lista processos autorizados e leva à ficha; não executa nem simula debate.

## 5. Inventário por arquivo e página

- Nova aba **Inventário** na ficha do processo (`src/modules/legal-process/components/InventoryTab.tsx`).
- Consulta `GET /api/v1/processos/{id}/inventario` (contrato esperado, Bloco 3 de `docs/BACKEND_PENDENCIAS.md`),
  valida a resposta com schema e mostra indisponibilidade honesta quando o serviço não responde ou a resposta
  foge do contrato. Nenhuma contagem é simulada.

## 6. Permissões e navegação

- Não testados em execução.
- Revisão estática: `PermissionGate` falha fechado (sem permissão, nada é liberado); `useAuth` não inventa
  perfil a partir da sessão e limpa o cache na troca de empresa.

## 7. Não feito nesta passada

- Dashboard com dados autorizados e estados vazios: a rota `/dashboard` usa
  `src/modules/core/components/SofiaCommandCenter.tsx`, que não foi lido; nada foi alterado ali.
- Execução de qualquer teste (navegação, autorização, visualizador, inventário, MFA, citações, edição após
  aprovação, MCP, falhas de API, isolamento com RLS).
- Consolidação deste registro em `docs/LOVABLE_PROGRESSO.md`.

## 8. Operações ainda indisponíveis

Todas as operações de `BACKEND_OPERATIONS` em `src/contracts/index.ts` continuam sem backend verificado:
caso, inventário, matriz de provas, validação de citação, debate (iniciar/intervir), minuta (aprovar/exportar),
custos, conexões MCP e trilha de auditoria. Nenhuma delas foi simulada.

## 9. Portões

G7 (advogado revisor), G8 (sign-off jurídico), G9 (pentest, restauração e RIPD) e G-A1/G-A2/G-A5 permanecem
pendentes. Nada foi publicado em produção.

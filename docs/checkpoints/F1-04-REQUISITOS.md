# F1-04 — Transporte autenticado e mutações de casos

**Escopo:** conectar o cliente web autenticado aos endpoints tenant-scoped de casos e remover as gravações de criação/edição/arquivamento/reativação no serviço legado `processes`.

| REQ-ID | Prioridade | Critério de aceite | Evidência | Estado |
|---|---|---|---|---|
| F104-01 | MUST | Dada uma sessão Supabase válida, uma chamada `apiRequest` envia somente o access token como bearer; sem sessão não inventa tenant nem credencial | `apps/web/tests/api-client.test.ts`; Vitest 19/19 nos testes da fatia | PASS |
| F104-02 | MUST | Dado usuário com membership e escopo de escrita, PATCH/arquivar/reativar persistem em `f102_cases` no tenant derivado da identidade | `apps/api/tests/integration/test_cases_api.py`; PostgreSQL real 18/18 | PASS |
| F104-03 | MUST | Dado usuário somente leitura ou ID de outro tenant, as mutações falham sem alterar dados | testes de role/RLS e ID cruzado; PostgreSQL real | PASS |
| F104-04 | MUST | Criação, edição, arquivamento e reativação do `processService` usam FastAPI e validam respostas com Zod | `apps/web/src/modules/legal-process/services/process-service.ts`; typecheck PASS e ESLint focalizado PASS | PASS |
| F104-05 | SHOULD | Payloads não enviam `company_id`/`tenant_id`; `class_id`, `subject_id` e `responsible_user_id` são campos explícitos do contrato novo | migration 002, schemas FastAPI/Zod, testes de serviço | PASS |
| F104-06 | MUST | OIDC/PKCE real, MFA, revogação e relações de partes/eventos no novo domínio não são declarados concluídos por esta fatia | ausência documentada abaixo | NOT_RUN |

## Limites explícitos

- O access token é obtido da sessão Supabase no browser; a validação criptográfica e a associação ao tenant permanecem exclusivamente no FastAPI.
- O provedor OIDC real, Authorization Code + PKCE, MFA, logout federado e revogação continuam pendentes de configuração e teste com IdP autorizado.
- Partes, eventos, lembretes e honorários ainda usam serviços legados porque o domínio `f102_*` correspondente não está implementado; esta fatia não finge uma migração total do módulo.
- Relações legadas de nomes (`client`, `class`, `subject`) podem permanecer nulas no contrato novo; a tela usa os IDs persistidos como fallback e a migração dos catálogos fica em fatia própria.
- `value` conserva o contrato atual da API como unidade inteira (`value_cents` no banco); a revisão monetária de UX e formato fica para uma fatia própria.
- O filtro visual `prazo` permanece pendente de contrato equivalente no endpoint novo; não é contado como integração concluída nesta fatia.


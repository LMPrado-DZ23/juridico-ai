# Custo de IA por fatia e por fase

Sem teto na construção (G-A5). Registro obrigatório a cada fatia (GOAL §10). Custo acima de 3× a estimativa gera aviso ao dono; anomalia (ciclo, 10× ou dobro da média diária acima do piso) para o loop.

| Data | Fase | Fatia | Provedor | Estimado (R$) | Real (R$) | Observação |
|---|---|---|---|---|---|---|
| 18/12/2026 | F1 | F1-01 fundação FastAPI/RLS | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-02 membership, casos e RLS HTTP | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão; typecheck adicional não funcional e não usado como gate |
| 18/12/2026 | F1 | F1-03 validação OIDC/JWKS | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-04 transporte autenticado e mutações de casos | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-05 MCP operacional tenant-scoped para casos | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-06 console frontend MCP operacional | Codex + 3 subagentes locais | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-07 E2E autenticado MCP com PostgreSQL A/B | Codex | não mensurado | não mensurado | Ferramentas locais; PostgreSQL efêmero sintético; sem valor financeiro observável nesta sessão |
| 18/12/2026 | F1 | F1-08 estados do console MCP | Codex; revisão externa não roteada para alvo local | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão; cobertura de estados em teste de componente |
| 18/12/2026 | F1 | F1-09 proteção da rota de produto MCP | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão; sessão real OIDC/PKCE permanece pendente |
| 18/12/2026 | Frontend | FE-31 autenticação sem vazamento no login | Codex + 3 agentes de auditoria somente leitura | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão; agentes não editaram nem fizeram push |
| 18/12/2026 | Frontend | FE-14-02 limpeza de superfícies herdadas | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-03 remoção de métricas executivas demonstrativas | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-04 remoção de telemetria de negócio demonstrativa | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-05 Centro de Comando sem fallback silencioso | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-06 BI sem dados parciais ou fallback para zero | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-07 relatórios sem sucesso fictício | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-08 exports CSV honestos | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-09 Sofia Gestora sem superfície legada fictícia | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-10 análises Sofia sem confiança ou fontes fabricadas | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-11 chat Sofia sem confiança padrão ou alerta fictício | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend | FE-14-12 central Enterprise sem contexto ou ações fictícias | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Mobile | FE-15-03 expiração de MFA no mobile | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Mobile | FE-15-04 semântica acessível da fila mobile | Codex + auditoria Linnaeus | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Mobile | FE-15-05 contraste dos estados desabilitados | Codex | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend web | FE-16-01 ficha do caso sem consultas legadas | Codex + auditoria Bohr | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend web | FE-16-02 fronteiras legadas restantes de processos | Codex + auditorias Kepler/Lagrange/Kuhn/Lorentz/Boyle | não mensurado | não mensurado | Ferramentas locais e agentes; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend web | FE-16-05 inventário sem completude fictícia | Codex + auditoria Kuhn | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend web | FE-17-02 Central Documental sem ações fictícias | Codex + auditorias Lorentz/Kuhn | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão |
| 18/12/2026 | Frontend web | FE-17-03 Portal do Cliente sem escopo legado ou sucesso fictício | Codex + auditorias Hilbert/Harvey/Parfit | não mensurado | não mensurado | Ferramentas locais e agentes; sem valor financeiro observável nesta sessão |
| 18/12/2026 | API + frontend | F1-10 Portal backend tenant/client-scoped | Codex + auditorias Arendt/Kierkegaard/Mendel/Halley | não mensurado | não mensurado | Ferramentas locais e agentes; integração PostgreSQL local sem URL configurada; sem valor financeiro observável nesta sessão |
| 18/12/2026 | API + frontend | F1-11 cliente canônico, publicação e lifecycle Portal | Codex + Carver/Noether/Descartes/Singer | não mensurado | não mensurado | Ferramentas locais, agentes locais e PostgreSQL sintético; sem valor financeiro observável nesta sessão; CI ainda precisa revalidar o commit |
| 18/12/2026 | API + frontend | F1-12 paginação e contrato de erros Portal | Codex + Herschel/Dirac/Maxwell/Anscombe | não mensurado | não mensurado | Ferramentas locais, agentes locais e PostgreSQL sintético; sem valor financeiro observável nesta sessão; offset concorrente, homologação visual e CI do novo SHA pendentes |
| 18/12/2026 | API + frontend | F1-14 backup/restore local e homologação visual Portal | Codex + Copernicus/Hypatia/Fermat | não mensurado | não mensurado | Ferramentas locais, agentes locais e PostgreSQL sintético; sem valor financeiro observável nesta sessão; Supabase remoto, RPO/RTO e CI pendentes |
| 19/12/2026 | API + frontend | F2-02 sessão multipart tenant-scoped e adaptador local | Codex | não mensurado | não mensurado | Ferramentas locais e PostgreSQL sintético; sem valor financeiro observável nesta sessão; S3/MinIO real e revisão independente pendentes |
| 19/12/2026 | API + frontend | F2-03 object storage S3/MinIO presigned | Codex | não mensurado | não mensurado | Ferramentas locais, boto3 e fake S3; sem valor financeiro observável nesta sessão; provider remoto e revisão independente pendentes |
| 19/12/2026 | API + frontend | F2-04 quota e reconciliação de uploads | Codex | não mensurado | não mensurado | Ferramentas locais e PostgreSQL sintético; sem valor financeiro observável nesta sessão; scheduler/provider real e revisão independente pendentes |
| 19/12/2026 | Frontend web | FE-14-13 FinOps sem consultas legadas | Codex + auditoria local | não mensurado | não mensurado | Ferramentas locais; sem valor financeiro observável nesta sessão; contrato FastAPI, RQ-12 e revisão independente permanecem pendentes |
| 19/12/2026 | Frontend web | FE-16-06 ficha do caso sem ações fictícias | Codex + auditoria local | não mensurado | não mensurado | Ferramentas locais e GitHub Actions; sem valor financeiro observável nesta sessão; contratos FastAPI, E2E específico e revisão independente permanecem pendentes |

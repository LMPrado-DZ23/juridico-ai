# Integração PostgreSQL

Esta suíte exige PostgreSQL real. Ela não usa SQLite, mocks ou a role
administrativa para provar isolamento.

Exemplo de execução contra um banco efêmero:

```powershell
$env:DZ23_TEST_DATABASE_URL='postgresql://postgres:postgres@127.0.0.1:55432/postgres'
$env:DZ23_TEST_ADMIN_DATABASE_URL=$env:DZ23_TEST_DATABASE_URL
uv run --project apps/api pytest apps/api/tests/integration -m integration
```

O banco indicado é tratado como descartável: a fixture cria e remove apenas as
tabelas e a role com prefixo `dz23_`.

# Módulos Jurídicos

Cada módulo deve seguir a estrutura abaixo para manter a consistência e escalabilidade da plataforma.

## Estrutura sugerida

```text
src/modules/<modulo>/
  components/     # Componentes específicos do módulo
  services/       # Lógica de negócio e orquestração
  repositories/   # Acesso a dados (SupabaseRepository)
  hooks/          # Hooks específicos do módulo
  types/          # Definições de tipos do módulo
  schemas/        # Validação (Zod)
```

## Módulos Planejados

- **CRM**: Gestão de clientes e leads.
- **Processos**: Acompanhamento processual e prazos.
- **Contratos**: Ciclo de vida de documentos e templates.
- **Financeiro**: Honorários, custas e fluxo de caixa.
- **Assinaturas**: Integração com serviços de assinatura digital.
- **IA Jurídica**: Análise de documentos e auxílio na redação.
- **Portal do Cliente**: Interface para consulta externa.

## Rotas

As rotas de cada módulo devem ser criadas em `src/routes/` seguindo a convenção do TanStack Router.
Exemplo: `src/routes/crm.index.tsx` para `/crm`.

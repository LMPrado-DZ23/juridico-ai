# DZ23 Jurídico AI — Desktop Windows-first

Scaffold mínimo do aplicativo desktop baseado em Tauri 2. O shell nativo carrega a aplicação web existente sem conceder acesso arbitrário a disco, shell, processos, diálogos ou filesystem.

## Escopo da FE-18

- Windows-first, com janela nativa Tauri 2.
- Desenvolvimento: carrega `http://localhost:5173`.
- Produção: carrega o artefato estático próprio `apps/desktop/dist` (configurado como `../dist` relativo a `apps/desktop/src-tauri`). Esse diretório é produzido pelo build SPA desktop e não reutiliza diretamente a saída SSR do web.
- CSP explícita e permissões Tauri vazias (`permissions: []`).
- Nenhum plugin Tauri está habilitado.

O backend, a autenticação, a autorização de tenant e os contratos da aplicação continuam sendo responsabilidade da aplicação web/API. A camada desktop não deve receber segredos nem decidir permissões de negócio.

## Comandos

Na raiz do repositório:

```powershell
npm --prefix apps/web run dev
cargo tauri dev --manifest-path apps/desktop/src-tauri/Cargo.toml
```

Para gerar o bundle estático que o Tauri carrega:

```powershell
npx vite build --config apps/desktop/web/vite.config.ts
```

Para validar somente a configuração do scaffold:

```powershell
powershell -ExecutionPolicy Bypass -File apps/desktop/tests/validate-scaffold.ps1
```

O build Tauri só pode ser considerado verificado quando o CLI, o artefato web estático e os toolchains nativos estiverem disponíveis. A compilação Rust isolada não comprova que o WebView conseguirá carregar a aplicação.

## Segurança deliberada

- Não há permissões para `shell`, `fs`, `process`, `dialog`, `http` ou `upload`.
- O CSP bloqueia objetos, frames, scripts inline/eval e origens arbitrárias.
- A lista de hosts permitidos deve ser revisada junto dos contratos reais da API antes de adicionar qualquer origem.
- URLs remotas não são transformadas em uma capacidade genérica de navegação.
- Links externos não recebem automaticamente acesso ao shell nativo.

## Fora da missão

Assinatura de binário, notarização, publicação e atualização automática não fazem parte da FE-18. Nenhuma configuração de updater ou assinatura foi adicionada.

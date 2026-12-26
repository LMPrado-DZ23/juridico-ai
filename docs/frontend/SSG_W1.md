# Pré-renderização pública W1

O build do web gera HTML com conteúdo das páginas e o copia para
`apps/web/.output/public`.
`apps/web/ssg-pages.json` contém a lista explícita de URLs canônicas públicas.
`/planos` redireciona para `/precos` e fica fora da lista. Autenticação,
callbacks e áreas privadas não são pré-renderizados. A descoberta automática e
a navegação por links estão desativadas. O filtro limita a geração à lista.

## Verificação local

Na raiz do repositório, execute `npm --workspace apps/web run build` e depois
`npm --workspace apps/web run verificar:ssg`. O segundo comando verifica os
títulos visíveis, a presença de conteúdo principal e a ausência de HTML extra,
com exceção de `offline.html`, já mantido em `public/`.
O teste `tests/ssg-config.test.ts` cobre a lista e exclusões.

## Saída e limites

O wrapper `@lovable.dev/vite-tanstack-config` 2.13.1 encaminha `tanstackStart`
ao plugin do Start. Com o Nitro padrão, o pré-renderizador instalado procura
`dist/server/server.js`, enquanto o Nitro produz `.output/server`. A opção
documentada `nitro: false` seleciona a saída nativa `dist/client` e
`dist/server` para permitir a geração. O script de build executa essa etapa
em seguida gera a saída Nitro habitual em `.output`. Os arquivos públicos
da primeira etapa são copiados para `.output/public`, com verificação de
colisões e do HTML final. A hospedagem deve servir os arquivos estáticos
públicos e encaminhar as demais rotas ao servidor Nitro. A resolução de
`index.html` por diretório precisa ser validada na hospedagem. Nenhum deploy
foi executado nesta fatia.

As páginas são geradas sem identidade ou dados de processos. A lista exige
revisão antes de incluir qualquer rota nova. A página offline é um arquivo
estático preexistente e fica fora do pré-renderizador.

Referência pública consultada: [Static Prerendering do TanStack Start](https://tanstack.com/start/latest/docs/framework/react/guide/static-prerendering).

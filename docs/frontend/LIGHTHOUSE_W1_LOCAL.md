# Lighthouse — medição local W-1

## Método

Lighthouse 13.9.1, Chrome headless, perfil móvel padrão e categorias desempenho, acessibilidade, boas práticas e SEO. O servidor HTTP local serviu a saída estática de produção sem compressão ou CDN. Os resultados são de laboratório e podem variar com a carga do computador. Não representam dados de campo nem comprovam o portão.

## Linha de base

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---:|---:|---:|---:|
| / | 94 | 97 | 100 | 100 |
| /areas-juridicas | 94 | 100 | 100 | 100 |
| /precos | 69 | 97 | 100 | 100 |
| /ajuda | 92 | 96 | 100 | 100 |
| /demo | 96 | 96 | 100 | 100 |

O relatório de preços identificou o aviso de cookies, inserido após a hidratação, como elemento LCP de 9,6 s. O link de privacidade também não tinha sublinhado permanente. A correção local inclui o aviso no HTML inicial e sublinha o link. É necessária nova medição no build atualizado.

## Segunda medição

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---:|---:|---:|---:|
| / | 84 | 100 | 96 | 100 |
| /areas-juridicas | 98 | 100 | 100 | 100 |
| /precos | 74 | 100 | 100 | 100 |
| /ajuda | 98 | 100 | 100 | 100 |
| /demo | 96 | 100 | 100 | 100 |

A página de preços ainda identificou o aviso como LCP. Como não há cookies analíticos ativos, a versão seguinte oferece a consulta às preferências no rodapé e nas configurações, sem sobreposição automática. A nova versão aguarda medição. O resultado de desempenho permanece sensível à carga do ambiente.

## Terceira medição

| Rota | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---:|---:|---:|---:|
| / | 98 | 100 | 100 | 100 |
| /areas-juridicas | 100 | 100 | 100 | 100 |
| /precos | 98 | 100 | 100 | 100 |
| /ajuda | 99 | 100 | 100 | 100 |
| /demo | 99 | 100 | 100 | 100 |

Medição local do build estático com Lighthouse 13.9.1 e Chrome headless, perfil móvel padrão. O servidor HTTP local não reproduz CDN, compressão ou tráfego de produção. A preferência de cookies passou a ser acessível pelo rodapé sem sobreposição automática. Os resultados não equivalem a CI ou homologação hospedada.

## Aceite

A meta do plano é pelo menos 95 em desempenho, acessibilidade e boas práticas, e 100 em SEO nas cinco rotas. A linha de base não atende à meta. A validação formal exige CI no SHA entregue e revisão independente.


## Nova medição de áreas jurídicas — W-1

Após alinhar a página ao cabeçalho e rodapé públicos e melhorar os nomes acessíveis dos links, três execuções locais do Lighthouse produziram performance 84, 100 e 100, com LCP de 2801, 1525 e 1535 ms. A mediana atende aos limites locais de performance e LCP. CLS foi zero nas três execuções. Esta medição usa o runtime local e não comprova hospedagem ou CI. A bateria completa de todas as páginas ainda precisa ser repetida no SHA de entrega.

O teste de navegação do catálogo passou em Chromium desktop e móvel, 2 de 2. O primeiro ensaio E2E amplo teve falhas de expectativa de URL canônica, corrigidas e verificadas em testes focais.


## Regressão das páginas institucionais e da home
A bateria de oito páginas detectou falha em Termos, com performance mediana 73 e LCP 4010 ms. Após a atualização do layout institucional, três medições locais de Termos tiveram mediana 99 e LCP 1691 ms. Privacidade teve mediana 98 e LCP 1870 ms. Após a atualização do título da home, a medição focal teve performance mediana 95 e LCP 2230 ms. Todas as medições focais passaram nos limites configurados. As demais páginas foram medidas antes da última alteração da home. A bateria completa deve rodar novamente no SHA entregue.

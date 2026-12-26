# SEO público W-1

A origem canônica assumida é https://dz23juridico.com.br, conforme a indicação do domínio pelo proprietário. A infraestrutura deve configurar redirecionamento HTTP 301 de www.dz23juridico.com.br para a origem sem www, preservando caminho e query string. A configuração de DNS, TLS e redirecionamento em produção permanece pendente de validação pela infraestrutura.

O sitemap contém somente páginas públicas finais indexáveis. /planos redireciona para /precos. O robots.txt permite rastreamento para que buscadores possam ler noindex, nofollow nas páginas privadas e de erro. O cabeçalho é aplicado pelo servidor da aplicação. A hospedagem deve preservar esse cabeçalho e proteger o ambiente de homologação com autenticação e noindex global.

# Diligência jurídica

As rotas exigem sessão autenticada e permissão de leitura de processos. A empresa é obtida da identidade autenticada. Não envie chaves no corpo da requisição.

## Contrato

`POST /api/diligencia` aceita `modo`, `valor` e, opcionalmente, `tribunalIndice` e `conectores`. Os modos são `cnj`, `termo`, `cnpj` e `cep`. A resposta contém fontes com estado e dados normalizados, indicação de fallback e atalhos externos quando pertinentes. Os atalhos não recebem automaticamente o termo pesquisado.

Exemplo de pesquisa bibliográfica

```json
{"modo":"termo","valor":"direito administrativo","conectores":["open_library","openalex","crossref"]}
```

O modo CNJ aceita 20 dígitos, com ou sem pontuação, e valida o índice do tribunal. A autorização de uso do DataJud deve ser verificada conforme [os termos do CNJ](https://datajud-wiki.cnj.jus.br/api-publica/termo-uso/). Consulte também [a configuração DataJud](DATAJUD_CONSULTA.md). A API pública não oferece busca por nome ou CPF. O modo textual encaminha somente aos conectores explicitamente selecionados. Evite inserir dados pessoais ou sigilosos em termos enviados a serviços externos.

## Fontes e configuração

As URLs públicas autorizadas estão em `.env.example`. Chaves ficam exclusivamente no servidor, fora do Git. Google Books exige `GOOGLE_BOOKS_API_KEY`. Sem chave, a fonte retorna `REQUER_CHAVE`. A consulta bibliográfica fornece metadados, sem assegurar acesso integral aos livros ou artigos.

O catálogo em `GET /api/diligencia/catalogo` apresenta os 23 conectores cadastrados, a configuração e a data de verificação recente. `ACTIVE` indica uma resposta válida observada pelo processo atual nos últimos cinco minutos. Configuração sozinha não comprova disponibilidade. Conectores comerciais, restritos e fontes ainda sem adaptador permanecem cadastrados para referência.

Os adaptadores de pesquisa incluem Câmara, Senado, LexML, Querido Diário, Dados.gov.br, Google Books, Open Library, OpenAlex e Crossref. LexML usa SRU com XML protegido contra DTD e entidades. Uma página de verificação de segurança recebida no lugar de XML é tratada como indisponibilidade. O serviço do Senado consultado está marcado como em descontinuação na documentação e deve ser acompanhado.

CEP utiliza ViaCEP e tenta BrasilAPI em caso de falha. CNPJ utiliza BrasilAPI. Um resultado inexistente ou falha de um provedor é informado no estado da fonte. Os conectores não aceitam destinos arbitrários. O cliente restringe hosts, valida endereços públicos e TLS, limita tamanho, tempo, tentativas e frequência. O cache é local ao processo e não armazena requisições com chave.

Para consultar sanções, selecione explicitamente `portal_transparencia_cgu` no modo `cnpj` e configure `TRANSPARENCIA_API_KEY`. A consulta cobre a primeira página de CEIS e CNEP. Uma resposta vazia não comprova ausência de sanções. O serviço de localidades oferece `GET /api/diligencia/localidades` para UFs e aceita `?uf=GO` para municípios.

O modo textual bloqueia o encaminhamento de sequências de 11 ou mais dígitos, inclusive com separadores, para reduzir a exposição de identificadores pessoais. A aplicação limita cada operação a seis tentativas HTTP compartilhadas e a espera por fontes a dez segundos. Respostas parciais indicam limites ou indisponibilidade. Há oito vagas de atendimento por processo e duas operações de rede pendentes por fonte. Uma chamada bloqueada no sistema operacional pode continuar em segundo plano até terminar. Sua vaga permanece ocupada nesse período e a fonte recusa novas operações quando as vagas acabam.

## Documentação dos provedores

- [Google Books](https://developers.google.com/books/docs/v1/reference/volumes/list)
- [Open Library](https://openlibrary.org/dev/docs/api/search)
- [OpenAlex](https://help.openalex.org/api/)
- [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)
- [Câmara](https://dadosabertos.camara.leg.br/swagger/api.html)
- [Senado](https://legis.senado.leg.br/dadosabertos/api-docs/swagger-ui/index.html)
- [LexML](https://projeto.lexml.gov.br/)

## Limitações

DataJud e provedores que exigem acordo dependem das condições aplicáveis. Conectores apenas catalogados não executam consultas. O limite e o cache atuais são locais a cada processo da API e precisam de coordenação compartilhada para aplicação global em múltiplas réplicas. Verifique os termos, quotas e autorização de cada fonte antes de uso comercial.

Na verificação local de 25/12/2026, Open Library, OpenAlex, Crossref, Câmara e Senado retornaram dados para um termo genérico. LexML retornou HTML de verificação de segurança e foi tratado como indisponível. Querido Diário não respondeu à tentativa local. Google Books e CGU não foram testados com credenciais reais. Essas verificações não substituem homologação no ambiente de implantação.
